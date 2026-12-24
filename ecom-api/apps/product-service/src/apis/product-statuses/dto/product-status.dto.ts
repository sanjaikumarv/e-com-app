import { IsEnum, IsNotEmpty, IsUUID } from 'class-validator';
import { ProductStatus } from '../../../generated/prisma/client';

export class CreateProductStatusDto {
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @IsEnum(ProductStatus)
  status: ProductStatus;
}
