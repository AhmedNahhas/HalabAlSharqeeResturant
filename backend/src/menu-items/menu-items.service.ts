import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../prisma/prisma.service'
import { CreateMenuItemDto } from './dto/create-menu-item.dto'
import { UpdateMenuItemDto } from './dto/update-menu-item.dto'
import { ReorderDto } from './dto/reorder.dto'
import { Prisma } from '@prisma/client'
import { promises as fs } from 'fs'
import { join, extname } from 'path'

@Injectable()
export class MenuItemsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private get uploadDir() {
    return this.config.get<string>('UPLOAD_DIR') || './uploads'
  }

  async findAll(filters: { categoryId?: string; isAvailable?: boolean; isActive?: boolean; search?: string }) {
    const where: Prisma.MenuItemWhereInput = {}
    if (filters.categoryId) where.categoryId = filters.categoryId
    if (filters.isAvailable !== undefined) where.isAvailable = filters.isAvailable
    if (filters.isActive !== undefined) where.isActive = filters.isActive
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ]
    }
    return this.prisma.menuItem.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: { category: true },
    })
  }

  async findOne(id: string) {
    const item = await this.prisma.menuItem.findUnique({ where: { id }, include: { category: true } })
    if (!item) throw new NotFoundException('الصنف غير موجود')
    return item
  }

  create(dto: CreateMenuItemDto) {
    return this.prisma.menuItem.create({
      data: {
        categoryId: dto.categoryId,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        isAvailable: dto.isAvailable ?? true,
        isActive: dto.isActive ?? true,
        sortOrder: dto.sortOrder ?? 0,
      },
    })
  }

  async update(id: string, dto: UpdateMenuItemDto) {
    await this.findOne(id)
    return this.prisma.menuItem.update({
      where: { id },
      data: {
        categoryId: dto.categoryId,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        isAvailable: dto.isAvailable,
        isActive: dto.isActive,
        sortOrder: dto.sortOrder,
      },
    })
  }

  async remove(id: string) {
    await this.findOne(id)
    const item = await this.prisma.menuItem.findUnique({ where: { id } })
    await this.prisma.$transaction([
      // Preserve order history snapshots but detach the deleted item.
      this.prisma.orderItem.updateMany({ where: { menuItemId: id }, data: { menuItemId: null } }),
      this.prisma.menuItem.delete({ where: { id } }),
    ])
    // Best-effort removal of the stored image file.
    if (item?.imagePath) {
      const filePath = join(process.cwd(), item.imagePath.replace(/^\/uploads\//, 'uploads/'))
      await fs.rm(filePath, { force: true }).catch(() => undefined)
    }
    return { success: true }
  }

  async setAvailability(id: string, isAvailable: boolean) {
    await this.findOne(id)
    return this.prisma.menuItem.update({ where: { id }, data: { isAvailable } })
  }

  async reorder(dto: ReorderDto) {
    await this.prisma.$transaction(
      dto.items.map((it) =>
        this.prisma.menuItem.update({ where: { id: it.id }, data: { sortOrder: it.sortOrder } }),
      ),
    )
    return { success: true }
  }

  async saveImage(id: string, file: Express.Multer.File) {
    await this.findOne(id)
    if (!file) throw new BadRequestException('لم يتم إرفاق صورة')
    const allowed = ['.jpg', '.jpeg', '.png', '.webp']
    const ext = extname(file.originalname).toLowerCase()
    if (!allowed.includes(ext)) {
      throw new BadRequestException('صيغة الصورة غير مدعومة')
    }
    const dir = join(this.uploadDir, 'menu')
    await fs.mkdir(dir, { recursive: true })
    const filename = `${id}-${Date.now()}${ext}`
    await fs.writeFile(join(dir, filename), file.buffer)
    const imagePath = `/uploads/menu/${filename}`
    return this.prisma.menuItem.update({ where: { id }, data: { imagePath } })
  }

  async deleteImage(id: string) {
    await this.findOne(id)
    return this.prisma.menuItem.update({ where: { id }, data: { imagePath: null } })
  }

  // ---- Public ----
  async publicMenu() {
    const [categories, items] = await Promise.all([
      this.prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.menuItem.findMany({
        where: { isActive: true, isAvailable: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
    ])
    return { categories, items }
  }

  async publicCategories() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    })
  }

  async publicCategoryItems(categoryId: string) {
    return this.prisma.menuItem.findMany({
      where: { isActive: true, isAvailable: true, categoryId },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    })
  }

  async publicItem(itemId: string) {
    const item = await this.prisma.menuItem.findFirst({
      where: { id: itemId, isActive: true },
    })
    if (!item) throw new NotFoundException('الصنف غير موجود')
    return item
  }
}