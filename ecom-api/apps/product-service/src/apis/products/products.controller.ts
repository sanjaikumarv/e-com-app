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
  CreateProductDto,
  ListProductsDto,
  UpdateProductDto,
} from './dto/product.dto';
import { ProductsService } from './products.service';

@Controller('products')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post('list')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.READ)
  @ResponseMessage('Products fetched successfully')
  list(@Body() dto: ListProductsDto) {
    return this.productsService.list(dto);
  }

  @Public()
  @Get()
  @ResponseMessage('Products fetched successfully')
  findAll() {
    return this.productsService.findAll();
  }

  @Public()
  @Get(':id')
  @ResponseMessage('Product fetched successfully')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Post()
  @ResponseMessage('Product created successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.CREATE)
  create(@Body() data: CreateProductDto) {
    return this.productsService.create(data as never);
  }

  @Patch(':id')
  @ResponseMessage('Product updated successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() data: UpdateProductDto) {
    return this.productsService.update(id, data as never);
  }

  @Delete(':id')
  @ResponseMessage('Product deleted successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
