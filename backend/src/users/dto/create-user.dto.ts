import { IsEnum, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator'
import { UserRole } from '@prisma/client'
import { ApiProperty } from '@nestjs/swagger'

export class CreateUserDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName: string

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  username: string

  @ApiProperty()
  @IsString()
  @MinLength(4)
  password: string

  @ApiProperty({ enum: UserRole })
  @IsEnum(UserRole)
  role: UserRole
}