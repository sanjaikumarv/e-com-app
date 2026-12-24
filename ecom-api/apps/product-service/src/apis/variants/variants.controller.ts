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
  AssignVariantAttributeDto,
  CreateVariantDto,
  UpdateVariantDto,
} from './dto/variant.dto';
import { VariantsService } from './variants.service';

@Controller('variants')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class VariantsController {
  constructor(private readonly variantsService: VariantsService) {}

  @Public()
  @Get('product/:productId')
  @ResponseMessage('Product variants fetched successfully')
  findByProduct(@Param('productId') productId: string) {
    return this.variantsService.findByProduct(productId);
  }

  @Public()
  @Get(':id')
  @ResponseMessage('Product variant fetched successfully')
  findOne(@Param('id') id: string) {
    return this.variantsService.findOne(id);
  }

  @Post()
  @ResponseMessage('Product variant created successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  create(@Body() data: CreateVariantDto) {
    return this.variantsService.create(data);
  }

  @Patch(':id')
  @ResponseMessage('Product variant updated successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() data: UpdateVariantDto) {
    return this.variantsService.update(id, data);
  }

  @Post(':id/attributes')
  @ResponseMessage('Variant attribute assigned successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  assignAttribute(
    @Param('id') id: string,
    @Body() dto: AssignVariantAttributeDto,
  ) {
    return this.variantsService.assignAttributeValue(id, dto);
  }

  @Delete(':id/attributes/:attributeValueId')
  @ResponseMessage('Variant attribute removed successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  removeAttribute(
    @Param('id') id: string,
    @Param('attributeValueId') attributeValueId: string,
  ) {
    return this.variantsService.removeAttributeValue(id, attributeValueId);
  }

  @Delete(':id')
  @ResponseMessage('Product variant deleted successfully')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.variantsService.remove(id);
  }
}
