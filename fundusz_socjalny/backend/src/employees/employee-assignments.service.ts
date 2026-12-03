import {
    Injectable,
    NotFoundException,
     ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { EmployeeAssignment } from './entities/employee_assignments.entity.js';
import { CreateEmployeeAssignmentDto } from './dto/create-employee-assignment.dto.js';
import { UpdateEmployeeAssignmentDto } from './dto/update-employee-assignment.dto.js';

@Injectable()
export class EmployeeAssignmentsService {
    constructor(
        @InjectRepository(EmployeeAssignment)
        private readonly employeeAssignmentRepository: Repository<EmployeeAssignment>,
    ) {}

    async findAll(): Promise<EmployeeAssignment[]> {
        return this.employeeAssignmentRepository.find();
    }
    
async findOne(id: string): Promise<EmployeeAssignment> {
        const employeeAssignment = await this.employeeAssignmentRepository.findOne({
            where: { assignmentId: id },
        });
        if (!employeeAssignment) {
            throw new NotFoundException('Przypisanie pracownika nie znalezione');
        }
        return employeeAssignment;
    }

    async create(createEmployeeAssignmentDto: CreateEmployeeAssignmentDto): Promise<EmployeeAssignment> {
        try {
            const newEmployeeAssignment = this.employeeAssignmentRepository.create(createEmployeeAssignmentDto);
            return await this.employeeAssignmentRepository.save(newEmployeeAssignment);
        }
        catch (error: unknown) {
            if (
                typeof error === 'object' &&
                error !== null &&
                'code' in error &&
                error.code === 'ER_NO_REFERENCED_ROW_2'
            ) {
                throw new ConflictException(
                    'Nie można utworzyć przypisania pracownika: wskazany pracownik lub dział nie istnieje.',
                );
            }
            throw error;
        }
        }

    async update(
    id: string,
    updateEmployeeAssignmentDto: UpdateEmployeeAssignmentDto,
): Promise<EmployeeAssignment> {
    const employeeAssignment = await this.findOne(id);
    Object.assign(employeeAssignment, updateEmployeeAssignmentDto);

    try {
        return await this.employeeAssignmentRepository.save(employeeAssignment);
    } catch (error: unknown) {
        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 'ER_NO_REFERENCED_ROW_2'
        ) {
            throw new ConflictException(
                'Nie można zaktualizować przypisania: wskazany pracownik lub dział nie istnieje.',
            );
        }

        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 'ER_CHECK_CONSTRAINT_VIOLATED'
        ) {
            throw new ConflictException(
                'Data zakończenia przypisania nie może być wcześniejsza niż data rozpoczęcia.',
            );
        }

        throw error;
    }
}
    
        
    async remove(id: string): Promise<void> {
        const employeeAssignment = await this.findOne(id);
        await this.employeeAssignmentRepository.remove(employeeAssignment); 
    }

}

