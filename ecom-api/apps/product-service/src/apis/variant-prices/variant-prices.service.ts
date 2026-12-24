import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductPriceRepository } from '../../repositories';
import type {
  CreateVariantPriceDto,
  UpdateVariantPriceDto,
} from './dto/variant-price.dto';

@Injectable()
export class VariantPricesService {
  constructor(private readonly priceRepository: ProductPriceRepository) {}

  findByProduct(varientId: string) {
    return this.priceRepository.findMany({
      where: { varientId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findByVariant(variantId: string) {
    return this.priceRepository.findMany({
      where: { variantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const price = await this.priceRepository.findById(id);
    if (!price) {
      throw new NotFoundException(`Price ${id} not found`);
    }
    return price;
  }

  create(dto: CreateVariantPriceDto) {
    return this.priceRepository.create({
      product: { connect: { id: dto.varientId } },
      ...(dto.variantId ? { variant: { connect: { id: dto.variantId } } } : {}),
      price: dto.price,
      compareAtPrice: dto.compareAtPrice,
      costPrice: dto.costPrice,
      currency: dto.currency,
      isLatest: dto.isLatest,
    });
  }

  async update(id: string, dto: UpdateVariantPriceDto) {
    await this.findOne(id);
    return this.priceRepository.updateById(id, dto);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.priceRepository.deleteById(id);
  }
}
