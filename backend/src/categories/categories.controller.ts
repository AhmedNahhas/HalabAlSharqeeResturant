import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { UserRole } from '@prisma/client'
import { CategoriesService } from './categories.service'
import { CreateCategoryDto } from './dto/create-category.dto'
import { UpdateCategoryDto } from './dto/update-category.dto'
import { ActivationDto } from './dto/activation.dto'
import { Roles } from '../common/decorators/roles.decorator'
import { RolesGuard } from '../common/guards/roles.guard'

@ApiTags('Admin - Categories')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'List categories' })
  findAll() {
    return this.categoriesService.findAll()
  }

  @Post()
  @ApiOperation({ summary: 'Add category' })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Category details' })
  findOne(@Param('id') id: string) {
    return this.categoriesService.findOne(id)
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update name, description, and sort order' })
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoriesService.update(id, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete/disable category' })
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(id)
  }

  @Patch(':id/activation')
  @ApiOperation({ summary: 'Activate / deactivate category' })
  setActivation(@Param('id') id: string, @Body() dto: ActivationDto) {
    return this.categoriesService.setActivation(id, dto.isActive)
  }
}