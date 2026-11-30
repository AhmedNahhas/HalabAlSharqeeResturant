import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { Request, Response } from 'express'
import { AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator'
import { Public } from '../common/decorators/public.decorator'

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Admin or Chef login' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto.username, dto.password)
    res.cookie('access_token', result.accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE === 'true',
      maxAge: 12 * 60 * 60 * 1000,
    })
    return { user: result.user }
  }

  @Public()
  @Post('logout')
  @ApiOperation({ summary: 'Logout' })
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token')
    return { success: true }
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Current staff member details' })
  async me(@CurrentUser() user: JwtPayload) {
    return this.authService.me(user.sub)
  }
}