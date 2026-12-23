import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { AuthModule } from './auth/auth.module.js';
import { RpcExceptionsFilter } from './common/filters/rpc-exceptions.filter';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AuthModule);
  const configService = app.get(ConfigService);
  const tcpHost = configService.get('TCP_HOST');
  const tcpPort = configService.get('TCP_PORT');
  app.connectMicroservice({
    transport: Transport.TCP,
    options: {
      host: tcpHost,
      port: tcpPort,
    },
  });
  app.use(cookieParser());

  app.useGlobalFilters(new RpcExceptionsFilter());
  app.useLogger(app.get(Logger));

  await app.listen(configService.get('PORT') as number);
  Logger.log(
    `Auth microservice is listening on TCP ${tcpHost}:${tcpPort}`,
    'AuthMicroservice',
  );
}

await bootstrap();
