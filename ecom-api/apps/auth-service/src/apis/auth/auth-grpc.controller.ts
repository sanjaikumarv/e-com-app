import { Controller, UnauthorizedException } from '@nestjs/common';
import { GrpcMethod, Payload } from '@nestjs/microservices';
import type { AuthenticatedUser } from '../../common/index';
import { PermissionsService } from '../rbac/permissions.service';
import { JwtTokenService } from './services/jwt-token.service';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy';

@Controller()
export class AuthGrpcController {
  constructor(
    private readonly jwtTokenService: JwtTokenService,
    private readonly jwtAccessStrategy: JwtAccessStrategy,
    private readonly permissionsService: PermissionsService,
  ) {}

  @GrpcMethod('AuthService', 'ValidateAccessToken')
  async validateAccessToken(
    @Payload() payload: { token: string },
  ): Promise<AuthenticatedUser> {
    if (!payload.token) {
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

  @GrpcMethod('AuthService', 'CheckPermissions')
  async checkPermissions(
    @Payload() payload: { userId: string; requiredPermissions: string[] },
  ): Promise<{ allowed: boolean; permissions: string[] }> {
    const effective = await this.permissionsService.getEffectivePermissionCodes(
      payload.userId,
    );
    const allowed = payload.requiredPermissions.every((code) =>
      effective.has(code),
    );
    return {
      allowed,
      permissions: Array.from(effective),
    };
  }

  @GrpcMethod('AuthService', 'GetUserPermissions')
  async getUserPermissions(
    @Payload() payload: { userId: string },
  ): Promise<{ permissions: string[] }> {
    const effective = await this.permissionsService.getEffectivePermissionCodes(
      payload.userId,
    );
    return {
      permissions: Array.from(effective),
    };
  }
}
