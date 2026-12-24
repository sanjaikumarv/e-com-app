import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateProductAttributeDto {
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @IsUUID()
  @IsNotEmpty()
  attributeId: string;

  @IsOptional()
  @IsUUID()
  attributeValueId?: string;

  @IsOptional()
  @IsString()
  customValue?: string;
}

export class UpdateProductAttributeDto {
  @IsOptional()
  @IsUUID()
  attributeValueId?: string;

  @IsOptional()
  @IsString()
  customValue?: string;
}
