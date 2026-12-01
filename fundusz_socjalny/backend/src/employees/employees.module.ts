import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Employee } from './entities/employee.entity.js';
import { EmployeeAssignment } from './entities/employee_assigments.entity.js';
import { Department } from './entities/departament.entity.js';
import { DepartmentsController } from './departments.controller.js';
import { DepartmentsService } from './departments.service.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Employee,
            EmployeeAssignment,
            Department,
        ]),
    ],
    controllers: [
        DepartmentsController
    ],
    providers: [
        DepartmentsService
    ]
})
export class EmployeesModule {}