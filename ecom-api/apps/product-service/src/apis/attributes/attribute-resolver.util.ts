import type {
  AttributeRepository,
  AttributeValueRepository,
} from '../../repositories';

export async function resolveOrCreateAttributeValue(
  attributeRepo: AttributeRepository,
  attributeValueRepo: AttributeValueRepository,
  rawName: string,
  rawValue: string,
) {
  const name = rawName.trim();
  const value = rawValue.trim();
  const code =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'spec';

  let attribute = await attributeRepo.findByCode(code);
  if (!attribute) {
    attribute = await attributeRepo.findOne({
      name: { equals: name, mode: 'insensitive' },
    });
  }
  if (!attribute) {
    attribute = await attributeRepo.create({
      name,
      code,
      isFilterable: true,
    });
  }

  let attributeValue = await attributeValueRepo.findOne({
    attributeId: attribute.id,
    value: { equals: value, mode: 'insensitive' },
  });
  if (!attributeValue) {
    attributeValue = await attributeValueRepo.create({
      value,
      displayValue: value,
      attribute: { connect: { id: attribute.id } },
    });
  }

  return { attribute, attributeValue };
}
