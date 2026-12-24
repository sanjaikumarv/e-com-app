import {
  Body,
  Controller,
  Get,
  Param,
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
import { CreateProductStatusDto } from './dto/product-status.dto';
import { ProductStatusesService } from './product-statuses.service';

@Controller('product-statuses')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ProductStatusesController {
  constructor(
    private readonly productStatusesService: ProductStatusesService,
  ) {}

  @Public()
  @Get('product/:productId')
  @ResponseMessage('Product status history fetched successfully')
  findByProduct(@Param('productId') productId: string) {
    return this.productStatusesService.findByProduct(productId);
  }

  @Post()
  @ResponseMessage('Product status updated successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  create(@Body() dto: CreateProductStatusDto) {
    return this.productStatusesService.create(dto);
  }
}
