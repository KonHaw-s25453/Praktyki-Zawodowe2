import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDepartmentDto {
    @ApiProperty({
        example: 'IT',
        description: 'Nazwa działu',
        maxLength: 150,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    departmentName: string;

    @ApiPropertyOptional({
        example: '12',
        description: 'ID działu nadrzędnego',
    })
    @IsOptional()
    @IsNumberString()
    parentDepartmentId?: string | null;
}