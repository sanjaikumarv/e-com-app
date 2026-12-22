import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { ClientProxy } from '@nestjs/microservices';
import type { Request } from 'express';
import { IS_PUBLIC_KEY } from '../constants/auth.constants';
import {
  AUTH_PATTERNS,
  AUTH_SERVICE_CLIENT,
} from '../constants/services.constants';
import type { AuthenticatedUser } from '../interfaces/api.interface';
import { extractBearerToken } from '../utils/cookie.util';
import { sendRpc } from '../utils/rpc-client.util';

@Injectable()
export class GatewayAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(AUTH_SERVICE_CLIENT) private readonly authClient: ClientProxy,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();
    const token = extractBearerToken(request);

    if (!token) {
      throw new UnauthorizedException('Access token is missing');
    }

    const user = await sendRpc<AuthenticatedUser>(
      this.authClient,
      AUTH_PATTERNS.VALIDATE_ACCESS_TOKEN,
      { token },
    );

    request.user = user;
    return true;
  }
}
