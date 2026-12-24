import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductAttributeRepository } from '../../repositories';
import type {
  CreateProductAttributeDto,
  UpdateProductAttributeDto,
} from './dto/product-attribute.dto';

@Injectable()
export class ProductAttributesService {
  constructor(
    private readonly productAttributeRepository: ProductAttributeRepository,
  ) {}

  findByProduct(productId: string) {
    return this.productAttributeRepository.findMany({
      where: { productId },
    });
  }

  async findOne(id: string) {
    const attr = await this.productAttributeRepository.findById(id);
    if (!attr) {
      throw new NotFoundException(`Product attribute ${id} not found`);
    }
    return attr;
  }

  create(dto: CreateProductAttributeDto) {
    return this.productAttributeRepository.create({
      product: { connect: { id: dto.productId } },
      attribute: { connect: { id: dto.attributeId } },
      ...(dto.attributeValueId
        ? { attributeValue: { connect: { id: dto.attributeValueId } } }
        : {}),
      customValue: dto.customValue,
    });
  }

  async update(id: string, dto: UpdateProductAttributeDto) {
    await this.findOne(id);
    return this.productAttributeRepository.updateById(id, {
      ...(dto.attributeValueId !== undefined
        ? { attributeValue: { connect: { id: dto.attributeValueId } } }
        : {}),
      ...(dto.customValue !== undefined ? { customValue: dto.customValue } : {}),
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.productAttributeRepository.deleteById(id);
  }
}
