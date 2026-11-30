import { Type } from 'class-transformer'
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { CreateOrderItemDto } from './create-order.dto'

export class ModifyOrderDto {
  @ApiPropertyOptional({ type: [CreateOrderItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items?: CreateOrderItemDto[]

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  customerNote?: string
}