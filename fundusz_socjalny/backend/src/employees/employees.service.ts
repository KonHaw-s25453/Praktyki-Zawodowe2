import {
    Injectable,
    NotFoundException,
     ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';
import { error } from 'console';

@Injectable()
export class EmployeesService {
    constructor(
        @InjectRepository(Employee)
        private readonly employeeRepository: Repository<Employee>,
    ) {}

    async findAll(): Promise<Employee[]> {
        return this.employeeRepository.find();
    }

    async findOne(id: string): Promise<Employee> {
        const employee = await this.employeeRepository.findOne({
            where: { employeeId: id },
        });
        if (!employee) {
            throw new NotFoundException(`Employee with ID ${id} not found`);
        }
        return employee;
    }

 async create(createEmployeeDto: CreateEmployeeDto): Promise<Employee> {
    try {
        const newEmployee = this.employeeRepository.create(createEmployeeDto);
        return await this.employeeRepository.save(newEmployee);
    } catch (error: unknown) {
    if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ER_NO_REFERENCED_ROW_2'
    ) {
        throw new ConflictException(
            'Nie można utworzyć pracownika: wskazany użytkownik nie istnieje.',
        );
    }

    throw error;
}

}

async update(id: string, updateEmployeeDto: UpdateEmployeeDto): Promise<Employee> {
    const existingEmployee = await this.findOne(id);
    const updatedEmployee = Object.assign(existingEmployee, updateEmployeeDto);

    try {
        return await this.employeeRepository.save(updatedEmployee);
    } catch (error: unknown) {
        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 'ER_NO_REFERENCED_ROW_2'
        ) {
            throw new ConflictException(
                'Nie można przypisać pracownikowi użytkownika, który nie istnieje.',
            );
        }

        throw error;
    }
}

    async remove(id: string): Promise<void> {
        const employee = await this.findOne(id);
        await this.employeeRepository.remove(employee);
    }

}