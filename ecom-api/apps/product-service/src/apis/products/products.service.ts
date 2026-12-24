import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';

@Injectable()
export class ProductsService {
  constructor(private readonly productRepository: ProductRepository) {}

  findAll() {
    return this.productRepository.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  create(data: Prisma.ProductCreateInput) {
    return this.productRepository.create(data);
  }

  async update(id: string, data: Prisma.ProductUpdateInput) {
    await this.findOne(id);
    return this.productRepository.updateById(id, data);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.productRepository.deleteById(id);
  }
}
