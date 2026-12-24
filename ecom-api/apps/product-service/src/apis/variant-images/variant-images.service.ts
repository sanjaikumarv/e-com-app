import { Injectable, NotFoundException } from '@nestjs/common';
import { VariantImageRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';

@Injectable()
export class VariantImagesService {
  constructor(
    private readonly variantImageRepository: VariantImageRepository,
  ) {}

  findByVariant(variantId: string) {
    return this.variantImageRepository.findMany({
      where: { variantId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: string) {
    const image = await this.variantImageRepository.findById(id);
    if (!image) {
      throw new NotFoundException(`Variant image ${id} not found`);
    }
    return image;
  }

  create(data: Prisma.VariantImageCreateInput) {
    return this.variantImageRepository.create(data);
  }

  async update(id: string, data: Prisma.VariantImageUpdateInput) {
    await this.findOne(id);
    return this.variantImageRepository.updateById(id, data);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.variantImageRepository.deleteById(id);
  }
}
