import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';
import type { ListCategoriesDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  findAll() {
    return this.categoryRepository.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  }

  async list(dto: ListCategoriesDto) {
    const page = dto.page ?? 1;
    const limit = Math.min(dto.limit ?? 20, 100);
    const where: Prisma.CategoryWhereInput = {
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      ...(dto.parentId ? { parentId: dto.parentId } : {}),
      ...(dto.search
        ? {
            OR: [
              { name: { contains: dto.search, mode: 'insensitive' } },
              { slug: { contains: dto.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.categoryRepository.findMany({
        where,
        orderBy: { sortOrder: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.categoryRepository.count(where),
    ]);

    return {
      data,
      pagination: {
        per_page: limit,
        page,
        found: data.length,
        total,
        total_pages: Math.ceil(total / limit) || 1,
      },
    };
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
