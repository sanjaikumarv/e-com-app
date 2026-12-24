import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { AuthModule } from './apis/auth/auth.module.js';
import { RpcExceptionsFilter } from './common/filters/rpc-exceptions.filter';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AuthModule);
  const configService = app.get(ConfigService);
  const grpcHost = configService.get<string>('GRPC_HOST') ?? '127.0.0.1';
  const grpcPort = configService.get<string>('GRPC_PORT') ?? '50051';
  const grpcUrl = `${grpcHost}:${grpcPort}`;

  app.connectMicroservice({
    transport: Transport.GRPC,
    options: {
      package: 'auth',
      protoPath: join(process.cwd(), 'libs/common/src/grpc/auth.proto'),
      url: grpcUrl,
    },
  });
  app.use(cookieParser());

  app.useGlobalFilters(new RpcExceptionsFilter());
  app.useLogger(app.get(Logger));

  await app.startAllMicroservices();
  await app.listen(configService.get('PORT') as number);
  Logger.log(
    `Auth microservice is listening on gRPC ${grpcUrl}`,
    'AuthMicroservice',
  );
}

await bootstrap();
