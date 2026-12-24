import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';
import type { ListProductsDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly productRepository: ProductRepository) {}

  findAll() {
    return this.productRepository.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async list(dto: ListProductsDto) {
    const page = dto.page ?? 1;
    const limit = Math.min(dto.limit ?? 20, 100);
    const where: Prisma.ProductWhereInput = {
      ...(dto.status ? { status: dto.status } : {}),
      ...(dto.categoryId ? { categoryId: dto.categoryId } : {}),
      ...(dto.brandId ? { brandId: dto.brandId } : {}),
      ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
      ...(dto.search
        ? {
            OR: [
              { name: { contains: dto.search, mode: 'insensitive' } },
              { sku: { contains: dto.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.productRepository.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.productRepository.count(where),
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
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  async findProductDetail(id: string) {
    const product = await this.productRepository.findUnique({ id });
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
