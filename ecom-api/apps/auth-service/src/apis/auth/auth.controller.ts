import { Controller, UnauthorizedException } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AUTH_PATTERNS } from '../../common/constants/auth-patterns.constants';
import type {
  AuthenticatedUser,
  RefreshTokenUser,
} from '../../common/index';
import type {
  CreateSellerStaffDto,
  ForgotPasswordDto,
  LoginDto,
  LogoutCurrentDeviceDto,
  RegisterCustomerDto,
  RegisterSellerDto,
  ResetPasswordDto,
  ActiveSessionResponseDto,
  AuthTokensResponseDto,
  CreatedStaffResponseDto,
  ForgotPasswordResponseDto,
  MessageResponseDto,
  RevokedSessionsResponseDto,
} from '../../dto/index';
import { PermissionsService } from '../rbac/permissions.service';
import { AuthService, type RequestMeta } from './auth.service';
import { AuthPasswordService } from './services/auth-password.service';
import { AuthSessionService } from './services/auth-session.service';
import { AuthTokenService } from './services/auth-token.service';
import { JwtTokenService } from './services/jwt-token.service';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy';

@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: AuthTokenService,
    private readonly authSessionService: AuthSessionService,
    private readonly authPasswordService: AuthPasswordService,
    private readonly jwtTokenService: JwtTokenService,
    private readonly jwtAccessStrategy: JwtAccessStrategy,
    private readonly permissionsService: PermissionsService,
  ) {}

  @MessagePattern(AUTH_PATTERNS.REGISTER_CUSTOMER)
  registerCustomer(
    @Payload() payload: { dto: RegisterCustomerDto; meta?: RequestMeta },
  ): Promise<AuthTokensResponseDto> {
    return this.authService.registerCustomer(
      payload.dto,
      payload.meta ?? { ipAddress: null, userAgent: null },
    );
  }

  @MessagePattern(AUTH_PATTERNS.REGISTER_SELLER)
  registerSeller(
    @Payload() payload: { dto: RegisterSellerDto; meta?: RequestMeta },
  ): Promise<AuthTokensResponseDto> {
    return this.authService.registerSeller(
      payload.dto,
      payload.meta ?? { ipAddress: null, userAgent: null },
    );
  }

  @MessagePattern(AUTH_PATTERNS.CREATE_SELLER_STAFF)
  createSellerStaff(
    @Payload() payload: { dto: CreateSellerStaffDto; actorId: string },
  ): Promise<CreatedStaffResponseDto> {
    return this.authService.createSellerStaff(payload.dto, payload.actorId);
  }

  @MessagePattern(AUTH_PATTERNS.LOGIN)
  login(
    @Payload() payload: { dto: LoginDto; meta?: RequestMeta },
  ): Promise<AuthTokensResponseDto> {
    return this.authService.login(
      payload.dto,
      payload.meta ?? { ipAddress: null, userAgent: null },
    );
  }

  @MessagePattern(AUTH_PATTERNS.REFRESH)
  async refresh(
    @Payload() payload: { refreshToken: string },
  ): Promise<AuthTokensResponseDto> {
    if (!payload.refreshToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    let decoded;
    try {
      decoded = await this.jwtTokenService.verifyRefreshToken(
        payload.refreshToken,
      );
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (
      decoded.type !== 'refresh' ||
      !decoded.sub ||
      !decoded.sid ||
      !decoded.jti
    ) {
      throw new UnauthorizedException('Invalid refresh token payload');
    }

    const refreshUser: RefreshTokenUser = {
      ...decoded,
      rawRefreshToken: payload.refreshToken,
    };

    return this.authTokenService.refresh(refreshUser);
  }

  @MessagePattern(AUTH_PATTERNS.FORGOT_PASSWORD)
  forgotPassword(
    @Payload() dto: ForgotPasswordDto,
  ): Promise<ForgotPasswordResponseDto> {
    return this.authPasswordService.forgotPassword(dto);
  }

  @MessagePattern(AUTH_PATTERNS.RESET_PASSWORD)
  resetPassword(@Payload() dto: ResetPasswordDto): Promise<MessageResponseDto> {
    return this.authPasswordService.resetPassword(dto);
  }

  @MessagePattern(AUTH_PATTERNS.LOGOUT)
  logout(@Payload() user: AuthenticatedUser): Promise<MessageResponseDto> {
    return this.authSessionService.logout(user);
  }

  @MessagePattern(AUTH_PATTERNS.LOGOUT_CURRENT_DEVICE)
  logoutCurrentDevice(
    @Payload()
    payload: {
      user: AuthenticatedUser;
      dto?: LogoutCurrentDeviceDto;
    },
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutCurrentDevice(
      payload.user,
      payload.dto ?? {},
    );
  }

  @MessagePattern(AUTH_PATTERNS.LOGOUT_OTHER_DEVICES)
  logoutOtherDevices(
    @Payload() user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutOtherDevices(user);
  }

  @MessagePattern(AUTH_PATTERNS.LOGOUT_ALL_DEVICES)
  logoutAllDevices(
    @Payload() user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutAllDevices(user);
  }

  @MessagePattern(AUTH_PATTERNS.LIST_SESSIONS)
  listActiveSessions(
    @Payload() user: AuthenticatedUser,
  ): Promise<ActiveSessionResponseDto[]> {
    return this.authSessionService.listActiveSessions(user);
  }

  @MessagePattern(AUTH_PATTERNS.REVOKE_SESSION)
  revokeSession(
    @Payload() payload: { user: AuthenticatedUser; sessionId: string },
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.revokeSessionById(
      payload.user,
      payload.sessionId,
    );
  }

  @MessagePattern(AUTH_PATTERNS.VALIDATE_ACCESS_TOKEN)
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

  @MessagePattern(AUTH_PATTERNS.CHECK_PERMISSIONS)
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
}
