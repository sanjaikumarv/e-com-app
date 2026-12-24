import { Global, Module } from '@nestjs/common';
import { AttributeValueRepository } from './attribute-value.repository';
import { AttributeRepository } from './attribute.repository';
import { BrandRepository } from './brand.repository';
import { CategoryRepository } from './category.repository';
import { ProductAttributeRepository } from './product-attribute.repository';
import { ProductImageRepository } from './product-image.repository';
import { ProductPriceRepository } from './product-price.repository';
import { ProductStatusHistoryRepository } from './product-status-history.repository';
import { ProductVariantRepository } from './product-variant.repository';
import { ProductRepository } from './product.repository';
import { VariantAttributeRepository } from './variant-attribute.repository';
import { VariantImageRepository } from './variant-image.repository';

const repositories = [
  CategoryRepository,
  BrandRepository,
  AttributeRepository,
  AttributeValueRepository,
  ProductRepository,
  ProductAttributeRepository,
  ProductVariantRepository,
  ProductImageRepository,
  ProductPriceRepository,
  ProductStatusHistoryRepository,
  VariantAttributeRepository,
  VariantImageRepository,
];

@Global()
@Module({
  providers: repositories,
  exports: repositories,
})
export class RepositoriesModule {}
