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
import {
  PermissionGuard,
  Public,
  RequirePermissions,
  ResponseMessage,
} from '@app/common';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { PRODUCT_PERMISSION_CODES } from '../../constants';
import {
  CreateVariantPriceDto,
  UpdateVariantPriceDto,
} from './dto/variant-price.dto';
import { VariantPricesService } from './variant-prices.service';

@Controller('variant-prices')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class VariantPricesController {
  constructor(private readonly variantPricesService: VariantPricesService) {}

  @Public()
  @Get('product/:productId')
  @ResponseMessage('Variant prices fetched successfully')
  findByProduct(@Param('productId') productId: string) {
    return this.variantPricesService.findByProduct(productId);
  }

  @Public()
  @Get('variant/:variantId')
  @ResponseMessage('Variant prices fetched successfully')
  findByVariant(@Param('variantId') variantId: string) {
    return this.variantPricesService.findByVariant(variantId);
  }

  @Post()
  @ResponseMessage('Variant price created successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  create(@Body() dto: CreateVariantPriceDto) {
    return this.variantPricesService.create(dto);
  }

  @Patch(':id')
  @ResponseMessage('Variant price updated successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() dto: UpdateVariantPriceDto) {
    return this.variantPricesService.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Variant price deleted successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.variantPricesService.remove(id);
  }
}
