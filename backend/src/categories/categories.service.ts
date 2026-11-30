import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateCategoryDto } from './dto/create-category.dto'
import { UpdateCategoryDto } from './dto/update-category.dto'

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({ orderBy: { sortOrder: 'asc' } })
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } })
    if (!category) throw new NotFoundException('التصنيف غير موجود')
    return category
  }

  create(dto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: {
        name: dto.name,
        description: dto.description,
        sortOrder: dto.sortOrder ?? 0,
      },
    })
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findOne(id)
    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        sortOrder: dto.sortOrder,
        isActive: dto.isActive,
      },
    })
  }

  async remove(id: string) {
    await this.findOne(id)
    const itemCount = await this.prisma.menuItem.count({ where: { categoryId: id } })
    if (itemCount > 0) {
      throw new ConflictException('لا يمكن حذف قسم يحتوي على أصناف. احذف الأصناف أولاً.')
    }
    await this.prisma.category.delete({ where: { id } })
    return { success: true }
  }

  async setActivation(id: string, isActive: boolean) {
    await this.findOne(id)
    return this.prisma.category.update({ where: { id }, data: { isActive } })
  }
}