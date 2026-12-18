import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { CreateDocumentTypeDto } from './dto/create-document-type.dto.js';
import { DocumentType } from './entities/document_type.entity.js';
import { UpdateDocumentTypeDto } from './dto/update-document-type.dto.js';

@Injectable()
export class DocumentTypesService {
  constructor(
    @InjectRepository(DocumentType)
    private readonly documentTypeRepository: Repository<DocumentType>,
  ) {}

  async create(
    createDocumentTypeDto: CreateDocumentTypeDto,
  ): Promise<DocumentType> {
    try {
      const documentType = this.documentTypeRepository.create(
        createDocumentTypeDto,
      );
      return await this.documentTypeRepository.save(documentType);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as any).code === 'ER_DUP_ENTRY'
      ) {
        throw new ConflictException(
          'Document type with this code already exists',
        );
      }
      throw error;
    }
  }

  async findAll(): Promise<DocumentType[]> {
    return await this.documentTypeRepository.find();
  }

  async findOne(id: string): Promise<DocumentType> {
    const documentType = await this.documentTypeRepository.findOne({
      where: { documentTypeId: id },
    });
    if (!documentType) {
      throw new NotFoundException(`Document type with ID ${id} not found`);
    }
    return documentType;
  }

  async update(
    id: string,
    updateDocumentTypeDto: UpdateDocumentTypeDto,
  ): Promise<DocumentType> {
    const documentType = await this.findOne(id);
    Object.assign(documentType, updateDocumentTypeDto);
    return await this.documentTypeRepository.save(documentType);
  }

  async remove(id: string): Promise<void> {
    const documentType = await this.findOne(id);
    await this.documentTypeRepository.remove(documentType);
  }

  async deactivate(id: string): Promise<DocumentType> {
    const documentType = await this.findOne(id);
    documentType.isActive = false;
    return await this.documentTypeRepository.save(documentType);
  }
}
