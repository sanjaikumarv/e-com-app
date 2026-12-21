import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import {
  JwtAuthGuard,
  ResponseTransformInterceptor,
} from '../common/index.js';
import { validateEnv } from '../config/env.schema.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { RbacModule } from '../rbac/rbac.module.js';
import { RedisModule } from '../redis/redis.module.js';
import { RepositoriesModule } from '../repositories/repositories.module.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthPasswordService } from './services/auth-password.service.js';
import { AuthSessionService } from './services/auth-session.service.js';
import { AuthTokenService } from './services/auth-token.service.js';
import { JwtTokenService } from './services/jwt-token.service.js';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy.js';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['apps/auth-service/.env', '.env'],
      validate: validateEnv,
    }),
    PrismaModule,
    RedisModule,
    RepositoriesModule,
    RbacModule,
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({}),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtTokenService,
    AuthTokenService,
    AuthSessionService,
    AuthPasswordService,
    JwtAccessStrategy,
    JwtRefreshStrategy,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseTransformInterceptor,
    },
  ],
  exports: [
    AuthService,
    JwtTokenService,
    AuthTokenService,
    AuthSessionService,
    AuthPasswordService,
    JwtModule,
    PassportModule,
  ],
})
export class AuthModule {}
