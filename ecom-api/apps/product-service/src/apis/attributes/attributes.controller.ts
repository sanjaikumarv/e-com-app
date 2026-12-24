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
import { ATTRIBUTE_PERMISSION_CODES } from '../../constants';
import { AttributesService } from './attributes.service';
import {
  CreateAttributeDto,
  CreateAttributeValueDto,
  UpdateAttributeDto,
} from './dto/attribute.dto';

@Controller('attributes')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class AttributesController {
  constructor(private readonly attributesService: AttributesService) {}

  @Public()
  @Get()
  findAll() {
    return this.attributesService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.attributesService.findOne(id);
  }

  @Post()
  @RequirePermissions(ATTRIBUTE_PERMISSION_CODES.CREATE)
  create(@Body() data: CreateAttributeDto) {
    return this.attributesService.create(data);
  }

  @Patch(':id')
  @RequirePermissions(ATTRIBUTE_PERMISSION_CODES.UPDATE)
  update(@Param('id') id: string, @Body() data: UpdateAttributeDto) {
    return this.attributesService.update(id, data);
  }

  @Delete(':id')
  @RequirePermissions(ATTRIBUTE_PERMISSION_CODES.DELETE)
  remove(@Param('id') id: string) {
    return this.attributesService.remove(id);
  }

  @Post(':id/values')
  @RequirePermissions(ATTRIBUTE_PERMISSION_CODES.UPDATE)
  addValue(@Param('id') id: string, @Body() data: CreateAttributeValueDto) {
    return this.attributesService.addValue(id, data);
  }
}
