import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Application } from './entities/application.entity.js';
import { CreateApplicationDto } from './dto/create-application.dto.js';

@Injectable()
export class ApplicationsService {
    constructor(
        @InjectRepository(Application)
        private readonly applicationRepository: Repository<Application>,
    ) {}

    findAll(): Promise<Application[]> {
        return this.applicationRepository.find();
    }

   async findOne(id: string): Promise<Application> {
    const application = await this.applicationRepository.findOneBy({
        applicationId: id,
    });

    if (!application) {
        throw new NotFoundException(`Wniosek o ID ${id} nie istnieje`);
    }

    return application;
    }

    create(createApplicationDto: CreateApplicationDto): Promise<Application> {
    const application = this.applicationRepository.create(createApplicationDto);
        return this.applicationRepository.save(application);
    }
    }