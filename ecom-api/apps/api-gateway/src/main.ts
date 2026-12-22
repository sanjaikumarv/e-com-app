import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { ClientProxy } from '@nestjs/microservices';
import type { Express } from 'express';
import { ApiGatewayModule } from './api-gateway.module.js';
import { AUTH_SERVICE_CLIENT } from './common/constants/services.constants.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import type { GatewayEnv } from './config/env.schema.js';
import { setupServiceProxies } from './proxy/setup-service-proxies.js';

async function bootstrap() {
  // Disable bodyParser so http-proxy-middleware streams raw request bodies
  // (JSON, multipart file uploads, etc.) directly to downstream services.
  const app = await NestFactory.create(ApiGatewayModule, {
    bodyParser: false,
  });

  const configService = app.get(ConfigService<GatewayEnv, true>);
  const authClient = app.get<ClientProxy>(AUTH_SERVICE_CLIENT);

  const port = configService.get('PORT', { infer: true });
  const corsOrigin = configService.get('CORS_ORIGIN', { infer: true });

  if (corsOrigin) {
    app.enableCors({
      origin: corsOrigin.split(',').map((origin) => origin.trim()),
      credentials: true,
    });
  }

  app.useGlobalFilters(new AllExceptionsFilter());

  // Mount route-prefix reverse proxies for all downstream microservices
  const expressApp = app.getHttpAdapter().getInstance() as Express;
  setupServiceProxies(expressApp, configService, authClient);

  await app.listen(port);
  Logger.log(
    `API Gateway reverse proxy is running on http://localhost:${port}`,
    'ApiGateway',
  );
}

await bootstrap();
