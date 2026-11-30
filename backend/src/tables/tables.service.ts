import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../prisma/prisma.service'
import { CreateTableDto } from './dto/create-table.dto'
import { UpdateTableDto } from './dto/update-table.dto'
import { randomBytes } from 'crypto'
import * as QRCode from 'qrcode'

@Injectable()
export class TablesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private generateToken(): string {
    return randomBytes(16).toString('hex')
  }

  private buildMenuUrl(token: string): string {
    const base = this.config.get<string>('APP_BASE_URL') || 'http://localhost:3000'
    return `${base}/menu?table=${token}`
  }

  findAll() {
    return this.prisma.diningTable.findMany({ orderBy: { tableNumber: 'asc' } })
  }

  async findOne(id: string) {
    const table = await this.prisma.diningTable.findUnique({ where: { id } })
    if (!table) throw new NotFoundException('الطاولة غير موجودة')
    return table
  }

  async create(dto: CreateTableDto) {
    const exists = await this.prisma.diningTable.findUnique({ where: { tableNumber: dto.tableNumber } })
    if (exists) throw new BadRequestException('رقم الطاولة مستخدم بالفعل')
    return this.prisma.diningTable.create({
      data: {
        tableNumber: dto.tableNumber,
        label: dto.label,
        publicToken: this.generateToken(),
      },
    })
  }

  async update(id: string, dto: UpdateTableDto) {
    await this.findOne(id)
    return this.prisma.diningTable.update({
      where: { id },
      data: { tableNumber: dto.tableNumber, label: dto.label, isActive: dto.isActive },
    })
  }

  async remove(id: string) {
    await this.findOne(id)
    await this.prisma.diningTable.update({ where: { id }, data: { isActive: false } })
    return { success: true }
  }

  async rotateToken(id: string) {
    await this.findOne(id)
    return this.prisma.diningTable.update({
      where: { id },
      data: { publicToken: this.generateToken() },
    })
  }

  async generateQr(id: string): Promise<Buffer> {
    const table = await this.findOne(id)
    const url = this.buildMenuUrl(table.publicToken)
    return QRCode.toBuffer(url, { width: 512, margin: 2 })
  }

  // ---- Public ----
  async validateToken(token: string) {
    const table = await this.prisma.diningTable.findUnique({ where: { publicToken: token } })
    if (!table || !table.isActive) {
      throw new NotFoundException('الطاولة غير موجودة أو غير مفعّلة')
    }
    return {
      id: table.id,
      tableNumber: table.tableNumber,
      label: table.label,
    }
  }
}