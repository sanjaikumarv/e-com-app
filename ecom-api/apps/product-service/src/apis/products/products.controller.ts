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

  @Public()
  @Post('list')
  list(@Body() dto: ListProductsDto) {
    return this.productsService.list(dto);
  }

  @Public()
  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Post()
  @RequirePermissions(PRODUCT_PERMISSION_CODES.CREATE)
  create(@Body() data: CreateProductDto) {
    return this.productsService.create(data as never);
  }

  @Patch(':id')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() data: UpdateProductDto) {
    return this.productsService.update(id, data as never);
  }

  @Delete(':id')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
