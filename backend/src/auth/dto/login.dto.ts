import { IsNotEmpty, IsString, MaxLength } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class LoginDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  username: string

  @ApiProperty({ example: 'admin' })
  @IsString()
  @IsNotEmpty()
  password: string
}