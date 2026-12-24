import { Global, Module } from '@nestjs/common';
import { AttributeValueRepository } from './attribute-value.repository';
import { AttributeRepository } from './attribute.repository';
import { BrandRepository } from './brand.repository';
import { CategoryRepository } from './category.repository';
import { InventoryMovementRepository } from './inventory-movement.repository';
import { ProductAttributeRepository } from './product-attribute.repository';
import { ProductImageRepository } from './product-image.repository';
import { ProductVariantRepository } from './product-variant.repository';
import { ProductRepository } from './product.repository';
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
  VariantImageRepository,
  InventoryMovementRepository,
];

@Global()
@Module({
  providers: repositories,
  exports: repositories,
})
export class RepositoriesModule {}
