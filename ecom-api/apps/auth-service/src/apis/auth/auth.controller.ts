import {
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { Payload } from '@nestjs/microservices';
import {
  CurrentUser,
  JwtAuthGuard,
  setRefreshTokenCookie,
  type AuthenticatedUser,
  type RefreshTokenUser,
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
import { ConfigService } from '@nestjs/config';
import { AuthEnv } from '../../config/env.schema';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: AuthTokenService,
    private readonly authSessionService: AuthSessionService,
    private readonly authPasswordService: AuthPasswordService,
    private readonly jwtTokenService: JwtTokenService,
    private readonly jwtAccessStrategy: JwtAccessStrategy,
    private readonly permissionsService: PermissionsService,
    private readonly configService: ConfigService<AuthEnv, true>,
  ) {}

  @Post('register-customer')
  registerCustomer(
    @Payload() payload: { dto: RegisterCustomerDto; meta?: RequestMeta },
  ): Promise<AuthTokensResponseDto> {
    return this.authService.registerCustomer(
      payload.dto,
      payload.meta ?? { ipAddress: null, userAgent: null },
    );
  }

  @Post('register-seller')
  registerSeller(
    @Payload() payload: { dto: RegisterSellerDto; meta?: RequestMeta },
  ): Promise<AuthTokensResponseDto> {
    return this.authService.registerSeller(
      payload.dto,
      payload.meta ?? { ipAddress: null, userAgent: null },
    );
  }

  @Post('create-seller-staff')
  createSellerStaff(
    @Payload() payload: { dto: CreateSellerStaffDto; actorId: string },
  ): Promise<CreatedStaffResponseDto> {
    return this.authService.createSellerStaff(payload.dto, payload.actorId);
  }

  @Post('login')
  async login(
    @Payload() payload: LoginDto & RequestMeta,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokensResponseDto> {
    console.log('payload', payload);
    const result = await this.authService.login(payload, {
      ipAddress: payload.ipAddress,
      userAgent: payload.userAgent,
    });
    setRefreshTokenCookie(
      res,
      result.data.refreshToken,
      result.data.refreshTokenExpiresIn,
      this.configService,
    );
    return result;
  }

  @Post('refresh')
  async refresh(@Req() request: Request): Promise<AuthTokensResponseDto> {
    const { refreshToken } = request.cookies;
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    let decoded;
    try {
      decoded = await this.jwtTokenService.verifyRefreshToken(refreshToken);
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
      rawRefreshToken: refreshToken,
    };

    return this.authTokenService.refresh(refreshUser);
  }

  @Post('forgot-password')
  forgotPassword(
    @Payload() dto: ForgotPasswordDto,
  ): Promise<ForgotPasswordResponseDto> {
    return this.authPasswordService.forgotPassword(dto);
  }

  @Post('reset-password')
  resetPassword(@Payload() dto: ResetPasswordDto): Promise<MessageResponseDto> {
    return this.authPasswordService.resetPassword(dto);
  }

  @Post('logout')
  logout(@Payload() user: AuthenticatedUser): Promise<MessageResponseDto> {
    return this.authSessionService.logout(user);
  }
  @Post('logout-current-device')
  logoutCurrentDevice(
    @Payload() dto?: LogoutCurrentDeviceDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutCurrentDevice(user, dto ?? {});
  }
  @UseGuards(JwtAuthGuard)
  @Post('logout-other-devices')
  logoutOtherDevices(
    @Payload() user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutOtherDevices(user);
  }
  @UseGuards(JwtAuthGuard)
  @Post('logout-all-devices')
  logoutAllDevices(
    @Payload() user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutAllDevices(user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('sessions')
  listActiveSessions(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ActiveSessionResponseDto[]> {
    return this.authSessionService.listActiveSessions(user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('revoke-session')
  revokeSession(
    @Payload() payload: { user: AuthenticatedUser; sessionId: string },
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.revokeSessionById(
      payload.user,
      payload.sessionId,
    );
  }

  @Post('validate-access-token')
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

  @Post('check-permissions')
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
