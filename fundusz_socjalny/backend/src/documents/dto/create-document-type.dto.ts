import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDocumentTypeDto {

    @ApiProperty({
        example: 'INVOICE',
        description: 'Unikalny kod typu dokumentu',
        maxLength: 50,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    documentCode: string;
    
    //
    @ApiProperty({
        example: 'Faktura',
        description: 'Nazwa typu dokumentu',
        maxLength: 100,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    documentName: string;
    //
    @ApiPropertyOptional({
        example: 'Opis typu dokumentu',
        description: 'Opcjonalny opis typu dokumentu',
    })
    @IsString()
    @IsOptional()
    @MaxLength(200)
    description?: string;

    @ApiPropertyOptional({
        example: true,
        description: 'Czy typ dokumentu jest aktywny',
    })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}