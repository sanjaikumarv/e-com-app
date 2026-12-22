import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import {
  clearRefreshTokenCookie,
  CurrentRefreshUser,
  CurrentUser,
  JwtRefreshGuard,
  PERMISSION_CODES,
  PermissionsGuard,
  Public,
  RequirePermissions,
  ResponseMessage,
  RolesGuard,
  setRefreshTokenCookie,
  type AuthenticatedUser,
  type RefreshTokenUser,
} from '../common/index';
import type { AuthEnv } from '../config/env.schema';
import {
  CreateSellerStaffDto,
  ForgotPasswordDto,
  LoginDto,
  LogoutCurrentDeviceDto,
  RefreshTokenDto,
  RegisterCustomerDto,
  RegisterSellerDto,
  ResetPasswordDto,
  type ActiveSessionResponseDto,
  type AuthTokensResponseDto,
  type CreatedStaffResponseDto,
  type ForgotPasswordResponseDto,
  type MessageResponseDto,
  type RevokedSessionsResponseDto,
} from '../dto/index';
import { AuthService, type RequestMeta } from './auth.service';
import { AuthPasswordService } from './services/auth-password.service';
import { AuthSessionService } from './services/auth-session.service';
import { AuthTokenService } from './services/auth-token.service';

function getRequestMeta(req: Request): RequestMeta {
  const userAgent = req.headers['user-agent'];
  return {
    ipAddress: req.ip ?? req.socket?.remoteAddress ?? null,
    userAgent: typeof userAgent === 'string' ? userAgent : null,
  };
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly configService: ConfigService<AuthEnv, true>,
    private readonly authService: AuthService,
    private readonly authTokenService: AuthTokenService,
    private readonly authSessionService: AuthSessionService,
    private readonly authPasswordService: AuthPasswordService,
  ) {}

  @Public()
  @Post('register/customer')
  @ResponseMessage('Customer registered successfully')
  async registerCustomer(
    @Body() dto: RegisterCustomerDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokensResponseDto> {
    const result = await this.authService.registerCustomer(
      dto,
      getRequestMeta(req),
    );
    setRefreshTokenCookie(
      res,
      result.refreshToken,
      result.refreshTokenExpiresIn,
      this.configService,
    );
    return result;
  }

  @Public()
  @Post('register/seller')
  @ResponseMessage('Seller registered successfully')
  async registerSeller(
    @Body() dto: RegisterSellerDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokensResponseDto> {
    const result = await this.authService.registerSeller(
      dto,
      getRequestMeta(req),
    );
    setRefreshTokenCookie(
      res,
      result.refreshToken,
      result.refreshTokenExpiresIn,
      this.configService,
    );
    return result;
  }

  @UseGuards(RolesGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_CODES.SELLER_STAFF_CREATE)
  @Post('seller/staff')
  @ResponseMessage('Seller staff created successfully')
  createSellerStaff(
    @Body() dto: CreateSellerStaffDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<CreatedStaffResponseDto> {
    return this.authService.createSellerStaff(dto, actor.sub);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Login successful')
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokensResponseDto> {
    const result = await this.authService.login(dto, getRequestMeta(req));
    setRefreshTokenCookie(
      res,
      result.refreshToken,
      result.refreshTokenExpiresIn,
      this.configService,
    );
    return result;
  }

  @Public()
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Tokens refreshed successfully')
  async refresh(
    @Body() _dto: RefreshTokenDto,
    @CurrentRefreshUser() refreshUser: RefreshTokenUser,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthTokensResponseDto> {
    try {
      const result = await this.authTokenService.refresh(refreshUser);
      setRefreshTokenCookie(
        res,
        result.refreshToken,
        result.refreshTokenExpiresIn,
        this.configService,
      );
      return result;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        clearRefreshTokenCookie(res, this.configService);
      }
      throw error;
    }
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Password reset request processed')
  forgotPassword(
    @Body() dto: ForgotPasswordDto,
  ): Promise<ForgotPasswordResponseDto> {
    return this.authPasswordService.forgotPassword(dto);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Password reset successful')
  resetPassword(@Body() dto: ResetPasswordDto): Promise<MessageResponseDto> {
    return this.authPasswordService.resetPassword(dto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out successfully')
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ): Promise<MessageResponseDto> {
    const result = await this.authSessionService.logout(user);
    clearRefreshTokenCookie(res, this.configService);
    return result;
  }

  @Post('logout/current-device')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out from the current device')
  async logoutCurrentDevice(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: LogoutCurrentDeviceDto = {},
    @Res({ passthrough: true }) res: Response,
  ): Promise<RevokedSessionsResponseDto> {
    const result = await this.authSessionService.logoutCurrentDevice(user, dto);
    const logsOutCurrentSession =
      (!dto.sessionId && !dto.deviceId) ||
      dto.sessionId === user.sid ||
      (Boolean(dto.deviceId) && dto.deviceId === user.deviceId);
    if (logsOutCurrentSession) {
      clearRefreshTokenCookie(res, this.configService);
    }
    return result;
  }

  @Post('logout/other-devices')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out from all other devices')
  logoutOtherDevices(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutOtherDevices(user);
  }

  @Post('logout/all-devices')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out from all devices')
  async logoutAllDevices(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ): Promise<RevokedSessionsResponseDto> {
    const result = await this.authSessionService.logoutAllDevices(user);
    clearRefreshTokenCookie(res, this.configService);
    return result;
  }

  @Get('sessions')
  @ResponseMessage('Active sessions retrieved successfully')
  listActiveSessions(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ActiveSessionResponseDto[]> {
    return this.authSessionService.listActiveSessions(user);
  }

  @Delete('sessions/:sessionId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out from the specified device session')
  async revokeSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<RevokedSessionsResponseDto> {
    const result = await this.authSessionService.revokeSessionById(
      user,
      sessionId,
    );
    if (sessionId === user.sid) {
      clearRefreshTokenCookie(res, this.configService);
    }
    return result;
  }
}
