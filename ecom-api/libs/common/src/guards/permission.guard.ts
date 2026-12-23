import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  Optional,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  AUTH_PATTERNS,
  AUTH_SERVICE_CLIENT,
  PERMISSIONS_KEY,
} from '../constants/auth.constants';
import type { AuthenticatedUser } from '../interfaces/authenticated-user.interface';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Optional()
    @Inject(AUTH_SERVICE_CLIENT)
    private readonly authClient?: ClientProxy,
  ) {}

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

    if (Array.isArray(user.permissions)) {
      const hasAll = requiredPermissions.every((permission) =>
        user.permissions!.includes(permission),
      );
      if (!hasAll) {
        throw new ForbiddenException('Insufficient permissions');
      }
      return true;
    }

    if (!this.authClient) {
      throw new ForbiddenException('Insufficient permissions');
    }

    const result = await firstValueFrom(
      this.authClient.send<{ allowed: boolean; permissions?: string[] }>(
        AUTH_PATTERNS.CHECK_PERMISSIONS,
        {
          userId: user.sub,
          requiredPermissions,
        },
      ),
    );

    if (!result?.allowed) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
