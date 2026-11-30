import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { UsersModule } from './users/users.module'
import { SettingsModule } from './settings/settings.module'
import { CategoriesModule } from './categories/categories.module'
import { MenuItemsModule } from './menu-items/menu-items.module'
import { TablesModule } from './tables/tables.module'
import { OrdersModule } from './orders/orders.module'
import { KitchenModule } from './kitchen/kitchen.module'
import { PaymentsModule } from './payments/payments.module'
import { ReportsModule } from './reports/reports.module'
import { RealtimeModule } from './realtime/realtime.module'
import { JwtAuthGuard } from './common/guards/jwt-auth.guard'
import { RolesGuard } from './common/guards/roles.guard'
import { TransformInterceptor } from './common/interceptors/transform.interceptor'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    SettingsModule,
    CategoriesModule,
    MenuItemsModule,
    TablesModule,
    OrdersModule,
    KitchenModule,
    PaymentsModule,
    ReportsModule,
    RealtimeModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
  ],
})
export class AppModule {}