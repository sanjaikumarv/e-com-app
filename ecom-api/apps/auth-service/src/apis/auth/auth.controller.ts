import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import {
  clearRefreshTokenCookie,
  CurrentUser,
  getRefreshTokenCookieName,
  JwtAuthGuard,
  setRefreshTokenCookie,
  type AuthenticatedUser,
  type RefreshTokenUser,
} from '../../common/index';
import type { AuthEnv } from '../../config/env.schema';
import type {
  AuthTokensResponseDto,
  CreatedStaffResponseDto,
  CreateSellerStaffDto,
  ForgotPasswordDto,
  ForgotPasswordResponseDto,
  ListSessionsQueryDto,
  LoginDto,
  LogoutCurrentDeviceDto,
  MessageResponseDto,
  PaginatedSessionsResponseDto,
  RegisterCustomerDto,
  RegisterSellerDto,
  ResetPasswordDto,
  RevokedSessionsResponseDto,
} from '../../dto/index';
import { PermissionsService } from '../rbac/permissions.service';
import { AuthService, type RequestMeta } from './auth.service';
import { AuthPasswordService } from './services/auth-password.service';
import { AuthSessionService } from './services/auth-session.service';
import { AuthTokenService } from './services/auth-token.service';
import { JwtTokenService } from './services/jwt-token.service';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy';

function extractRequestMeta(req: Request): RequestMeta {
  return {
    ipAddress: req.ip ?? req.socket?.remoteAddress ?? null,
    userAgent: req.headers['user-agent'] ?? null,
  };
}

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

  @Post('register/customer')
  async registerCustomer(
    @Body() dto: RegisterCustomerDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokensResponseDto> {
    const result = await this.authService.registerCustomer(
      dto,
      extractRequestMeta(req),
    );
    setRefreshTokenCookie(
      res,
      result.data.refreshToken,
      result.data.refreshTokenExpiresIn,
      this.configService,
    );
    return result;
  }

  @Post('register/seller')
  async registerSeller(
    @Body() dto: RegisterSellerDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokensResponseDto> {
    const result = await this.authService.registerSeller(
      dto,
      extractRequestMeta(req),
    );
    setRefreshTokenCookie(
      res,
      result.data.refreshToken,
      result.data.refreshTokenExpiresIn,
      this.configService,
    );
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Post('seller/staff')
  createSellerStaff(
    @Body() dto: CreateSellerStaffDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<CreatedStaffResponseDto> {
    return this.authService.createSellerStaff(dto, user.sub);
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokensResponseDto> {
    const result = await this.authService.login(dto, extractRequestMeta(req));
    setRefreshTokenCookie(
      res,
      result.data.refreshToken,
      result.data.refreshTokenExpiresIn,
      this.configService,
    );
    return result;
  }

  @Post('refresh')
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokensResponseDto> {
    const cookieName = getRefreshTokenCookieName(this.configService);
    const refreshToken =
      request.cookies?.[cookieName] ?? request.cookies?.refreshToken;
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

    const result = await this.authTokenService.refresh(refreshUser);
    setRefreshTokenCookie(
      res,
      result.data.refreshToken,
      result.data.refreshTokenExpiresIn,
      this.configService,
    );
    return result;
  }

  @Post('forgot-password')
  forgotPassword(
    @Body() dto: ForgotPasswordDto,
  ): Promise<ForgotPasswordResponseDto> {
    return this.authPasswordService.forgotPassword(dto);
  }

  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto): Promise<MessageResponseDto> {
    return this.authPasswordService.resetPassword(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ): Promise<MessageResponseDto> {
    const result = await this.authSessionService.logout(user);
    clearRefreshTokenCookie(res, this.configService);
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout/current-device')
  async logoutCurrentDevice(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: LogoutCurrentDeviceDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<RevokedSessionsResponseDto> {
    const result = await this.authSessionService.logoutCurrentDevice(
      user,
      dto ?? {},
    );
    clearRefreshTokenCookie(res, this.configService);
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout/other-devices')
  logoutOtherDevices(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutOtherDevices(user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout/all-devices')
  async logoutAllDevices(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ): Promise<RevokedSessionsResponseDto> {
    const result = await this.authSessionService.logoutAllDevices(user);
    clearRefreshTokenCookie(res, this.configService);
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Get('sessions')
  listActiveSessions(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListSessionsQueryDto,
  ): Promise<PaginatedSessionsResponseDto> {
    return this.authSessionService.listActiveSessions(user, query);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('sessions/:sessionId')
  revokeSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('sessionId') sessionId: string,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.revokeSessionById(user, sessionId);
  }

  @Post('validate-access-token')
  async validateAccessToken(
    @Body() payload: { token: string },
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
    @Body() payload: { userId: string; requiredPermissions: string[] },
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
