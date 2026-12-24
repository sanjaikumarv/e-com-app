import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { ProductEnv } from './config/env.schema';
import { ProductServiceModule } from './product-service.module';

async function bootstrap() {
  const app = await NestFactory.create(ProductServiceModule);
  const configService = app.get(ConfigService<ProductEnv, true>);
  const port = configService.get('PORT', { infer: true });

  app.setGlobalPrefix('api');
  await app.listen(port);
  Logger.log(
    `Product service is listening on port ${port}`,
    'ProductService',
  );
}

await bootstrap();
