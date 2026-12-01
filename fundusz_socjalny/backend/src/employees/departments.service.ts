import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Department } from './entities/departament.entity.js';
import { CreateDepartmentDto } from './dto/create-department.dto.js';
import { UpdateDepartmentDto } from './dto/update-department.dto.js';

@Injectable()
export class DepartmentsService {
    constructor(
        @InjectRepository(Department)
        private readonly departmentRepository: Repository<Department>,
    ) {}

    async findAll(): Promise<Department[]> {
        return this.departmentRepository.find();
    }   

    async findOne(id: string): Promise<Department> {
        const department = await this.departmentRepository.findOne({
            where: { departmentId: id },
        });
        if (!department) {
            throw new NotFoundException(`Department with ID ${id} not found`);
        }
        return department;
    }

   async create(createDepartmentDto: CreateDepartmentDto): Promise<Department> {
    const department = this.departmentRepository.create(createDepartmentDto);
    return this.departmentRepository.save(department);
    }

    async update(id: string, updateDepartmentDto: UpdateDepartmentDto): Promise<Department> {
    const existingDepartment = await this.findOne(id);
    const updatedDepartment = Object.assign(existingDepartment, updateDepartmentDto);
    return this.departmentRepository.save(updatedDepartment);
    }
    
    async remove(id: string): Promise<void> {
        const department = await this.findOne(id);
        await this.departmentRepository.remove(department);
    }

    async findByParentDepartmentId(parentDepartmentId: string): Promise<Department[]> {
        return this.departmentRepository.find({
            where: { parentDepartmentId },
        });
    }
}