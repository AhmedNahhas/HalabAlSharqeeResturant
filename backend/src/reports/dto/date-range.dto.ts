import { IsOptional, IsISO8601 } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class DateRangeDto {
  @ApiPropertyOptional({ example: '2026-11-01' })
  @IsOptional()
  @IsISO8601()
  from?: string

  @ApiPropertyOptional({ example: '2026-11-30' })
  @IsOptional()
  @IsISO8601()
  to?: string
}