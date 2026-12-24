import { Injectable, NotFoundException } from '@nestjs/common';
import { AttributeRepository, AttributeValueRepository } from '../../repositories';
import type { Prisma } from '../../generated/prisma/client';

@Injectable()
export class AttributesService {
  constructor(
    private readonly attributeRepository: AttributeRepository,
    private readonly attributeValueRepository: AttributeValueRepository,
  ) {}

  findAll() {
    return this.attributeRepository.findMany({
      include: { values: { orderBy: { sortOrder: 'asc' } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const attribute = await this.attributeRepository.findById(id, {
      include: { values: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!attribute) {
      throw new NotFoundException(`Attribute ${id} not found`);
    }
    return attribute;
  }

  create(data: Prisma.AttributeCreateInput) {
    return this.attributeRepository.create(data);
  }

  async update(id: string, data: Prisma.AttributeUpdateInput) {
    await this.findOne(id);
    return this.attributeRepository.updateById(id, data);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.attributeRepository.deleteById(id);
  }

  addValue(attributeId: string, data: Omit<Prisma.AttributeValueCreateInput, 'attribute'>) {
    return this.attributeValueRepository.create({
      ...data,
      attribute: { connect: { id: attributeId } },
    });
  }
}
