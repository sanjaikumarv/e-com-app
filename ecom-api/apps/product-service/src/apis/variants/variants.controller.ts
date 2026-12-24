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
import { VariantsService } from './variants.service';

@Controller('variants')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class VariantsController {
  constructor(private readonly variantsService: VariantsService) {}

  @Public()
  @Get('product/:productId')
  findByProduct(@Param('productId') productId: string) {
    return this.variantsService.findByProduct(productId);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.variantsService.findOne(id);
  }

  @Post()
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  create(@Body() data: Prisma.ProductVariantCreateInput) {
    return this.variantsService.create(data);
  }

  @Patch(':id')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  update(
    @Param('id') id: string,
    @Body() data: Prisma.ProductVariantUpdateInput,
  ) {
    return this.variantsService.update(id, data);
  }

  @Delete(':id')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.variantsService.remove(id);
  }
}
