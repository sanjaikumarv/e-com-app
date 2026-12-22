import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Transport, type MicroserviceOptions } from '@nestjs/microservices';
import { AuthModule } from './auth/auth.module.js';
import { RpcExceptionsFilter } from './common/filters/rpc-exceptions.filter.js';

async function bootstrap() {
  const host = process.env.AUTH_SERVICE_HOST ?? '127.0.0.1';
  const port = Number(process.env.AUTH_SERVICE_PORT ?? 4001);

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthModule,
    {
      transport: Transport.TCP,
      options: {
        host,
        port,
      },
    },
  );

  app.useGlobalFilters(new RpcExceptionsFilter());

  await app.listen();
  Logger.log(
    `Auth microservice is listening on TCP ${host}:${port}`,
    'AuthMicroservice',
  );
}

await bootstrap();
