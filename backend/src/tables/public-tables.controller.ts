import { Controller, Get, Param } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { TablesService } from './tables.service'
import { Public } from '../common/decorators/public.decorator'

@ApiTags('Public - Tables')
@Controller('public/tables')
export class PublicTablesController {
  constructor(private readonly tablesService: TablesService) {}

  @Public()
  @Get(':token')
  @ApiOperation({ summary: 'Validate QR and return public table data' })
  validate(@Param('token') token: string) {
    return this.tablesService.validateToken(token)
  }
}