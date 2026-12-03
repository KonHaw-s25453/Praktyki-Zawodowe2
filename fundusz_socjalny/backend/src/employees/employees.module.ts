import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Employee } from './entities/employee.entity.js';
import { EmployeeAssignment } from './entities/employee_assignments.entity.js';
import { Department } from './entities/departament.entity.js';
import { DepartmentsController } from './departments.controller.js';
import { DepartmentsService } from './departments.service.js';
import { EmployeesService } from './employees.service.js';
import { EmployeesController } from './employees.controller.js';
import { EmployeeAssignmentsService } from './employee-assignments.service.js';
import { EmployeeAssignmentsController } from './employee-assignments.controller.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Employee,
            EmployeeAssignment,
            Department,
        ]),
    ],
    controllers: [
        DepartmentsController,
        EmployeesController,
        EmployeeAssignmentsController
        
    ],
    providers: [
        DepartmentsService,
        EmployeesService,
        EmployeeAssignmentsService
    ]
})
export class EmployeesModule {}

