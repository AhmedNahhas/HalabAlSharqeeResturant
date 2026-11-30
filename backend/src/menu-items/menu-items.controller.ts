import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger'
import { UserRole } from '@prisma/client'
import { MenuItemsService } from './menu-items.service'
import { CreateMenuItemDto } from './dto/create-menu-item.dto'
import { UpdateMenuItemDto } from './dto/update-menu-item.dto'
import { AvailabilityDto } from './dto/availability.dto'
import { ReorderDto } from './dto/reorder.dto'
import { Roles } from '../common/decorators/roles.decorator'
import { RolesGuard } from '../common/guards/roles.guard'

@ApiTags('Admin - Menu Items')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/menu-items')
export class MenuItemsController {
  constructor(private readonly menuItemsService: MenuItemsService) {}

  @Get()
  @ApiOperation({ summary: 'List all items with filters' })
  findAll(
    @Query('categoryId') categoryId?: string,
    @Query('isAvailable') isAvailable?: string,
    @Query('isActive') isActive?: string,
    @Query('search') search?: string,
  ) {
    return this.menuItemsService.findAll({
      categoryId,
      isAvailable: isAvailable === undefined ? undefined : isAvailable === 'true',
      isActive: isActive === undefined ? undefined : isActive === 'true',
      search,
    })
  }

  @Post()
  @ApiOperation({ summary: 'Add item' })
  create(@Body() dto: CreateMenuItemDto) {
    return this.menuItemsService.create(dto)
  }

  @Patch('reorder')
  @ApiOperation({ summary: 'Reorder items' })
  reorder(@Body() dto: ReorderDto) {
    return this.menuItemsService.reorder(dto)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Item details' })
  findOne(@Param('id') id: string) {
    return this.menuItemsService.findOne(id)
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update name, description, price, and category' })
  update(@Param('id') id: string, @Body() dto: UpdateMenuItemDto) {
    return this.menuItemsService.update(id, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete/disable item' })
  remove(@Param('id') id: string) {
    return this.menuItemsService.remove(id)
  }

  @Post(':id/image')
  @ApiOperation({ summary: 'Upload / replace image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    return this.menuItemsService.saveImage(id, file)
  }

  @Delete(':id/image')
  @ApiOperation({ summary: 'Delete current image' })
  deleteImage(@Param('id') id: string) {
    return this.menuItemsService.deleteImage(id)
  }

  @Patch(':id/availability')
  @ApiOperation({ summary: 'Toggle available / unavailable' })
  setAvailability(@Param('id') id: string, @Body() dto: AvailabilityDto) {
    return this.menuItemsService.setAvailability(id, dto.isAvailable)
  }
}