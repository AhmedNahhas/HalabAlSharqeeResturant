import { Module } from '@nestjs/common'
import { MenuItemsService } from './menu-items.service'
import { MenuItemsController } from './menu-items.controller'
import { PublicMenuController } from './public-menu.controller'

@Module({
  controllers: [MenuItemsController, PublicMenuController],
  providers: [MenuItemsService],
  exports: [MenuItemsService],
})
export class MenuItemsModule {}