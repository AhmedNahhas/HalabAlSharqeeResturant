import { Body, Controller, Delete, Get, Param, Patch, Post, Res, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { UserRole } from '@prisma/client'
import { Response } from 'express'
import { TablesService } from './tables.service'
import { CreateTableDto } from './dto/create-table.dto'
import { UpdateTableDto } from './dto/update-table.dto'
import { Roles } from '../common/decorators/roles.decorator'
import { RolesGuard } from '../common/guards/roles.guard'

@ApiTags('Admin - Tables & QR')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/tables')
export class TablesController {
  constructor(private readonly tablesService: TablesService) {}

  @Get()
  @ApiOperation({ summary: 'List tables' })
  findAll() {
    return this.tablesService.findAll()
  }

  @Post()
  @ApiOperation({ summary: 'Create table and generate token' })
  create(@Body() dto: CreateTableDto) {
    return this.tablesService.create(dto)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Table details' })
  findOne(@Param('id') id: string) {
    return this.tablesService.findOne(id)
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update table number / label' })
  update(@Param('id') id: string, @Body() dto: UpdateTableDto) {
    return this.tablesService.update(id, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Disable table' })
  remove(@Param('id') id: string) {
    return this.tablesService.remove(id)
  }

  @Post(':id/rotate-token')
  @ApiOperation({ summary: 'Revoke old QR and generate a new token' })
  rotateToken(@Param('id') id: string) {
    return this.tablesService.rotateToken(id)
  }

  @Get(':id/qr')
  @ApiOperation({ summary: 'Download QR code image for the table' })
  async qr(@Param('id') id: string, @Res() res: Response) {
    const buffer = await this.tablesService.generateQr(id)
    res.setHeader('Content-Type', 'image/png')
    res.setHeader('Content-Disposition', `attachment; filename="table-${id}.png"`)
    res.send(buffer)
  }
}