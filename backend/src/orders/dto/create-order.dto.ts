import { Type } from 'class-transformer'
import { IsArray, IsInt, IsOptional, IsString, IsUUID, Min, ValidateNested } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class CreateOrderItemDto {
  @ApiProperty()
  @IsUUID()
  menuItemId: string

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  quantity: number

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string
}

export class CreateOrderDto {
  @ApiProperty()
  @IsString()
  tableToken: string

  @ApiProperty({ type: [CreateOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[]

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  customerNote?: string
}