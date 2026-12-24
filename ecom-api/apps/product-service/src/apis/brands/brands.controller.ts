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
import { BRAND_PERMISSION_CODES } from '../../constants';
import type { Prisma } from '../../generated/prisma/client';
import { BrandsService } from './brands.service';

@Controller('brands')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Public()
  @Get()
  findAll() {
    return this.brandsService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.brandsService.findOne(id);
  }

  @Post()
  @RequirePermissions(BRAND_PERMISSION_CODES.CREATE)
  create(@Body() data: Prisma.BrandCreateInput) {
    return this.brandsService.create(data);
  }

  @Patch(':id')
  @RequirePermissions(BRAND_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() data: Prisma.BrandUpdateInput) {
    return this.brandsService.update(id, data);
  }

  @Delete(':id')
  @RequirePermissions(BRAND_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.brandsService.remove(id);
  }
}
