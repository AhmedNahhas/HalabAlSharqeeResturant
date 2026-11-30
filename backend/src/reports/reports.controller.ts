import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { UserRole } from '@prisma/client'
import { ReportsService } from './reports.service'
import { Roles } from '../common/decorators/roles.decorator'
import { RolesGuard } from '../common/guards/roles.guard'

@ApiTags('Admin - Reports')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Daily / weekly / monthly summary' })
  summary() {
    return this.reportsService.summary()
  }

  @Get('revenue')
  @ApiOperation({ summary: 'Revenue within a date range' })
  revenue(@Query('from') from?: string, @Query('to') to?: string) {
    return this.reportsService.revenue(from, to)
  }

  @Get('tables')
  @ApiOperation({ summary: 'Total orders and sales per table' })
  tables() {
    return this.reportsService.tables()
  }

  @Get('top-items')
  @ApiOperation({ summary: 'Most ordered items' })
  topItems(@Query('from') from?: string, @Query('to') to?: string) {
    return this.reportsService.topItems(from, to)
  }

  @Get('orders')
  @ApiOperation({ summary: 'Order counts by status and period' })
  orders(@Query('from') from?: string, @Query('to') to?: string) {
    return this.reportsService.orders(from, to)
  }
}