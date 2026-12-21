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

function getRequestMeta(req: Request): RequestMeta {
  const userAgent = req.headers['user-agent'];
  return {
    ipAddress: req.ip ?? req.socket?.remoteAddress ?? null,
    userAgent: typeof userAgent === 'string' ? userAgent : null,
  };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register/customer')
  registerCustomer(
    @Body() dto: RegisterCustomerDto,
    @Req() req: Request,
  ): Promise<AuthTokensResponseDto> {
    return this.authService.registerCustomer(dto, getRequestMeta(req));
  }

  @Public()
  @Post('register/seller')
  registerSeller(
    @Body() dto: RegisterSellerDto,
    @Req() req: Request,
  ): Promise<AuthTokensResponseDto> {
    return this.authService.registerSeller(dto, getRequestMeta(req));
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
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
  refresh(
    @Body() _dto: RefreshTokenDto,
    @CurrentRefreshUser() refreshUser: RefreshTokenUser,
  ): Promise<AuthTokensResponseDto> {
    return this.authService.refresh(refreshUser);
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  forgotPassword(
    @Body() dto: ForgotPasswordDto,
  ): Promise<ForgotPasswordResponseDto> {
    return this.authService.forgotPassword(dto);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  resetPassword(@Body() dto: ResetPasswordDto): Promise<MessageResponseDto> {
    return this.authService.resetPassword(dto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@CurrentUser() user: AuthenticatedUser): Promise<MessageResponseDto> {
    return this.authService.logout(user);
  }

  @Post('logout/current-device')
  @HttpCode(HttpStatus.OK)
  logoutCurrentDevice(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: LogoutCurrentDeviceDto = {},
  ): Promise<RevokedSessionsResponseDto> {
    return this.authService.logoutCurrentDevice(user, dto);
  }

  @Post('logout/all-devices')
  @HttpCode(HttpStatus.OK)
  logoutAllDevices(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    return this.authService.logoutAllDevices(user);
  }

  @Get('sessions')
  listActiveSessions(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ActiveSessionResponseDto[]> {
    return this.authService.listActiveSessions(user);
  }
}
