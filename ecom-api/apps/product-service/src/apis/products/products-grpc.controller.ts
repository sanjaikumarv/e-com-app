import { Controller, NotFoundException } from '@nestjs/common';
import { GrpcMethod, Payload } from '@nestjs/microservices';
import type { Product } from '../../generated/prisma/client';
import { ProductRepository } from '../../repositories';
import { ProductsService } from './products.service';

@Controller()
export class ProductsGrpcController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly productRepository: ProductRepository,
  ) {}

  @GrpcMethod('ProductService', 'GetProductById')
  async getProductById(@Payload() payload: { id: string }) {
    const product = await this.productsService.findOne(payload.id);
    return this.toGrpcResponse(product);
  }

  @GrpcMethod('ProductService', 'GetProductBySlug')
  async getProductBySlug(@Payload() payload: { slug: string }) {
    const product = await this.productRepository.findBySlug(payload.slug);
    if (!product) {
      throw new NotFoundException(`Product ${payload.slug} not found`);
    }
    return this.toGrpcResponse(product);
  }

  private toGrpcResponse(product: Product) {
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      shortDescription: product.shortDescription ?? '',
      description: product.description ?? '',
      status: product.status,
      categoryId: product.categoryId,
      brandId: product.brandId ?? '',
      sellerId: product.sellerId ?? '',
      basePrice: product.basePrice.toString(),
      compareAtPrice: product.compareAtPrice?.toString() ?? '',
      currency: product.currency,
      isFeatured: product.isFeatured,
    };
  }
}
