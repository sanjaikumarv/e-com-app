import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PermissionGuard, Public, RequirePermissions } from '@app/common';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { PRODUCT_PERMISSION_CODES } from '../../constants';
import type { Prisma } from '../../generated/prisma/client';
import { ProductImagesService } from './product-images.service';

@Controller('product-images')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ProductImagesController {
  constructor(private readonly productImagesService: ProductImagesService) {}

  @Public()
  @Get('product/:productId')
  findByProduct(@Param('productId') productId: string) {
    return this.productImagesService.findByProduct(productId);
  }

  @Post()
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  create(@Body() data: Prisma.ProductImageCreateInput) {
    return this.productImagesService.create(data);
  }

  @Patch(':id')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  update(
    @Param('id') id: string,
    @Body() data: Prisma.ProductImageUpdateInput,
  ) {
    return this.productImagesService.update(id, data);
  }

  @Delete(':id')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.productImagesService.remove(id);
  }
}
