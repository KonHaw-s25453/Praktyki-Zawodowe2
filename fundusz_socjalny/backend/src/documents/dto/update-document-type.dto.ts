import {
  IsString,
  IsOptional,
  MaxLength,
  IsBoolean,
} from 'class-validator';
import {ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDocumentTypeDto {
    
    @ApiPropertyOptional({
        example: 'Faktura',
        description: 'Nazwa typu dokumentu',
        maxLength: 150,
    })
    @IsString()
    @IsOptional()
    @MaxLength(150)
    documentName?: string;   

    @ApiPropertyOptional({
        example: 'Opis typu dokumentu',
        description: 'Opcjonalny opis typu dokumentu',
        maxLength: 200,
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