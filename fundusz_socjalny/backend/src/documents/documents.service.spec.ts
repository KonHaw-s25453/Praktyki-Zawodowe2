import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DocumentTypesService } from './documents.service.js';
import { CreateDocumentTypeDto } from './dto/create-document-type.dto.js';
import { UpdateDocumentTypeDto } from './dto/update-document-type.dto.js';
import { DocumentType } from './entities/document_type.entity.js';

function createDuplicateEntryError(
  message = 'Duplicate entry',
): QueryFailedError {
  const driverError = Object.assign(new Error(message), {
    code: 'ER_DUP_ENTRY',
  });
  return new QueryFailedError('INSERT INTO ...', [], driverError);
}

function makeDocumentType(overrides: Partial<DocumentType> = {}): DocumentType {
  return Object.assign(new DocumentType(), {
    documentTypeId: '1',
    documentCode: 'INCOME_DECLARATION',
    documentName: 'Oświadczenie o dochodach',
    description: 'Roczne oświadczenie o dochodach gospodarstwa domowego',
    isActive: true,
    createdAt: new Date('2026-01-05T08:00:00.000Z'),
    updatedAt: new Date('2026-01-05T08:00:00.000Z'),
    ...overrides,
  });
}

describe('DocumentTypesService (WF-029, WF-094)', () => {
  let service: DocumentTypesService;

  const mockDocumentTypeRepo = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentTypesService,
        {
          provide: getRepositoryToken(DocumentType),
          useValue: mockDocumentTypeRepo,
        },
      ],
    }).compile();

    service = module.get<DocumentTypesService>(DocumentTypesService);
  });

  it('should create a document type (WF-094)', async () => {
    const dto: CreateDocumentTypeDto = {
      documentCode: 'INCOME_DECLARATION',
      documentName: 'Oświadczenie o dochodach',
      description: 'Roczne oświadczenie o dochodach gospodarstwa domowego',
      isActive: true,
    };
    const sampleDocType = makeDocumentType();

    mockDocumentTypeRepo.create.mockReturnValue(sampleDocType);
    mockDocumentTypeRepo.save.mockResolvedValue(sampleDocType);

    const result = await service.create(dto);

    expect(mockDocumentTypeRepo.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(sampleDocType);
  });

  it('should throw ConflictException when documentCode already exists (ER_DUP_ENTRY)', async () => {
    const dto: CreateDocumentTypeDto = {
      documentCode: 'INCOME_DECLARATION',
      documentName: 'Oświadczenie o dochodach',
      description: '',
      isActive: true,
    };

    mockDocumentTypeRepo.create.mockReturnValue(makeDocumentType());
    mockDocumentTypeRepo.save.mockRejectedValueOnce(
      createDuplicateEntryError(),
    );

    await expect(service.create(dto)).rejects.toThrow(
      new ConflictException('Document type with this code already exists'),
    );

    mockDocumentTypeRepo.save.mockRejectedValueOnce(new Error('DB error'));
    await expect(service.create(dto)).rejects.toThrow('DB error');
  });

  it('should list and find a document type by ID or throw NotFoundException', async () => {
    const sampleDocType = makeDocumentType();
    mockDocumentTypeRepo.find.mockResolvedValue([sampleDocType]);
    expect(await service.findAll()).toEqual([sampleDocType]);

    mockDocumentTypeRepo.findOne.mockResolvedValueOnce(sampleDocType);
    expect(await service.findOne('1')).toEqual(sampleDocType);
    expect(mockDocumentTypeRepo.findOne).toHaveBeenCalledWith({
      where: { documentTypeId: '1' },
    });

    mockDocumentTypeRepo.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne('999')).rejects.toThrow(
      new NotFoundException('Document type with ID 999 not found'),
    );
  });

  it('should update, deactivate and remove a document type', async () => {
    const updateDto: UpdateDocumentTypeDto = {
      documentName: 'Faktura za wypoczynek',
      description: 'Wymagana do końca listopada',
      isActive: true,
    };
    const updated = makeDocumentType(updateDto);

    mockDocumentTypeRepo.findOne.mockResolvedValueOnce(makeDocumentType());
    mockDocumentTypeRepo.save.mockResolvedValueOnce(updated);
    expect(await service.update('1', updateDto)).toEqual(updated);

    const deactivated = makeDocumentType({ isActive: false });
    mockDocumentTypeRepo.findOne.mockResolvedValueOnce(makeDocumentType());
    mockDocumentTypeRepo.save.mockResolvedValueOnce(deactivated);
    const deactivatedResult = await service.deactivate('1');
    expect(deactivatedResult.isActive).toBe(false);

    const sampleDocType = makeDocumentType();
    mockDocumentTypeRepo.findOne.mockResolvedValueOnce(sampleDocType);
    mockDocumentTypeRepo.remove.mockResolvedValueOnce(sampleDocType);
    await service.remove('1');
    expect(mockDocumentTypeRepo.remove).toHaveBeenCalledWith(sampleDocType);
  });
});
