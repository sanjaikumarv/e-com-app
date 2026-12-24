import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AttributeRepository,
  AttributeValueRepository,
  ProductVariantRepository,
  VariantAttributeRepository,
} from '../../repositories';
import { resolveOrCreateAttributeValue } from '../attributes/attribute-resolver.util';
import type {
  AssignVariantAttributeDto,
  CreateVariantDto,
  UpdateVariantDto,
} from './dto/variant.dto';

const VARIANT_INCLUDE = {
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
export class VariantsService {
  constructor(
    private readonly variantRepository: ProductVariantRepository,
    private readonly variantAttributeRepository: VariantAttributeRepository,
    private readonly attributeRepository: AttributeRepository,
    private readonly attributeValueRepository: AttributeValueRepository,
  ) {}

  findByProduct(productId: string) {
    return this.variantRepository.findMany({
      where: { productId },
      include: VARIANT_INCLUDE,
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const variant = await this.variantRepository.findById(id, {
      include: VARIANT_INCLUDE,
    });
    if (!variant) {
      throw new NotFoundException(`Variant ${id} not found`);
    }
    return variant;
  }

  private async resolveAttributeValueIds(
    attributeValueIds?: string[],
    specs?: Array<{ name: string; value: string }>,
  ): Promise<string[]> {
    const resolved = new Set<string>(attributeValueIds ?? []);
    if (specs && specs.length > 0) {
      for (const spec of specs) {
        if (!spec.name?.trim() || !spec.value?.trim()) continue;
        const { attributeValue } = await resolveOrCreateAttributeValue(
          this.attributeRepository,
          this.attributeValueRepository,
          spec.name,
          spec.value,
        );
        resolved.add(attributeValue.id);
      }
    }
    return Array.from(resolved);
  }

  async create(dto: CreateVariantDto) {
    const { productId, attributeValueIds, specs, imageUrl, ...rest } = dto;
    const allValueIds = await this.resolveAttributeValueIds(
      attributeValueIds,
      specs,
    );

    const created = await this.variantRepository.create({
      ...rest,
      product: { connect: { id: productId } },
      ...(imageUrl
        ? {
            images: {
              create: [
                {
                  url: imageUrl,
                  altText: rest.title,
                  isPrimary: true,
                  sortOrder: 0,
                },
              ],
            },
          }
        : {}),
      ...(allValueIds.length > 0
        ? {
            attributeValues: {
              create: allValueIds.map((attributeValueId) => ({
                attributeValueId,
              })),
            },
          }
        : {}),
    });

    return this.findOne(created.id);
  }

  async update(id: string, dto: UpdateVariantDto) {
    await this.findOne(id);
    const { attributeValueIds, specs, imageUrl, ...rest } = dto;
    const hasSpecUpdates =
      attributeValueIds !== undefined || specs !== undefined;
    const allValueIds = hasSpecUpdates
      ? await this.resolveAttributeValueIds(attributeValueIds, specs)
      : undefined;

    await this.variantRepository.updateById(id, {
      ...rest,
      ...(imageUrl
        ? {
            images: {
              create: [
                {
                  url: imageUrl,
                  altText: rest.title ?? undefined,
                  isPrimary: true,
                  sortOrder: 0,
                },
              ],
            },
          }
        : {}),
      ...(allValueIds !== undefined
        ? {
            attributeValues: {
              deleteMany: {},
              create: allValueIds.map((attributeValueId) => ({
                attributeValueId,
              })),
            },
          }
        : {}),
    });

    return this.findOne(id);
  }

  async assignAttributeValue(id: string, dto: AssignVariantAttributeDto) {
    await this.findOne(id);
    let targetValueId = dto.attributeValueId;

    if (!targetValueId) {
      if (!dto.name?.trim() || !dto.value?.trim()) {
        throw new BadRequestException(
          'Either attributeValueId or both name and value are required',
        );
      }
      const { attributeValue } = await resolveOrCreateAttributeValue(
        this.attributeRepository,
        this.attributeValueRepository,
        dto.name,
        dto.value,
      );
      targetValueId = attributeValue.id;
    } else {
      const exists =
        await this.attributeValueRepository.findById(targetValueId);
      if (!exists) {
        throw new NotFoundException(
          `Attribute value ${targetValueId} not found`,
        );
      }
    }

    await this.variantRepository.updateById(id, {
      attributeValues: {
        deleteMany: { attributeValueId: targetValueId },
        create: { attributeValueId: targetValueId },
      },
    });
    return this.findOne(id);
  }

  async removeAttributeValue(id: string, attributeValueId: string) {
    await this.findOne(id);
    await this.variantAttributeRepository.deleteByVariantAndValue(
      id,
      attributeValueId,
    );
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.variantRepository.deleteById(id);
  }
}
