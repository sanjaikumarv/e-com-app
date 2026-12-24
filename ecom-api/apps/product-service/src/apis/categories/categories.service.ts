import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';

@Injectable()
export class CategoriesService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  findAll() {
    return this.categoryRepository.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: string) {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundException(`Category ${id} not found`);
    }
    return category;
  }

  create(data: Prisma.CategoryCreateInput) {
    return this.categoryRepository.create(data);
  }

  async update(id: string, data: Prisma.CategoryUpdateInput) {
    await this.findOne(id);
    return this.categoryRepository.updateById(id, data);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.categoryRepository.deleteById(id);
  }
}
