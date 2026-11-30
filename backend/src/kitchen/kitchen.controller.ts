import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { UserRole } from '@prisma/client'
import { OrdersService } from '../orders/orders.service'
import { UpdateOrderStatusDto } from '../orders/dto/update-order-status.dto'
import { Roles } from '../common/decorators/roles.decorator'
import { RolesGuard } from '../common/guards/roles.guard'
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator'

@ApiTags('Kitchen Display (Chef/Admin)')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.CHEF, UserRole.ADMIN)
@Controller('kitchen/orders')
export class KitchenController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'Active orders sorted from oldest to newest' })
  findActive() {
    return this.ordersService.kitchenFindActive()
  }

  @Get('history')
  @ApiOperation({ summary: 'Completed / cancelled orders' })
  history() {
    return this.ordersService.kitchenHistory()
  }

  @Get(':id')
  @ApiOperation({ summary: 'Order details' })
  findOne(@Param('id') id: string) {
    return this.ordersService.kitchenFindOne(id)
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update order status' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.ordersService.updateStatus(id, dto, user.sub)
  }
}