import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';
import type {
  CreateProductDto,
  ListProductsDto,
  UpdateProductDto,
} from './dto/product.dto';

const PRODUCT_INCLUDE = {
  images: { orderBy: { sortOrder: 'asc' } },
  attributeValues: {
    include: {
      attributeValue: {
        include: {
          attribute: true,
        },
      },
    },
  },
} as const;

@Injectable()
export class ProductsService {
  constructor(private readonly productRepository: ProductRepository) {}

  findAll() {
    return this.productRepository.findMany({
      include: PRODUCT_INCLUDE,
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
        include: PRODUCT_INCLUDE,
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
    const product = await this.productRepository.findById(id, {
      include: PRODUCT_INCLUDE,
    });
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  async findProductDetail(id: string) {
    const product = await this.productRepository.findUnique(
      { id },
      { include: PRODUCT_INCLUDE },
    );
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  async create(dto: CreateProductDto) {
    const { categoryId, brandId, imageUrl, ...rest } = dto;
    const created = await this.productRepository.create({
      ...rest,
      category: { connect: { id: categoryId } },
      ...(brandId ? { brand: { connect: { id: brandId } } } : {}),
      ...(imageUrl
        ? {
            images: {
              create: [
                {
                  url: imageUrl,
                  altText: rest.name,
                  isPrimary: true,
                  sortOrder: 0,
                },
              ],
            },
          }
        : {}),
    });
    return this.findOne(created.id);
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findOne(id);
    const { categoryId, brandId, imageUrl, ...rest } = dto;
    await this.productRepository.updateById(id, {
      ...rest,
      ...(categoryId ? { category: { connect: { id: categoryId } } } : {}),
      ...(brandId ? { brand: { connect: { id: brandId } } } : {}),
      ...(imageUrl
        ? {
            images: {
              create: [
                {
                  url: imageUrl,
                  altText: rest.name ?? undefined,
                  isPrimary: true,
                  sortOrder: 0,
                },
              ],
            },
          }
        : {}),
    });
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.productRepository.deleteById(id);
  }
}
