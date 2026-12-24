import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AUTH_SERVICE_CLIENT, RedisModule } from '@app/common';
import { join } from 'path';
import { AttributesController } from './apis/attributes/attributes.controller';
import { AttributesService } from './apis/attributes/attributes.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { BrandsController } from './apis/brands/brands.controller';
import { BrandsService } from './apis/brands/brands.service';
import { CategoriesController } from './apis/categories/categories.controller';
import { CategoriesService } from './apis/categories/categories.service';
import { productEnvSchema, type ProductEnv } from './config/env.schema';
import { PrismaModule } from './prisma/prisma.module';
import { ProductImagesController } from './apis/product-images/product-images.controller';
import { ProductImagesService } from './apis/product-images/product-images.service';
import { ProductServiceController } from './product-service.controller';
import { ProductServiceService } from './product-service.service';
import { ProductsController } from './apis/products/products.controller';
import { ProductsService } from './apis/products/products.service';
import { RepositoriesModule } from './repositories';
import { VariantImagesController } from './apis/variant-images/variant-images.controller';
import { VariantImagesService } from './apis/variant-images/variant-images.service';
import { VariantsController } from './apis/variants/variants.controller';
import { VariantsService } from './apis/variants/variants.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['apps/product-service/.env', '.env'],
      validate: (config) => productEnvSchema.parse(config),
    }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<ProductEnv, true>) => ({
        secret: configService.get('JWT_ACCESS_SECRET', { infer: true }),
      }),
    }),
    ClientsModule.registerAsync([
      {
        name: AUTH_SERVICE_CLIENT,
        inject: [ConfigService],
        useFactory: (configService: ConfigService<ProductEnv, true>) => ({
          transport: Transport.GRPC,
          options: {
            package: 'auth',
            protoPath: join(process.cwd(), 'libs/common/src/grpc/auth.proto'),
            url: configService.get('AUTH_SERVICE_GRPC_URL', { infer: true }),
          },
        }),
      },
    ]),
    PrismaModule,
    RepositoriesModule,
    RedisModule,
  ],
  controllers: [
    ProductServiceController,
    CategoriesController,
    BrandsController,
    AttributesController,
    ProductsController,
    VariantsController,
    ProductImagesController,
    VariantImagesController,
  ],
  providers: [
    ProductServiceService,
    JwtAuthGuard,
    CategoriesService,
    BrandsService,
    AttributesService,
    ProductsService,
    VariantsService,
    ProductImagesService,
    VariantImagesService,
  ],
})
export class ProductServiceModule {}
