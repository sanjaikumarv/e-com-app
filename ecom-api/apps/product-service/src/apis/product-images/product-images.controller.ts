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
  CreateProductImageDto,
  UpdateProductImageDto,
} from './dto/product-image.dto';
import { ProductImagesService } from './product-images.service';

@Controller('product-images')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ProductImagesController {
  constructor(private readonly productImagesService: ProductImagesService) {}

  @Public()
  @Get('product/:productId')
  @ResponseMessage('Product images fetched successfully')
  findByProduct(@Param('productId') productId: string) {
    return this.productImagesService.findByProduct(productId);
  }

  @Post()
  @ResponseMessage('Product image added successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  create(@Body() data: CreateProductImageDto) {
    return this.productImagesService.create(data as never);
  }

  @Patch(':id')
  @ResponseMessage('Product image updated successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() data: UpdateProductImageDto) {
    return this.productImagesService.update(id, data as never);
  }

  @Delete(':id')
  @ResponseMessage('Product image deleted successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.productImagesService.remove(id);
  }
}
