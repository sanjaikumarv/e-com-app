import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from '@app/common';
import { ApiModule } from './apis/main/api.module';
import { productEnvSchema } from './config/env.schema';
import { PrismaModule } from './prisma/prisma.module';
import { RepositoriesModule } from './repositories';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['apps/product-service/.env', '.env'],
      validate: (config) => productEnvSchema.parse(config),
    }),
    PrismaModule,
    RepositoriesModule,
    RedisModule,
    ApiModule,
  ],
})
export class ProductServiceModule {}
