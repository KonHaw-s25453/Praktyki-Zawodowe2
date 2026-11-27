import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRoleDto {
    @ApiProperty({
        example: 'ADMIN',
        description: 'Unikalny kod roli',
        maxLength: 50,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    roleCode: string;

    @ApiProperty({
        example: 'Administrator',
        description: 'Nazwa roli',
        maxLength: 100,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    roleName: string;

    @ApiPropertyOptional({
        example: 'Pełny dostęp do zarządzania systemem',
        description: 'Opis roli',
    })
    @IsOptional()
    @IsString()
    description?: string;
}