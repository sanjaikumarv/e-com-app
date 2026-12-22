import { Controller, UnauthorizedException, UseFilters } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AUTH_RPC_PATTERNS } from '../common/constants/auth-patterns.constants';
import { RpcExceptionsFilter } from '../common/filters/rpc-exceptions.filter';
import type { AuthenticatedUser } from '../common/index';
import { PermissionsService } from '../rbac/permissions.service';
import { JwtTokenService } from './services/jwt-token.service';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy';

/**
 * Internal TCP microservice controller used for service-to-service
 * and API Gateway auth verification only (NOT for proxying REST APIs).
 */
@UseFilters(new RpcExceptionsFilter())
@Controller()
export class AuthRpcController {
  constructor(
    private readonly jwtTokenService: JwtTokenService,
    private readonly jwtAccessStrategy: JwtAccessStrategy,
    private readonly permissionsService: PermissionsService,
  ) {}

  @MessagePattern(AUTH_RPC_PATTERNS.VALIDATE_ACCESS_TOKEN)
  async validateAccessToken(
    @Payload() payload: { token: string },
  ): Promise<AuthenticatedUser> {
    if (!payload?.token) {
      throw new UnauthorizedException('Access token is missing');
    }

    let decoded;
    try {
      decoded = await this.jwtTokenService.verifyAccessToken(payload.token);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    return this.jwtAccessStrategy.validate(decoded);
  }

  @MessagePattern(AUTH_RPC_PATTERNS.CHECK_PERMISSIONS)
  async checkPermissions(
    @Payload() payload: { userId: string; requiredPermissions: string[] },
  ): Promise<{ allowed: boolean; permissions: string[] }> {
    const effective = await this.permissionsService.getEffectivePermissionCodes(
      payload.userId,
    );
    const allowed = (payload.requiredPermissions ?? []).every((code) =>
      effective.has(code),
    );
    return {
      allowed,
      permissions: Array.from(effective),
    };
  }
}
