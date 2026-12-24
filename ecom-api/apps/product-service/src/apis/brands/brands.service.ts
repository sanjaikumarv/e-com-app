import { Injectable, NotFoundException } from '@nestjs/common';
import { BrandRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';

@Injectable()
export class BrandsService {
  constructor(private readonly brandRepository: BrandRepository) {}

  findAll() {
    return this.brandRepository.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const brand = await this.brandRepository.findById(id);
    if (!brand) {
      throw new NotFoundException(`Brand ${id} not found`);
    }
    return brand;
  }

  create(data: Prisma.BrandCreateInput) {
    return this.brandRepository.create(data);
  }

  async update(id: string, data: Prisma.BrandUpdateInput) {
    await this.findOne(id);
    return this.brandRepository.updateById(id, data);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.brandRepository.deleteById(id);
  }
}
