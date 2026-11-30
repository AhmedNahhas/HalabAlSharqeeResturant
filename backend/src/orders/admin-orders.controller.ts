import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { OrderStatus, UserRole } from '@prisma/client'
import { OrdersService } from './orders.service'
import { ModifyOrderDto } from './dto/modify-order.dto'
import { CancelOrderDto } from './dto/cancel-order.dto'
import { UpdateOrderStatusDto } from './dto/update-order-status.dto'
import { Roles } from '../common/decorators/roles.decorator'
import { RolesGuard } from '../common/guards/roles.guard'
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator'

@ApiTags('Admin - Orders')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'List orders with search and filters' })
  findAll(
    @Query('search') search?: string,
    @Query('status') status?: OrderStatus,
    @Query('tableId') tableId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.ordersService.adminFindAll({ search, status, tableId, from, to })
  }

  @Get(':id')
  @ApiOperation({ summary: 'Order details' })
  findOne(@Param('id') id: string) {
    return this.ordersService.adminFindOne(id)
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Administrative edit with audit log' })
  update(
    @Param('id') id: string,
    @Body() dto: ModifyOrderDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.ordersService.adminUpdate(id, dto, user.sub)
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel order with reason' })
  cancel(
    @Param('id') id: string,
    @Body() dto: CancelOrderDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.ordersService.adminCancel(id, dto.reason, user.sub)
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update status with Admin privileges' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.ordersService.updateStatus(id, dto, user.sub)
  }
}