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
import { CATEGORY_PERMISSION_CODES } from '../../constants';
import { CategoriesService } from './categories.service';
import {
  CreateCategoryDto,
  ListCategoriesDto,
  UpdateCategoryDto,
} from './dto/category.dto';

@Controller('categories')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post('list')
  @ResponseMessage('Categories fetched successfully')
  list(@Body() dto: ListCategoriesDto) {
    return this.categoriesService.list(dto);
  }

  @Get()
  @ResponseMessage('Categories fetched successfully')
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':id')
  @ResponseMessage('Category fetched successfully')
  findOne(@Param('id') id: string) {
    return this.categoriesService.findOne(id);
  }

  @Post()
  @ResponseMessage('Category created successfully')
  @RequirePermissions(CATEGORY_PERMISSION_CODES.CREATE)
  create(@Body() data: CreateCategoryDto) {
    return this.categoriesService.create(data);
  }

  @Patch(':id')
  @ResponseMessage('Category updated successfully')
  @RequirePermissions(CATEGORY_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() data: UpdateCategoryDto) {
    return this.categoriesService.update(id, data);
  }

  @Delete(':id')
  @ResponseMessage('Category deleted successfully')
  @RequirePermissions(CATEGORY_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(id);
  }
}
