import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumberString,
  IsIn,
  IsDateString,
  IsInt,
  Min,
  IsJSON,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateIncomeDeclarationDto {

  @ApiProperty({
    example: '1',
    description: 'ID pracownika',
  })
  @IsNumberString()
  employeeId: string;

  @ApiProperty({
    example: 'PREVIOUS_CALENDAR_YEAR',
    description: 'Podstawa dochodu',
    enum: ['PREVIOUS_CALENDAR_YEAR', 'PREVIOUS_MONTH'],
  })
  @IsIn(['PREVIOUS_CALENDAR_YEAR', 'PREVIOUS_MONTH'])
  incomeBasis: 'PREVIOUS_CALENDAR_YEAR' | 'PREVIOUS_MONTH';

  @ApiProperty({
    example: '2023-01-01',
    description: 'Data rozpoczęcia okresu odniesienia',
  })
  @IsDateString()
  referencePeriodStart: string;

  @ApiProperty({
    example: '2023-12-31',
    description: 'Data zakończenia okresu odniesienia',
  })
  @IsDateString()
  referencePeriodEnd: string;

  @ApiProperty({
    example: '2024-01-01',
    description: 'Data rozpoczęcia ważności deklaracji',
  })
  @IsDateString()
  validFrom: string;

  @ApiPropertyOptional({
    example: '2024-12-31',
    description: 'Data zakończenia ważności deklaracji',
  })
  @IsOptional()
  @IsDateString()
  validTo?: string | null;

  @ApiProperty({
    example: 3,
    description: 'Liczba osób w gospodarstwie domowym',
  })
  @IsInt()
  @Min(1)
  householdSize: number;

  @ApiProperty({
    example: '{"income": 5000, "otherIncome": 1000}',
    description: 'Dane dotyczące zadeklarowanego dochodu w formacie JSON',
  })
  @IsJSON()
  declaredIncomeData: string;
}