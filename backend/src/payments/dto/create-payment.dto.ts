import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { PaymentMethod } from '@prisma/client'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class CreatePaymentDto {
  @ApiProperty({ example: 95000 })
  @IsNumber()
  @Min(0.01)
  amount: number

  @ApiProperty({ enum: PaymentMethod })
  @IsEnum(PaymentMethod)
  method: PaymentMethod

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string
}