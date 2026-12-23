import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ApiGatewayController } from './api-gateway.controller.js';
import { ApiGatewayService } from './api-gateway.service.js';
import { AUTH_SERVICE_CLIENT } from './common/constants/services.constants.js';
import { AuthGuard, PermissionGuard, RoleGuard } from '@app/common';
import { ResponseTransformInterceptor } from './common/interceptors/response-transform.interceptor.js';
import {
  validateGatewayEnv,
  type GatewayEnv,
} from './config/env.schema.js';
import { GatewayAuthController } from './controllers/auth.controller.js';
import { GatewayPermissionsController } from './controllers/permissions.controller.js';
import { GatewayRolesController } from './controllers/roles.controller.js';
import { GatewayUsersController } from './controllers/users.controller.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['apps/api-gateway/.env', '.env'],
      validate: validateGatewayEnv,
    }),
    ClientsModule.registerAsync([
      {
        name: AUTH_SERVICE_CLIENT,
        inject: [ConfigService],
        useFactory: (configService: ConfigService<GatewayEnv, true>) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('AUTH_SERVICE_HOST', { infer: true }),
            port: configService.get('AUTH_SERVICE_PORT', { infer: true }),
          },
        }),
      },
    ]),
  ],
  controllers: [
    ApiGatewayController,
    GatewayAuthController,
    GatewayUsersController,
    GatewayRolesController,
    GatewayPermissionsController,
  ],
  providers: [
    ApiGatewayService,
    RoleGuard,
    PermissionGuard,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseTransformInterceptor,
    },
  ],
})
export class ApiGatewayModule {}
