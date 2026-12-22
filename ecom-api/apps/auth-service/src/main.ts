import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Transport, type MicroserviceOptions } from '@nestjs/microservices';
import cookieParser from 'cookie-parser';
import { AuthModule } from './auth/auth.module.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import type { AuthEnv } from './config/env.schema.js';

async function bootstrap() {
  const app = await NestFactory.create(AuthModule);
  const configService = app.get(ConfigService<AuthEnv, true>);

  const httpPort = configService.get('PORT', { infer: true });
  const tcpHost = configService.get('AUTH_SERVICE_HOST', { infer: true });
  const tcpPort = configService.get('AUTH_SERVICE_TCP_PORT', { infer: true });

  // HTTP server for proxied REST APIs (/auth, /users, /roles, /permissions)
  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  // Internal TCP microservice for token/RBAC verification & service-to-service RPC
  // (RpcExceptionsFilter is scoped directly on AuthRpcController to avoid
  // NestJS 12 hybrid app init-order warnings and keep HTTP filters isolated.)
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: tcpHost,
      port: tcpPort,
    },
  });

  await app.startAllMicroservices();
  await app.listen(httpPort);

  Logger.log('Microservice started successfully', 'AuthService');
  Logger.log(
    `Auth service HTTP listening on http://127.0.0.1:${httpPort}`,
    'AuthService',
  );
  Logger.log(
    `Auth service internal TCP listening on ${tcpHost}:${tcpPort}`,
    'AuthService',
  );
}

await bootstrap();
