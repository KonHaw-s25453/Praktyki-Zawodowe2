import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApplicationsService } from './applications.service.js';
import { CreateApplicationDto } from './dto/create-application.dto.js';
import { Application } from './entities/application.entity.js';

describe('ApplicationsService (WF-049, WF-050, WF-054, WF-083)', () => {
  let service: ApplicationsService;

  const mockApplicationRepo = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        {
          provide: getRepositoryToken(Application),
          useValue: mockApplicationRepo,
        },
      ],
    }).compile();

    service = module.get<ApplicationsService>(ApplicationsService);
  });

  const sampleApplication = {
    applicationId: '100',
    employeeId: '15',
    benefitPeriodId: '3',
    currentStatus: 'DRAFT',
    createdAt: new Date('2026-03-01T10:00:00.000Z'),
    updatedAt: new Date('2026-03-01T10:00:00.000Z'),
    submittedAt: null,
    incomeDeclarationId: null,
  } as Application;

  it('should return all applications', async () => {
    mockApplicationRepo.find.mockResolvedValue([sampleApplication]);

    const result = await service.findAll();

    expect(mockApplicationRepo.find).toHaveBeenCalledTimes(1);
    expect(result).toEqual([sampleApplication]);
  });

  it('should find an application by applicationId', async () => {
    mockApplicationRepo.findOneBy.mockResolvedValue(sampleApplication);

    const result = await service.findOne('100');

    expect(mockApplicationRepo.findOneBy).toHaveBeenCalledWith({
      applicationId: '100',
    });
    expect(result).toEqual(sampleApplication);
  });

  it('should throw NotFoundException in Polish when application does not exist', async () => {
    mockApplicationRepo.findOneBy.mockResolvedValue(null);

    await expect(service.findOne('404')).rejects.toThrow(
      new NotFoundException('Wniosek o ID 404 nie istnieje'),
    );
  });

  it('should create a new application linked to employee and benefit period (WF-049, WF-050)', async () => {
    const dto: CreateApplicationDto = {
      employeeId: '15',
      benefitPeriodId: '3',
    };

    mockApplicationRepo.create.mockReturnValue(sampleApplication);
    mockApplicationRepo.save.mockResolvedValue(sampleApplication);

    const result = await service.create(dto);

    expect(mockApplicationRepo.create).toHaveBeenCalledWith(dto);
    expect(mockApplicationRepo.save).toHaveBeenCalledWith(sampleApplication);
    expect(result.currentStatus).toBe('DRAFT');
  });
});
