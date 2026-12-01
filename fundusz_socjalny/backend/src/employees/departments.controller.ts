import { Controller, Get, Param, Post, Put, Body,Delete } from '@nestjs/common';
import { DepartmentsService } from './departments.service.js';
import { CreateDepartmentDto } from './dto/create-department.dto.js';
import { UpdateDepartmentDto } from './dto/update-department.dto.js';

@Controller('departments')
export class DepartmentsController {
    constructor(
        private readonly departmentsService: DepartmentsService,
    ) {}

    @Get()
    async findAll() {
        return this.departmentsService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.departmentsService.findOne(id);
    }

    @Get('parent/:parentDepartmentId')
    async findByParentDepartmentId(@Param('parentDepartmentId') parentDepartmentId: string) {
        return this.departmentsService.findByParentDepartmentId(parentDepartmentId);
    }

    @Post('create')
    async create(@Body() createDepartmentDto: CreateDepartmentDto) { 
        return this.departmentsService.create(createDepartmentDto);
    }

    @Put('update/:id')
    async update(@Param('id') id: string, @Body() updateDepartmentDto: UpdateDepartmentDto) {
        return this.departmentsService.update(id, updateDepartmentDto);
    }

    @Delete('delete/:id')
    async delete(@Param('id') id: string) {
        return this.departmentsService.remove(id);
    }

}