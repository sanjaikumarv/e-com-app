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
  CreateVariantImageDto,
  UpdateVariantImageDto,
} from './dto/variant-image.dto';
import { VariantImagesService } from './variant-images.service';

@Controller('variant-images')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class VariantImagesController {
  constructor(private readonly variantImagesService: VariantImagesService) {}

  @Public()
  @Get('variant/:variantId')
  findByVariant(@Param('variantId') variantId: string) {
    return this.variantImagesService.findByVariant(variantId);
  }

  @Post()
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  create(@Body() data: CreateVariantImageDto) {
    return this.variantImagesService.create(data as never);
  }

  @Patch(':id')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() data: UpdateVariantImageDto) {
    return this.variantImagesService.update(id, data as never);
  }

  @Delete(':id')
  @RequirePermissions(PRODUCT_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.variantImagesService.remove(id);
  }
}
