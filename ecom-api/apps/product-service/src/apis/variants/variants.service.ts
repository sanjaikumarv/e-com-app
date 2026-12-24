import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductVariantRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';

@Injectable()
export class VariantsService {
  constructor(private readonly variantRepository: ProductVariantRepository) {}

  findByProduct(productId: string) {
    return this.variantRepository.findMany({
      where: { productId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const variant = await this.variantRepository.findById(id);
    if (!variant) {
      throw new NotFoundException(`Variant ${id} not found`);
    }
    return variant;
  }

  create(data: Prisma.ProductVariantCreateInput) {
    return this.variantRepository.create(data);
  }

  async update(id: string, data: Prisma.ProductVariantUpdateInput) {
    await this.findOne(id);
    return this.variantRepository.updateById(id, data);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.variantRepository.deleteById(id);
  }
}
