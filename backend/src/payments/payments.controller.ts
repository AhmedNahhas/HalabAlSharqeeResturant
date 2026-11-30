import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { UserRole } from '@prisma/client'
import { PaymentsService } from './payments.service'
import { CreatePaymentDto } from './dto/create-payment.dto'
import { RefundPaymentDto } from './dto/refund-payment.dto'
import { Roles } from '../common/decorators/roles.decorator'
import { RolesGuard } from '../common/guards/roles.guard'
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator'

@ApiTags('Admin - Payments')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('orders/:id/payments')
  @ApiOperation({ summary: 'Record a payment' })
  create(
    @Param('id') id: string,
    @Body() dto: CreatePaymentDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.paymentsService.create(id, dto, user.sub)
  }

  @Get('orders/:id/payments')
  @ApiOperation({ summary: 'View order payments' })
  list(@Param('id') id: string) {
    return this.paymentsService.listForOrder(id)
  }

  @Get('payments')
  @ApiOperation({ summary: 'List all payments' })
  listAll() {
    return this.paymentsService.listAll()
  }

  @Post('payments/:id/refund')
  @ApiOperation({ summary: 'Record a refund' })
  refund(
    @Param('id') id: string,
    @Body() dto: RefundPaymentDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.paymentsService.refund(id, dto.note, user.sub)
  }
}