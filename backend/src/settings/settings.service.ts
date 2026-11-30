import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { UpdateSettingsDto } from './dto/update-settings.dto'

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    const settings = await this.prisma.restaurantSettings.findFirst()
    if (!settings) throw new NotFoundException('الإعدادات غير موجودة')
    return settings
  }

  async getPublic() {
    const settings = await this.prisma.restaurantSettings.findFirst()
    return {
      restaurantName: settings?.restaurantName ?? 'حلب الشرقي',
      currencyCode: settings?.currencyCode ?? 'SYP',
      timezone: settings?.timezone ?? 'Asia/Damascus',
    }
  }

  async update(dto: UpdateSettingsDto) {
    const settings = await this.prisma.restaurantSettings.findFirst()
    if (!settings) throw new NotFoundException('الإعدادات غير موجودة')
    return this.prisma.restaurantSettings.update({
      where: { id: settings.id },
      data: {
        restaurantName: dto.restaurantName,
        currencyCode: dto.currencyCode,
        timezone: dto.timezone,
      },
    })
  }
}