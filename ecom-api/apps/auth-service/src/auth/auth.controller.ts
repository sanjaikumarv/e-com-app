import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  CurrentRefreshUser,
  CurrentUser,
  JwtRefreshGuard,
  Public,
  ResponseMessage,
  type AuthenticatedUser,
  type RefreshTokenUser,
} from '../common/index.js';
import {
  ForgotPasswordDto,
  LoginDto,
  LogoutCurrentDeviceDto,
  RefreshTokenDto,
  RegisterCustomerDto,
  RegisterSellerDto,
  ResetPasswordDto,
  type ActiveSessionResponseDto,
  type AuthTokensResponseDto,
  type ForgotPasswordResponseDto,
  type MessageResponseDto,
  type RevokedSessionsResponseDto,
} from '../dto/index.js';
import { AuthService, type RequestMeta } from './auth.service.js';
import { AuthPasswordService } from './services/auth-password.service.js';
import { AuthSessionService } from './services/auth-session.service.js';
import { AuthTokenService } from './services/auth-token.service.js';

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
    private readonly authService: AuthService,
    private readonly authTokenService: AuthTokenService,
    private readonly authSessionService: AuthSessionService,
    private readonly authPasswordService: AuthPasswordService,
  ) {}

  @Public()
  @Post('register/customer')
  @ResponseMessage('Customer registered successfully')
  registerCustomer(
    @Body() dto: RegisterCustomerDto,
    @Req() req: Request,
  ): Promise<AuthTokensResponseDto> {
    return this.authService.registerCustomer(dto, getRequestMeta(req));
  }

  @Public()
  @Post('register/seller')
  @ResponseMessage('Seller registered successfully')
  registerSeller(
    @Body() dto: RegisterSellerDto,
    @Req() req: Request,
  ): Promise<AuthTokensResponseDto> {
    return this.authService.registerSeller(dto, getRequestMeta(req));
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Login successful')
  login(
    @Body() dto: LoginDto,
    @Req() req: Request,
  ): Promise<AuthTokensResponseDto> {
    return this.authService.login(dto, getRequestMeta(req));
  }

  @Public()
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Tokens refreshed successfully')
  refresh(
    @Body() _dto: RefreshTokenDto,
    @CurrentRefreshUser() refreshUser: RefreshTokenUser,
  ): Promise<AuthTokensResponseDto> {
    return this.authTokenService.refresh(refreshUser);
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
  logout(@CurrentUser() user: AuthenticatedUser): Promise<MessageResponseDto> {
    return this.authSessionService.logout(user);
  }

  @Post('logout/current-device')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out from the current device')
  logoutCurrentDevice(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: LogoutCurrentDeviceDto = {},
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutCurrentDevice(user, dto);
  }

  @Post('logout/all-devices')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out from all devices')
  logoutAllDevices(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authSessionService.logoutAllDevices(user);
  }

  @Get('sessions')
  @ResponseMessage('Active sessions retrieved successfully')
  listActiveSessions(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ActiveSessionResponseDto[]> {
    return this.authSessionService.listActiveSessions(user);
  }
}
