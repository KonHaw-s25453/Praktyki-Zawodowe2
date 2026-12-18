import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BenefitsService } from './benefits.service.js';
import { CreateBenefitPeriodDto } from './dto/create-benefit-period.dto.js';
import { CreateBenefitTypeDto } from './dto/create-benefit-type.dto.js';
import { UpdateBenefitPeriodDto } from './dto/update-benefit-period.dto.js';
import { UpdateBenefitTypeDto } from './dto/update-benefit-type.dto.js';
import { BenefitType } from './entities/benefit-type.entity.js';
import { BenefitPeriod } from './entities/benefit_period.entity.js';

function createDuplicateEntryError(
  message = 'Duplicate entry',
): QueryFailedError {
  const driverError = Object.assign(new Error(message), {
    code: 'ER_DUP_ENTRY',
  });
  return new QueryFailedError('INSERT INTO ...', [], driverError);
}

function makeBenefitType(overrides: Partial<BenefitType> = {}): BenefitType {
  return Object.assign(new BenefitType(), {
    benefitTypeId: '1',
    benefitCode: 'WCZASY_POD_GRUSZA',
    benefitName: 'Dofinansowanie do wypoczynku pracownika',
    description: 'Wczasy pod gruszą (min. 14 kolejnych dni urlopu)',
    isActive: true,
    createdAt: new Date('2026-01-05T08:00:00.000Z'),
    updatedAt: new Date('2026-01-05T08:00:00.000Z'),
    ...overrides,
  });
}

function makeBenefitPeriod(
  overrides: Partial<BenefitPeriod> = {},
): BenefitPeriod {
  return Object.assign(new BenefitPeriod(), {
    benefitPeriodId: '3',
    benefitTypeId: '1',
    benefitType: makeBenefitType(),
    periodCode: '2026-LATO',
    periodName: 'Wczasy pod gruszą 2026',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    benefitDate: null,
    applicationOpenAt: new Date('2026-02-01T08:00:00.000Z'),
    applicationCloseAt: new Date('2026-11-30T23:59:59.000Z'),
    periodStatus: 'OPEN',
    createdAt: new Date('2026-01-05T08:00:00.000Z'),
    updatedAt: new Date('2026-01-05T08:00:00.000Z'),
    ...overrides,
  });
}

describe('BenefitsService (WF-014..WF-018, WF-025, WF-093, WF-096)', () => {
  let service: BenefitsService;

  const mockBenefitTypeRepo = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };

  const mockBenefitPeriodRepo = {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BenefitsService,
        {
          provide: getRepositoryToken(BenefitType),
          useValue: mockBenefitTypeRepo,
        },
        {
          provide: getRepositoryToken(BenefitPeriod),
          useValue: mockBenefitPeriodRepo,
        },
      ],
    }).compile();

    service = module.get<BenefitsService>(BenefitsService);
  });

  describe('Benefit Types', () => {
    it('should list all benefit types and fetch one by ID (WF-014)', async () => {
      const sampleType = makeBenefitType();
      mockBenefitTypeRepo.find.mockResolvedValue([sampleType]);
      expect(await service.findAll()).toEqual([sampleType]);

      mockBenefitTypeRepo.findOneBy.mockResolvedValueOnce(sampleType);
      expect(await service.findOne('1')).toEqual(sampleType);
      expect(mockBenefitTypeRepo.findOneBy).toHaveBeenCalledWith({
        benefitTypeId: '1',
      });

      mockBenefitTypeRepo.findOneBy.mockResolvedValueOnce(null);
      await expect(service.findOne('999')).rejects.toThrow(
        new NotFoundException('Benefit type with ID 999 not found'),
      );
    });

    it('should create a benefit type and reject duplicate codes (WF-093)', async () => {
      const dto: CreateBenefitTypeDto = {
        benefitCode: 'WCZASY_POD_GRUSZA',
        benefitName: 'Dofinansowanie do wypoczynku pracownika',
        description: 'Wczasy pod gruszą',
        isActive: true,
      };
      const sampleType = makeBenefitType();

      mockBenefitTypeRepo.create.mockReturnValue(sampleType);
      mockBenefitTypeRepo.save.mockResolvedValueOnce(sampleType);
      expect(await service.create(dto)).toEqual(sampleType);

      mockBenefitTypeRepo.save.mockRejectedValueOnce(
        createDuplicateEntryError(),
      );
      await expect(service.create(dto)).rejects.toThrow(ConflictException);

      mockBenefitTypeRepo.save.mockRejectedValueOnce(new Error('DB failure'));
      await expect(service.create(dto)).rejects.toThrow('DB failure');
    });

    it('should update a benefit type and handle duplicate code conflict', async () => {
      const updateDto: UpdateBenefitTypeDto = {
        benefitName: 'Wczasy pod gruszą',
      };
      const updated = makeBenefitType({ benefitName: 'Wczasy pod gruszą' });

      mockBenefitTypeRepo.findOneBy.mockResolvedValueOnce(makeBenefitType());
      mockBenefitTypeRepo.save.mockResolvedValueOnce(updated);
      expect(await service.update('1', updateDto)).toEqual(updated);

      mockBenefitTypeRepo.findOneBy.mockResolvedValueOnce(makeBenefitType());
      mockBenefitTypeRepo.save.mockRejectedValueOnce(
        createDuplicateEntryError(),
      );
      await expect(
        service.update('1', { benefitCode: 'EXISTING' }),
      ).rejects.toThrow(ConflictException);
    });

    it('should deactivate an active benefit type (WF-015)', async () => {
      const deactivated = makeBenefitType({ isActive: false });
      mockBenefitTypeRepo.findOneBy.mockResolvedValueOnce(makeBenefitType());
      mockBenefitTypeRepo.save.mockResolvedValueOnce(deactivated);

      const result = await service.deactivate('1');

      expect(mockBenefitTypeRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          benefitTypeId: '1',
          isActive: false,
        }),
      );
      expect(result.isActive).toBe(false);
    });
  });

  describe('Benefit Periods', () => {
    it('should load benefit periods with benefitType relation (WF-016)', async () => {
      const samplePeriod = makeBenefitPeriod();
      mockBenefitPeriodRepo.find.mockResolvedValue([samplePeriod]);

      const periods = await service.findAllPeriods();

      expect(mockBenefitPeriodRepo.find).toHaveBeenCalledWith({
        relations: { benefitType: true },
      });
      expect(periods).toEqual([samplePeriod]);

      mockBenefitPeriodRepo.findOne.mockResolvedValueOnce(samplePeriod);
      const found = await service.findOnePeriod('3');
      expect(mockBenefitPeriodRepo.findOne).toHaveBeenCalledWith({
        where: { benefitPeriodId: '3' },
        relations: { benefitType: true },
      });
      expect(found).toEqual(samplePeriod);

      mockBenefitPeriodRepo.findOne.mockResolvedValueOnce(null);
      await expect(service.findOnePeriod('404')).rejects.toThrow(
        new NotFoundException('Benefit period with ID 404 not found'),
      );
    });

    it('should create a benefit period with application window and reject duplicates (WF-018, WF-025)', async () => {
      const dto: CreateBenefitPeriodDto = {
        benefitTypeId: '1',
        periodCode: '2026-LATO',
        periodName: 'Wczasy pod gruszą 2026',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        applicationOpenAt: '2026-02-01',
        applicationCloseAt: '2026-11-30',
        periodStatus: 'OPEN',
      };
      const samplePeriod = makeBenefitPeriod();

      mockBenefitPeriodRepo.create.mockReturnValue(samplePeriod);
      mockBenefitPeriodRepo.save.mockResolvedValueOnce(samplePeriod);
      expect(await service.createPeriod(dto)).toEqual(samplePeriod);

      mockBenefitPeriodRepo.save.mockRejectedValueOnce(
        createDuplicateEntryError(),
      );
      await expect(service.createPeriod(dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should update a benefit period and handle duplicate periodCode per benefitType', async () => {
      const updateDto: UpdateBenefitPeriodDto = {
        periodName: 'Wczasy pod gruszą - edycja 2026',
      };
      const updated = makeBenefitPeriod({
        periodName: 'Wczasy pod gruszą - edycja 2026',
      });

      mockBenefitPeriodRepo.findOne.mockResolvedValueOnce(makeBenefitPeriod());
      mockBenefitPeriodRepo.save.mockResolvedValueOnce(updated);
      expect(await service.updatePeriod('3', updateDto)).toEqual(updated);

      mockBenefitPeriodRepo.findOne.mockResolvedValueOnce(makeBenefitPeriod());
      mockBenefitPeriodRepo.save.mockRejectedValueOnce(
        createDuplicateEntryError(),
      );
      await expect(
        service.updatePeriod('3', { periodCode: 'DUP' }),
      ).rejects.toThrow(ConflictException);
    });

    it('should close and archive a benefit period (WF-016, WF-096)', async () => {
      mockBenefitPeriodRepo.findOne.mockResolvedValueOnce(makeBenefitPeriod());
      mockBenefitPeriodRepo.save.mockResolvedValueOnce(
        makeBenefitPeriod({ periodStatus: 'CLOSED' }),
      );
      const closed = await service.closePeriod('3');
      expect(closed.periodStatus).toBe('CLOSED');

      mockBenefitPeriodRepo.findOne.mockResolvedValueOnce(makeBenefitPeriod());
      mockBenefitPeriodRepo.save.mockResolvedValueOnce(
        makeBenefitPeriod({ periodStatus: 'ARCHIVED' }),
      );
      const archived = await service.archivePeriod('3');
      expect(archived.periodStatus).toBe('ARCHIVED');
    });
  });
});
