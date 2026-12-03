import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsNumberString,
  IsDateString, 
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEmployeeAssignmentDto {
    @ApiProperty({
        example: '12',
        description: 'ID pracownika',
    })
    @IsNotEmpty()
    @IsNumberString()
    employeeId: string; 

    @ApiProperty({
        example: '34',
        description: 'ID działu',
    })
    @IsNotEmpty()
    @IsNumberString()
    departmentId: string; 

    @ApiPropertyOptional({
        example: 'Manager',
        description: 'Nazwa stanowiska',
    })
    @IsString()
    @IsOptional()
    @MaxLength(150)
    positionName?: string;

    @ApiProperty({
        example: '2023-01-01',
        description: 'Data rozpoczęcia przypisania',
    })
    @IsDateString()
    @IsNotEmpty()
    startDate: string;

    @ApiPropertyOptional({
        example: '2023-12-31',
        description: 'Data zakończenia przypisania',
    })
    @IsDateString()
    @IsOptional()
    endDate?: string;

}