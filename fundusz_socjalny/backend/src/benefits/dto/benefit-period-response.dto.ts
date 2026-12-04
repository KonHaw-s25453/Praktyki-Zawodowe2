import { ApiProperty } from '@nestjs/swagger';

export class BenefitPeriodResponseDto {

    @ApiProperty({ example: '3' })
    benefitPeriodId: string;

    @ApiProperty({ example: '5' })
    benefitTypeId: string;

    @ApiProperty({ example: '2024-01' })
    periodCode: string;

    @ApiProperty({ example: 'Okres świadczenia styczeń 2024' })
    periodName: string;

    @ApiProperty({ example: '2024-01-01' })
    startDate: string;

    @ApiProperty({ example: '2024-01-31' })
    endDate: string;

    @ApiProperty({
        example: '2024-01-15',
        nullable: true,
    })
    benefitDate: string | null;

    @ApiProperty({
        example: '2024-01-01T08:00:00.000Z',
        nullable: true,
    })
    applicationOpenAt: Date | null;

    @ApiProperty({
        example: '2024-01-31T23:59:59.000Z',
        nullable: true,
    })
    applicationCloseAt: Date | null;

    @ApiProperty({ example: 'OPEN' })
    periodStatus: string;

    @ApiProperty({ example: '2026-11-26T18:45:16.000Z' })
    createdAt: Date;

    @ApiProperty({ example: '2026-11-26T18:51:49.000Z' })
    updatedAt: Date;
}