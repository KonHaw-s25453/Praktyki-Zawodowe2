import { Controller, Get, Param, Post, Put, Body,Delete } from '@nestjs/common';
import { EmployeeAssignmentsService } from './employee-assignments.service.js';
import { CreateEmployeeAssignmentDto } from './dto/create-employee-assignment.dto.js';
import { UpdateEmployeeAssignmentDto } from './dto/update-employee-assignment.dto.js';

@Controller('employee-assignments')
export class EmployeeAssignmentsController {
    constructor(
        private readonly employeeAssignmentsService: EmployeeAssignmentsService,
    ) {}
    
    @Get()
    async findAll() {
        return this.employeeAssignmentsService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.employeeAssignmentsService.findOne(id);
    }
    
    @Post('create')
    async create(@Body() createEmployeeAssignmentDto: CreateEmployeeAssignmentDto) { 
        return this.employeeAssignmentsService.create(createEmployeeAssignmentDto);
    }

    @Put('update/:id')
    async update(@Param('id') id: string, @Body() updateEmployeeAssignmentDto: UpdateEmployeeAssignmentDto) {
        return this.employeeAssignmentsService.update(id, updateEmployeeAssignmentDto);
    }

    @Delete('delete/:id')
    async delete(@Param('id') id: string) {
        return this.employeeAssignmentsService.remove(id);
    }
}