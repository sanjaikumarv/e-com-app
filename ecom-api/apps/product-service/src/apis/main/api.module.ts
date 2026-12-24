import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AUTH_SERVICE_CLIENT } from '@app/common';
import { join } from 'path';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import type { ProductEnv } from '../../config/env.schema';
import { AttributesController } from '../attributes/attributes.controller';
import { AttributesService } from '../attributes/attributes.service';
import { BrandsController } from '../brands/brands.controller';
import { BrandsService } from '../brands/brands.service';
import { CategoriesController } from '../categories/categories.controller';
import { CategoriesService } from '../categories/categories.service';
import { ProductAttributesController } from '../product-attributes/product-attributes.controller';
import { ProductAttributesService } from '../product-attributes/product-attributes.service';
import { ProductImagesController } from '../product-images/product-images.controller';
import { ProductImagesService } from '../product-images/product-images.service';
import { ProductStatusesController } from '../product-statuses/product-statuses.controller';
import { ProductStatusesService } from '../product-statuses/product-statuses.service';
import { ProductsGrpcController } from '../products/products-grpc.controller';
import { ProductsController } from '../products/products.controller';
import { ProductsService } from '../products/products.service';
import { VariantImagesController } from '../variant-images/variant-images.controller';
import { VariantImagesService } from '../variant-images/variant-images.service';
import { VariantPricesController } from '../variant-prices/variant-prices.controller';
import { VariantPricesService } from '../variant-prices/variant-prices.service';
import { VariantsController } from '../variants/variants.controller';
import { VariantsService } from '../variants/variants.service';
import { HealthController } from './health.controller';

@Module({
  imports: [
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
  ],
  controllers: [
    HealthController,
    CategoriesController,
    BrandsController,
    AttributesController,
    ProductsController,
    ProductsGrpcController,
    VariantsController,
    ProductImagesController,
    ProductAttributesController,
    ProductStatusesController,
    VariantImagesController,
    VariantPricesController,
  ],
  providers: [
    JwtAuthGuard,
    CategoriesService,
    BrandsService,
    AttributesService,
    ProductsService,
    VariantsService,
    ProductImagesService,
    ProductAttributesService,
    ProductStatusesService,
    VariantImagesService,
    VariantPricesService,
  ],
})
export class ApiModule {}
