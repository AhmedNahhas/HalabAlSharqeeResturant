import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'
import { ChangePasswordDto } from './dto/change-password.dto'
import * as bcrypt from 'bcryptjs'

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'asc' },
      select: { id: true, fullName: true, username: true, role: true, isActive: true, createdAt: true },
    })
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, fullName: true, username: true, role: true, isActive: true, createdAt: true },
    })
    if (!user) throw new NotFoundException('المستخدم غير موجود')
    return user
  }

  async create(dto: CreateUserDto) {
    const exists = await this.prisma.user.findUnique({ where: { username: dto.username } })
    if (exists) throw new ConflictException('اسم المستخدم مستخدم بالفعل')
    const passwordHash = await bcrypt.hash(dto.password, 10)
    return this.prisma.user.create({
      data: { fullName: dto.fullName, username: dto.username, passwordHash, role: dto.role },
      select: { id: true, fullName: true, username: true, role: true, isActive: true, createdAt: true },
    })
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOne(id)
    return this.prisma.user.update({
      where: { id },
      data: { fullName: dto.fullName, role: dto.role, isActive: dto.isActive },
      select: { id: true, fullName: true, username: true, role: true, isActive: true, createdAt: true },
    })
  }

  async changePassword(id: string, dto: ChangePasswordDto) {
    await this.findOne(id)
    const passwordHash = await bcrypt.hash(dto.password, 10)
    await this.prisma.user.update({ where: { id }, data: { passwordHash } })
    return { success: true }
  }
}