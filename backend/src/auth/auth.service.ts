import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../prisma/prisma.service'
import * as bcrypt from 'bcryptjs'
import { JwtPayload } from '../common/decorators/current-user.decorator'

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(username: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { username } })
    if (!user || !user.isActive) {
      throw new UnauthorizedException('اسم المستخدم أو كلمة المرور غير صحيحة')
    }
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) {
      throw new UnauthorizedException('اسم المستخدم أو كلمة المرور غير صحيحة')
    }
    const payload: JwtPayload = { sub: user.id, username: user.username, role: user.role }
    const token = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>('SESSION_SECRET') || 'dev-secret-change-me',
      expiresIn: '12h',
    })
    return {
      accessToken: token,
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: user.role,
        isActive: user.isActive,
      },
    }
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new UnauthorizedException()
    return {
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      role: user.role,
      isActive: user.isActive,
    }
  }
}