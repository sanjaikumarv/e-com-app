import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { validateEnv } from '../../config/env.schema';
import { PrismaModule } from '../../prisma/prisma.module';
import { RbacModule } from '../rbac/rbac.module';
import { RedisModule } from '@app/common';
import { RepositoriesModule } from '../../repositories/repositories.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthGrpcController } from './auth-grpc.controller';
import { HealthController } from './health.controller';
import { AuthService } from './auth.service';
import { AuthPasswordService } from './services/auth-password.service';
import { AuthSessionService } from './services/auth-session.service';
import { AuthTokenService } from './services/auth-token.service';
import { JwtTokenService } from './services/jwt-token.service';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';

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
  controllers: [AuthController, AuthGrpcController, HealthController],
  providers: [
    AuthService,
    JwtTokenService,
    AuthTokenService,
    AuthSessionService,
    AuthPasswordService,
    JwtAccessStrategy,
    JwtRefreshStrategy,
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
