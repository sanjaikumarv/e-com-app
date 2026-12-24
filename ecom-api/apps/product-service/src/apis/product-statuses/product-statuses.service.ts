import { Injectable } from '@nestjs/common';
import { ProductStatusHistoryRepository } from '../../repositories';
import type { CreateProductStatusDto } from './dto/product-status.dto';

@Injectable()
export class ProductStatusesService {
  constructor(
    private readonly productStatusHistoryRepository: ProductStatusHistoryRepository,
  ) {}

  findByProduct(productId: string) {
    return this.productStatusHistoryRepository.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(dto: CreateProductStatusDto) {
    return this.productStatusHistoryRepository.create({
      status: dto.status,
      product: { connect: { id: dto.productId } },
    });
  }
}
