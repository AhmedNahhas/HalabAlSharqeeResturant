import { Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { Request } from 'express'
import { ConfigService } from '@nestjs/config'
import { JwtPayload } from '../common/decorators/current-user.decorator'

function cookieExtractor(req: Request): string | null {
  if (req && req.cookies && req.cookies['access_token']) {
    return req.cookies['access_token']
  }
  return null
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor, ExtractJwt.fromAuthHeaderAsBearerToken()]),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('SESSION_SECRET') || 'dev-secret-change-me',
    })
  }

  async validate(payload: JwtPayload) {
    return { sub: payload.sub, username: payload.username, role: payload.role }
  }
}