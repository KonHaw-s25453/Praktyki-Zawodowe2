import { IsNumberString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateApplicationDto {

    @ApiProperty({
        description: 'Identyfikator pracownika',
        example: '15',
    })
    @IsNumberString()
    @IsNotEmpty()
    employeeId: string;

    @ApiProperty({
        description: 'Identyfikator okresu świadczeniowego',
        example: '3',
    })
    @IsNumberString()
    @IsNotEmpty()
    benefitPeriodId: string;

}