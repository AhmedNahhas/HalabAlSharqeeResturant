import { IsOptional, IsString, Length, MaxLength } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class UpdateSettingsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(140)
  restaurantName?: string

  @ApiPropertyOptional({ example: 'SYP' })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currencyCode?: string

  @ApiPropertyOptional({ example: 'Asia/Damascus' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  timezone?: string
}