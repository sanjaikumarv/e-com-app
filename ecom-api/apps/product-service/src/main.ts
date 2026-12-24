import { Logger, ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from '@app/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { join } from 'path';
import type { ProductEnv } from './config/env.schema';
import { ProductServiceModule } from './product-service.module';

async function bootstrap() {
  const app = await NestFactory.create(ProductServiceModule);
  const configService = app.get(ConfigService<ProductEnv, true>);
  const port = configService.get('PORT', { infer: true });

  app.setGlobalPrefix('api');
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const grpcHost = configService.get<string>('GRPC_HOST') ?? '127.0.0.1';
  const grpcPort = configService.get<string>('GRPC_PORT') ?? '50052';
  const grpcUrl = `${grpcHost}:${grpcPort}`;

  app.connectMicroservice({
    transport: Transport.GRPC,
    options: {
      package: 'product',
      protoPath: join(process.cwd(), 'libs/common/src/grpc/product.proto'),
      url: grpcUrl,
    },
  });
  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN')?.split(',') ?? [
      'http://localhost:3000',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  await app.startAllMicroservices();
  await app.listen(port);
  Logger.log(
    `Product service is listening on HTTP port ${port} and gRPC ${grpcUrl}`,
    'ProductService',
  );
}

await bootstrap();
