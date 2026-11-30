import { Controller, Get, Param } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { MenuItemsService } from './menu-items.service'
import { Public } from '../common/decorators/public.decorator'

@ApiTags('Public - Customer Menu')
@Controller('public/menu')
export class PublicMenuController {
  constructor(private readonly menuItemsService: MenuItemsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Public menu with active categories and available items' })
  getMenu() {
    return this.menuItemsService.publicMenu()
  }

  @Public()
  @Get('categories')
  @ApiOperation({ summary: 'Active categories' })
  getCategories() {
    return this.menuItemsService.publicCategories()
  }

  @Public()
  @Get('categories/:categoryId/items')
  @ApiOperation({ summary: 'Items of a specific category' })
  getCategoryItems(@Param('categoryId') categoryId: string) {
    return this.menuItemsService.publicCategoryItems(categoryId)
  }

  @Public()
  @Get('items/:itemId')
  @ApiOperation({ summary: 'Meal details, image, and price' })
  getItem(@Param('itemId') itemId: string) {
    return this.menuItemsService.publicItem(itemId)
  }
}