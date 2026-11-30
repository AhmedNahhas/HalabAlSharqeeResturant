import { Controller, Get } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { SettingsService } from './settings.service'
import { Public } from '../common/decorators/public.decorator'

@ApiTags('Public - Settings')
@Controller('public/settings')
export class PublicSettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Public restaurant settings (name, currency, timezone)' })
  get() {
    return this.settingsService.getPublic()
  }
}