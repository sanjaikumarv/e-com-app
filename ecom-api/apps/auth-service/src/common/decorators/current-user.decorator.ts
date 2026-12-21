import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type {
  AuthenticatedUser,
  RefreshTokenUser,
} from '../interfaces/jwt-payload.interface.js';

export const CurrentUser = createParamDecorator(
  (
    field: keyof AuthenticatedUser | undefined,
    ctx: ExecutionContext,
  ):
    | AuthenticatedUser
    | AuthenticatedUser[keyof AuthenticatedUser]
    | undefined => {
    const request = ctx.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    const user = request.user;
    if (!user) {
      return undefined;
    }
    return field ? user[field] : user;
  },
);

export const CurrentRefreshUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RefreshTokenUser | undefined => {
    const request = ctx.switchToHttp().getRequest<{ user?: RefreshTokenUser }>();
    return request.user;
  },
);
