import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { ClientProxy } from '@nestjs/microservices';
import { PERMISSIONS_KEY } from '../constants/auth.constants';
import {
  AUTH_PATTERNS,
  AUTH_SERVICE_CLIENT,
} from '../constants/services.constants';
import type { AuthenticatedUser } from '../interfaces/api.interface';
import { sendRpc } from '../utils/rpc-client.util';

@Injectable()
export class GatewayPermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(AUTH_SERVICE_CLIENT) private readonly authClient: ClientProxy,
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

    const result = await sendRpc<{ allowed: boolean; permissions: string[] }>(
      this.authClient,
      AUTH_PATTERNS.CHECK_PERMISSIONS,
      {
        userId: user.sub,
        requiredPermissions,
      },
    );

    if (!result.allowed) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
