import { Controller, Post, Body, Get, Param, Patch, Delete, HttpCode, HttpStatus,} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiBody,
    ApiCreatedResponse,
    ApiOkResponse,
    ApiNotFoundResponse,
    ApiNoContentResponse
} from '@nestjs/swagger';

import { DocumentTypesService } from './documents.service.js';
import { CreateDocumentTypeDto } from './dto/create-document-type.dto.js';
import { UpdateDocumentTypeDto } from './dto/update-document-type.dto.js';
import { DocumentType } from './entities/document_type.entity.js';


@ApiTags('Document Types')
@Controller('document-types')
export class DocumentTypesController {
    constructor(
        private readonly documentTypesService: DocumentTypesService,
    ) {}    

    @Post()
    @ApiOperation({ 
        summary: 'Utwórz nowy typ dokumentu',
        description: 'Dodaje nowy typ dokumentu do systemu.',
    })
    @ApiBody({ type: CreateDocumentTypeDto })
    @ApiCreatedResponse({
        description: 'Zwraca utworzony typ dokumentu',
        type: DocumentType
    })
    async create(@Body() createDocumentTypeDto: CreateDocumentTypeDto): Promise<DocumentType> {
        return this.documentTypesService.create(createDocumentTypeDto);
    }

    @Get()
    @ApiOperation({
        summary: 'Pobierz wszystkie typy dokumentów',
        description: 'Zwraca listę wszystkich typów dokumentów w systemie.',
    })
    @ApiOkResponse({
        description: 'Zwraca listę typów dokumentów',
        type: [DocumentType]
    })
    async findAll(): Promise<DocumentType[]> {
        return this.documentTypesService.findAll();
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Pobierz konkretny typ dokumentu',
        description: 'Zwraca szczegóły konkretnego typu dokumentu.',
    })
    @ApiOkResponse({
        description: 'Zwraca typ dokumentu',
        type: DocumentType
    })
    @ApiNotFoundResponse({
        description: 'Typ dokumentu nie został znaleziony'
    })
    async findOne(@Param('id') id: string): Promise<DocumentType> {
        return this.documentTypesService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({
        summary: 'Zaktualizuj typ dokumentu',
        description: 'Aktualizuje szczegóły konkretnego typu dokumentu.',
    })
    @ApiOkResponse({
        description: 'Zwraca zaktualizowany typ dokumentu',
        type: DocumentType
    })
    @ApiNotFoundResponse({
        description: 'Typ dokumentu nie został znaleziony'
    })
    async update(@Param('id') id: string, @Body() updateDocumentTypeDto: UpdateDocumentTypeDto): Promise<DocumentType> {
        return this.documentTypesService.update(id, updateDocumentTypeDto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: 'Usuń typ dokumentu',
        description: 'Usuwa konkretny typ dokumentu z systemu.',
    })
    @ApiNoContentResponse({
        description: 'Typ dokumentu został pomyślnie usunięty'
    })
    @ApiNotFoundResponse({
        description: 'Typ dokumentu nie został znaleziony'
    })
    async remove(@Param('id') id: string): Promise<void> {
        return this.documentTypesService.remove(id);
    }

    @Patch(':id/deactivate')
    @ApiOperation({
        summary: 'Dezaktywuj typ dokumentu',
        description: 'Dezaktywuje konkretny typ dokumentu w systemie.',
    })
    @ApiOkResponse({
        description: 'Typ dokumentu został pomyślnie dezaktywowany',
        type: DocumentType
    })
    @ApiNotFoundResponse({
        description: 'Typ dokumentu nie został znaleziony'
    })
    async deactivate(@Param('id') id: string): Promise<DocumentType> {
        return this.documentTypesService.deactivate(id);
    }
}