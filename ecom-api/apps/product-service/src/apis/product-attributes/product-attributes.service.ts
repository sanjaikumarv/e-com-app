import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AttributeRepository,
  AttributeValueRepository,
  ProductAttributeRepository,
  ProductRepository,
} from '../../repositories';
import { resolveOrCreateAttributeValue } from '../attributes/attribute-resolver.util';
import type {
  CreateProductAttributeDto,
  UpdateProductAttributeDto,
} from './dto/product-attribute.dto';

const PRODUCT_ATTRIBUTE_INCLUDE = {
  attributeValue: {
    include: {
      attribute: true,
    },
  },
} as const;

@Injectable()
export class ProductAttributesService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly productAttributeRepository: ProductAttributeRepository,
    private readonly attributeRepository: AttributeRepository,
    private readonly attributeValueRepository: AttributeValueRepository,
  ) {}

  findByProduct(productId: string) {
    return this.productAttributeRepository.findMany({
      where: { productId },
      include: PRODUCT_ATTRIBUTE_INCLUDE,
    });
  }

  async findOne(id: string) {
    const attr = await this.productAttributeRepository.findById(id, {
      include: PRODUCT_ATTRIBUTE_INCLUDE,
    });
    if (!attr) {
      throw new NotFoundException(`Product attribute ${id} not found`);
    }
    return attr;
  }

  async create(dto: CreateProductAttributeDto) {
    const product = await this.productRepository.findById(dto.productId);
    if (!product) {
      throw new NotFoundException(`Product ${dto.productId} not found`);
    }

    let attributeValueId = dto.attributeValueId;
    const rawValue = dto.value ?? dto.customValue;

    if (!attributeValueId) {
      if (dto.attributeId && rawValue?.trim()) {
        const attribute = await this.attributeRepository.findById(
          dto.attributeId,
        );
        if (!attribute) {
          throw new NotFoundException(`Attribute ${dto.attributeId} not found`);
        }
        const resolved = await resolveOrCreateAttributeValue(
          this.attributeRepository,
          this.attributeValueRepository,
          attribute.name,
          rawValue,
        );
        attributeValueId = resolved.attributeValue.id;
      } else if (dto.name?.trim() && rawValue?.trim()) {
        const resolved = await resolveOrCreateAttributeValue(
          this.attributeRepository,
          this.attributeValueRepository,
          dto.name,
          rawValue,
        );
        attributeValueId = resolved.attributeValue.id;
      } else {
        throw new BadRequestException(
          'Either attributeValueId or spec name and value are required',
        );
      }
    } else {
      const value =
        await this.attributeValueRepository.findById(attributeValueId);
      if (!value) {
        throw new NotFoundException(
          `Attribute value ${attributeValueId} not found`,
        );
      }
    }

    const existing = await this.productAttributeRepository.findOne({
      productId: dto.productId,
      attributeValueId,
    });

    if (existing) {
      return this.findOne(existing.id);
    }

    const created = await this.productAttributeRepository.create({
      product: { connect: { id: dto.productId } },
      attributeValue: { connect: { id: attributeValueId } },
    });
    return this.findOne(created.id);
  }

  async update(id: string, dto: UpdateProductAttributeDto) {
    await this.findOne(id);
    if (dto.attributeValueId) {
      const value = await this.attributeValueRepository.findById(
        dto.attributeValueId,
      );
      if (!value) {
        throw new NotFoundException(
          `Attribute value ${dto.attributeValueId} not found`,
        );
      }
      await this.productAttributeRepository.updateById(id, {
        attributeValue: { connect: { id: dto.attributeValueId } },
      });
    }
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.productAttributeRepository.deleteById(id);
  }
}
