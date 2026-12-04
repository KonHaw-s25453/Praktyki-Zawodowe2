import { Injectable, NotFoundException, ConflictException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { CreateBenefitTypeDto } from './dto/create-benefit-type.dto.js';
import { UpdateBenefitTypeDto } from './dto/update-benefit-type.dto.js';
import { BenefitType } from './entities/benefit-type.entity.js';
import { CreateBenefitPeriodDto } from './dto/create-benefit-period.dto.js';
import { UpdateBenefitPeriodDto } from './dto/update-benefit-period.dto.js';
import { BenefitPeriod } from './entities/benefit_period.entity.js';

@Injectable()
export class BenefitsService {

    constructor(
        @InjectRepository(BenefitType)
        private readonly benefitTypeRepository: Repository<BenefitType>,

        @InjectRepository(BenefitPeriod)
        private readonly benefitPeriodRepository: Repository<BenefitPeriod>,
    ) {}

    async findAll(): Promise<BenefitType[]> {
    return this.benefitTypeRepository.find();
}

async findOne(id: string): Promise<BenefitType> {
    const benefitType = await this.benefitTypeRepository.findOneBy({
        benefitTypeId: id,
    });

    if (!benefitType) {
        throw new NotFoundException(
            `Benefit type with ID ${id} not found`,
        );
    }

    return benefitType;
}

async create(createBenefitTypeDto: CreateBenefitTypeDto): Promise<BenefitType> {
    try {
        const benefitType = this.benefitTypeRepository.create(createBenefitTypeDto);

        return await this.benefitTypeRepository.save(benefitType);
    } catch (error) {
        if (
            error instanceof QueryFailedError &&
            (error.driverError as { code?: string }).code === 'ER_DUP_ENTRY'
        ) {
            throw new ConflictException(
                'A benefit type with this code already exists.',
            );
        }

        throw error;
    }
}

async update(
    id: string,
    updateBenefitTypeDto: UpdateBenefitTypeDto,
): Promise<BenefitType> {
    const benefitType = await this.findOne(id);

    Object.assign(benefitType, updateBenefitTypeDto);

    try {
        return await this.benefitTypeRepository.save(benefitType);
    } catch (error) {
        if (
            error instanceof QueryFailedError &&
            (error.driverError as { code?: string }).code === 'ER_DUP_ENTRY'
        ) {
            throw new ConflictException(
                'A benefit type with this code already exists.',
            );
        }

        throw error;
    }
}

async deactivate(id: string): Promise<BenefitType> {
    const benefitType = await this.findOne(id);

    benefitType.isActive = false;

    return this.benefitTypeRepository.save(benefitType);
}

async findAllPeriods(): Promise<BenefitPeriod[]> {
    return this.benefitPeriodRepository.find({
        relations: {
            benefitType: true,
        },
    });
}

async findOnePeriod(id: string): Promise<BenefitPeriod> {
    const benefitPeriod = await this.benefitPeriodRepository.findOne({
        where: {
            benefitPeriodId: id,
        },
        relations: {
            benefitType: true,
        },
    });

    if (!benefitPeriod) {
        throw new NotFoundException(
            `Benefit period with ID ${id} not found`,
        );
    }

    return benefitPeriod;
}

async createPeriod(
    createBenefitPeriodDto: CreateBenefitPeriodDto,
): Promise<BenefitPeriod> {
    try {
        const benefitPeriod = this.benefitPeriodRepository.create(
            createBenefitPeriodDto,
        );

        return await this.benefitPeriodRepository.save(benefitPeriod);
    } catch (error) {
        if (
            error instanceof QueryFailedError &&
            (error.driverError as { code?: string }).code === 'ER_DUP_ENTRY'
        ) {
            throw new ConflictException(
                'A benefit period with this code already exists for this benefit type.',
            );
        }

        throw error;
    }
}

async updatePeriod(
    id: string,
    updateBenefitPeriodDto: UpdateBenefitPeriodDto,
): Promise<BenefitPeriod> {
    const benefitPeriod = await this.findOnePeriod(id);

    Object.assign(benefitPeriod, updateBenefitPeriodDto);

    try {
        return await this.benefitPeriodRepository.save(benefitPeriod);
    } catch (error) {
        if (
            error instanceof QueryFailedError &&
            (error.driverError as { code?: string }).code === 'ER_DUP_ENTRY'
        ) {
            throw new ConflictException(
                'A benefit period with this code already exists for this benefit type.',
            );
        }

        throw error;
    }
}

async closePeriod(id: string): Promise<BenefitPeriod> {
    const benefitPeriod = await this.findOnePeriod(id);
    benefitPeriod.periodStatus = "CLOSED";
    return this.benefitPeriodRepository.save(benefitPeriod);
}

async archivePeriod(id: string): Promise<BenefitPeriod> {
    const benefitPeriod = await this.findOnePeriod(id);
    benefitPeriod.periodStatus = "ARCHIVED";
    return this.benefitPeriodRepository.save(benefitPeriod);
}
}

