import {
    IsNotEmpty,
    MaxLength,
    IsOptional,
    IsNumberString,
    IsDateString,
    IsIn,
} from 'class-validator';
import {
    ApiProperty,
    ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateBenefitPeriodDto {

    @ApiProperty({
        description: 'Identyfikator rodzaju świadczenia',
        example: 1,
    })
    @IsNotEmpty()
    @IsNumberString()
    benefitTypeId: string;
    
    @ApiProperty({
        description: 'Unikalny kod okresu świadczenia',
        example: '2024-01',
    })
    @IsNotEmpty()
    @MaxLength(50)
    periodCode: string; 

    @ApiProperty({
        description: 'Nazwa okresu świadczenia',
        example: 'Okres świadczenia styczeń 2024',
    })
    @IsNotEmpty()
    @MaxLength(150)
    periodName: string;

    @ApiProperty({
        description: 'Początek okresu świadczenia',
        example: '2024-01-01',
    })
    @IsNotEmpty()
    @IsDateString()
    startDate: string;

    @ApiProperty({
        description: 'Koniec okresu świadczenia',
        example: '2024-01-31',
    })
    @IsNotEmpty()
    @IsDateString()
    endDate: string;

    @ApiPropertyOptional({
        description: 'Data rozpoczęcia składania wniosków o świadczenie',
        example: '2024-01-01',
    })
    @IsOptional()
    @IsDateString()
    applicationOpenAt?: string|null;
    
    @ApiPropertyOptional({
        description: 'Data zakończenia składania wniosków o świadczenie',
        example: '2024-01-31',
    })
    @IsOptional()
    @IsDateString()
    applicationCloseAt?: string|null;

    @ApiPropertyOptional({
        description: 'Data świadczenia',
        example: '2024-01-15',
        nullable: true,
    })
    @IsOptional()
    @IsDateString()
    benefitDate?: string | null;

    @ApiPropertyOptional({
        description: 'Status okresu świadczenia',
        example: 'DRAFT',
        nullable: true,
    })
    @IsOptional()
    @IsIn(["DRAFT", "OPEN", "CLOSED", "ARCHIVED"])
    periodStatus?: string;

}