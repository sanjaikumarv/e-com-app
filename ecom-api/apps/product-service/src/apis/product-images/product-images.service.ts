import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductImageRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';

@Injectable()
export class ProductImagesService {
  constructor(
    private readonly productImageRepository: ProductImageRepository,
  ) {}

  findByProduct(productId: string) {
    return this.productImageRepository.findMany({
      where: { productId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: string) {
    const image = await this.productImageRepository.findById(id);
    if (!image) {
      throw new NotFoundException(`Product image ${id} not found`);
    }
    return image;
  }

  create(data: Prisma.ProductImageCreateInput) {
    return this.productImageRepository.create(data);
  }

  async update(id: string, data: Prisma.ProductImageUpdateInput) {
    await this.findOne(id);
    return this.productImageRepository.updateById(id, data);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.productImageRepository.deleteById(id);
  }
}
