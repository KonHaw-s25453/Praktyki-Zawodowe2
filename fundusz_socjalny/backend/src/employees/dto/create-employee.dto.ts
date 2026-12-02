import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsNumberString,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEmployeeDto {
    
    @ApiPropertyOptional({
        example: '12',
        description: 'ID użytkownika',
    })
    @IsOptional()
    @IsNumberString()
    userId?: string | null;
    
    @ApiProperty({
        example: 'John',
        description: 'Imię pracownika',
        maxLength: 150,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    firstName: string;

    @ApiProperty({
        example: 'Doe',
        description: 'Nazwisko pracownika',
        maxLength: 200,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    lastName: string;

    @ApiPropertyOptional({
        example: true,
        description: 'Czy pracownik jest aktywny',
    })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}