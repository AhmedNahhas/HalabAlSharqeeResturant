import { IsBoolean } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class AvailabilityDto {
  @ApiProperty()
  @IsBoolean()
  isAvailable: boolean
}