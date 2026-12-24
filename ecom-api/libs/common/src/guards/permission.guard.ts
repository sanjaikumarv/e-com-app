import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';
import {
  AUTH_SERVICE_CLIENT,
  PERMISSIONS_KEY,
} from '../constants/auth.constants';
import type { AuthenticatedUser } from '../interfaces/authenticated-user.interface';
import { CacheKeys, RedisService } from '../redis';

interface AuthGrpcService {
  getUserPermissions(data: {
    userId: string;
  }): Observable<{ permissions: string[] }>;
}

@Injectable()
export class PermissionGuard implements CanActivate, OnModuleInit {
  private authGrpcService?: AuthGrpcService;

  constructor(
    private readonly reflector: Reflector,
    @Optional()
    @Inject(AUTH_SERVICE_CLIENT)
    private readonly authClient?: ClientGrpc,
    @Optional()
    private readonly redisService?: RedisService,
    @Optional()
    private readonly configService?: ConfigService,
  ) {}

  onModuleInit(): void {
    if (this.authClient) {
      this.authGrpcService =
        this.authClient.getService<AuthGrpcService>('AuthService');
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<{ user?: AuthenticatedUser }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Missing authenticated user context');
    }

    let userPermissions = user.permissions;

    if (!Array.isArray(userPermissions)) {
      const cacheKey = CacheKeys.userPermissions(user.sub);
      const cached = this.redisService
        ? await this.redisService.get<string[]>(cacheKey)
        : null;

      if (cached !== null) {
        userPermissions = cached;
      } else if (this.authGrpcService) {
        const result = await firstValueFrom(
          this.authGrpcService.getUserPermissions({ userId: user.sub }),
        );
        console.log('result', result);
        userPermissions = result?.permissions ?? [];
        if (this.redisService) {
          const ttl = Number(
            this.configService?.get('REDIS_RBAC_TTL_SECONDS') ?? 600,
          );
          await this.redisService.set(cacheKey, userPermissions, ttl);
        }
      } else {
        throw new ForbiddenException('Insufficient permissions');
      }
    }

    const hasAll = requiredPermissions.every((permission) =>
      userPermissions!.includes(permission),
    );
    if (!hasAll) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
