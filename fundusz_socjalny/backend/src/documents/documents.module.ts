import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DocumentType } from './entities/document_type.entity.js';
import { DocumentTypesController } from './documents.controller.js';
import { DocumentTypesService } from './documents.service.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            DocumentType,
        ]),
    ],
    controllers: [DocumentTypesController],
    providers: [DocumentTypesService],
})
export class DocumentsModule {}