import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ClientProxy } from '@nestjs/microservices';
import type { Request, Response } from 'express';
import { PERMISSION_CODES } from '../common/constants/auth.constants';
import {
  AUTH_PATTERNS,
  AUTH_SERVICE_CLIENT,
} from '../common/constants/services.constants';
import {
  CurrentUser,
  Public,
  RequirePermissions,
  ResponseMessage,
} from '../common/decorators/index';
import { GatewayPermissionsGuard } from '../common/guards/gateway-permissions.guard';
import { GatewayRolesGuard } from '../common/guards/gateway-roles.guard';
import type {
  AuthenticatedUser,
  AuthTokensResponse,
} from '../common/interfaces/api.interface';
import {
  clearRefreshTokenCookie,
  extractRefreshToken,
  getRefreshTokenCookieName,
  setRefreshTokenCookie,
} from '../common/utils/cookie.util';
import { sendRpc } from '../common/utils/rpc-client.util';
import type { GatewayEnv } from '../config/env.schema';

function getRequestMeta(req: Request) {
  const userAgent = req.headers['user-agent'];
  return {
    ipAddress: req.ip ?? req.socket?.remoteAddress ?? null,
    userAgent: typeof userAgent === 'string' ? userAgent : null,
  };
}

@Controller('auth')
export class GatewayAuthController {
  constructor(
    @Inject(AUTH_SERVICE_CLIENT) private readonly authClient: ClientProxy,
    private readonly configService: ConfigService<GatewayEnv, true>,
  ) {}

  @Public()
  @Post('register/customer')
  @ResponseMessage('Customer registered successfully')
  async registerCustomer(
    @Body() dto: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await sendRpc<AuthTokensResponse>(
      this.authClient,
      AUTH_PATTERNS.REGISTER_CUSTOMER,
      { dto, meta: getRequestMeta(req) },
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
    @Body() dto: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await sendRpc<AuthTokensResponse>(
      this.authClient,
      AUTH_PATTERNS.REGISTER_SELLER,
      { dto, meta: getRequestMeta(req) },
    );
    setRefreshTokenCookie(
      res,
      result.refreshToken,
      result.refreshTokenExpiresIn,
      this.configService,
    );
    return result;
  }

  @UseGuards(GatewayRolesGuard, GatewayPermissionsGuard)
  @RequirePermissions(PERMISSION_CODES.SELLER_STAFF_CREATE)
  @Post('seller/staff')
  @ResponseMessage('Seller staff created successfully')
  createSellerStaff(
    @Body() dto: Record<string, unknown>,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return sendRpc(this.authClient, AUTH_PATTERNS.CREATE_SELLER_STAFF, {
      dto,
      actorId: actor.sub,
    });
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Login successful')
  async login(
    @Body() dto: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await sendRpc<AuthTokensResponse>(
      this.authClient,
      AUTH_PATTERNS.LOGIN,
      { dto, meta: getRequestMeta(req) },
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
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Tokens refreshed successfully')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const cookieName = getRefreshTokenCookieName(this.configService);
    const refreshToken = extractRefreshToken(req, cookieName);
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    try {
      const result = await sendRpc<AuthTokensResponse>(
        this.authClient,
        AUTH_PATTERNS.REFRESH,
        { refreshToken },
      );
      setRefreshTokenCookie(
        res,
        result.refreshToken,
        result.refreshTokenExpiresIn,
        this.configService,
      );
      return result;
    } catch (error) {
      const status = (error as { statusCode?: number })?.statusCode;
      if (status === HttpStatus.UNAUTHORIZED) {
        clearRefreshTokenCookie(res, this.configService);
      }
      throw error;
    }
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Password reset request processed')
  forgotPassword(@Body() dto: Record<string, unknown>) {
    return sendRpc(this.authClient, AUTH_PATTERNS.FORGOT_PASSWORD, dto);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Password reset successful')
  resetPassword(@Body() dto: Record<string, unknown>) {
    return sendRpc(this.authClient, AUTH_PATTERNS.RESET_PASSWORD, dto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out successfully')
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await sendRpc(this.authClient, AUTH_PATTERNS.LOGOUT, user);
    clearRefreshTokenCookie(res, this.configService);
    return result;
  }

  @Post('logout/current-device')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out from the current device')
  async logoutCurrentDevice(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: { sessionId?: string; deviceId?: string } = {},
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await sendRpc(
      this.authClient,
      AUTH_PATTERNS.LOGOUT_CURRENT_DEVICE,
      { user, dto },
    );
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
  logoutOtherDevices(@CurrentUser() user: AuthenticatedUser) {
    return sendRpc(this.authClient, AUTH_PATTERNS.LOGOUT_OTHER_DEVICES, user);
  }

  @Post('logout/all-devices')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out from all devices')
  async logoutAllDevices(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await sendRpc(
      this.authClient,
      AUTH_PATTERNS.LOGOUT_ALL_DEVICES,
      user,
    );
    clearRefreshTokenCookie(res, this.configService);
    return result;
  }

  @Get('sessions')
  @ResponseMessage('Active sessions retrieved successfully')
  listActiveSessions(@CurrentUser() user: AuthenticatedUser) {
    return sendRpc(this.authClient, AUTH_PATTERNS.LIST_SESSIONS, user);
  }

  @Delete('sessions/:sessionId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out from the specified device session')
  async revokeSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await sendRpc(
      this.authClient,
      AUTH_PATTERNS.REVOKE_SESSION,
      { user, sessionId },
    );
    if (sessionId === user.sid) {
      clearRefreshTokenCookie(res, this.configService);
    }
    return result;
  }
}
