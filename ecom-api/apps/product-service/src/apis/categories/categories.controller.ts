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
import { CATEGORY_PERMISSION_CODES } from '../../constants';
import type { Prisma } from '../../generated/prisma/client';
import { CategoriesService } from './categories.service';

@Controller('categories')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Public()
  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoriesService.findOne(id);
  }

  @Post()
  @RequirePermissions(CATEGORY_PERMISSION_CODES.CREATE)
  create(@Body() data: Prisma.CategoryCreateInput) {
    return this.categoriesService.create(data);
  }

  @Patch(':id')
  @RequirePermissions(CATEGORY_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() data: Prisma.CategoryUpdateInput) {
    return this.categoriesService.update(id, data);
  }

  @Delete(':id')
  @RequirePermissions(CATEGORY_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(id);
  }
}
