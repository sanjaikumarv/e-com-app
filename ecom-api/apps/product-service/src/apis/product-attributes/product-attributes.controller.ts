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
  CreateProductAttributeDto,
  UpdateProductAttributeDto,
} from './dto/product-attribute.dto';
import { ProductAttributesService } from './product-attributes.service';

@Controller('product-attributes')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ProductAttributesController {
  constructor(
    private readonly productAttributesService: ProductAttributesService,
  ) {}

  @Public()
  @Get('product/:productId')
  @ResponseMessage('Product attributes fetched successfully')
  findByProduct(@Param('productId') productId: string) {
    return this.productAttributesService.findByProduct(productId);
  }

  @Post()
  @ResponseMessage('Product attribute assigned successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  create(@Body() dto: CreateProductAttributeDto) {
    return this.productAttributesService.create(dto);
  }

  @Patch(':id')
  @ResponseMessage('Product attribute updated successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() dto: UpdateProductAttributeDto) {
    return this.productAttributesService.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Product attribute removed successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.productAttributesService.remove(id);
  }
}
