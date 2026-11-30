import { Body, Controller, Get, Headers, Param, Patch, Post } from '@nestjs/common'
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger'
import { OrdersService } from './orders.service'
import { CreateOrderDto } from './dto/create-order.dto'
import { ModifyOrderDto } from './dto/modify-order.dto'
import { CancelOrderDto } from './dto/cancel-order.dto'
import { Public } from '../common/decorators/public.decorator'

@ApiTags('Public - Customer Orders')
@Controller('public/orders')
export class PublicOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Create a new order for the table' })
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  create(
    @Body() dto: CreateOrderDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.ordersService.createPublic(dto, idempotencyKey)
  }

  @Public()
  @Get(':orderId')
  @ApiOperation({ summary: 'Order details using the order access token' })
  @ApiHeader({ name: 'x-order-token', required: true })
  getOne(@Param('orderId') orderId: string, @Headers('x-order-token') token?: string) {
    return this.ordersService.getPublicOrder(orderId, token)
  }

  @Public()
  @Get(':orderId/status')
  @ApiOperation({ summary: 'Track order status' })
  @ApiHeader({ name: 'x-order-token', required: true })
  getStatus(@Param('orderId') orderId: string, @Headers('x-order-token') token?: string) {
    return this.ordersService.getPublicStatus(orderId, token)
  }

  @Public()
  @Patch(':orderId')
  @ApiOperation({ summary: 'Modify order (only if status is NEW)' })
  @ApiHeader({ name: 'x-order-token', required: true })
  modify(
    @Param('orderId') orderId: string,
    @Headers('x-order-token') token: string,
    @Body() dto: ModifyOrderDto,
  ) {
    return this.ordersService.modifyPublic(orderId, token, dto)
  }

  @Public()
  @Post(':orderId/cancel')
  @ApiOperation({ summary: 'Request cancellation per restaurant policy' })
  @ApiHeader({ name: 'x-order-token', required: true })
  cancel(
    @Param('orderId') orderId: string,
    @Headers('x-order-token') token: string,
    @Body() dto: CancelOrderDto,
  ) {
    return this.ordersService.cancelPublic(orderId, token, dto.reason)
  }
}