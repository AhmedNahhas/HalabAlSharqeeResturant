import { Module } from '@nestjs/common'
import { OrdersService } from './orders.service'
import { PublicOrdersController } from './public-orders.controller'
import { AdminOrdersController } from './admin-orders.controller'
import { RealtimeModule } from '../realtime/realtime.module'

@Module({
  imports: [RealtimeModule],
  controllers: [PublicOrdersController, AdminOrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}