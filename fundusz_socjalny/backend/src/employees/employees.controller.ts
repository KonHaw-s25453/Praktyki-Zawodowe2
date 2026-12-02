import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
} from '@nestjs/swagger';

import { EmployeesService } from './employees.service.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';

@ApiTags('Employees')
@Controller('employees')
export class EmployeesController {
    constructor(
        private readonly employeesService: EmployeesService,
    ) {}

    @Get()
    @ApiOperation({ summary: 'Pobierz wszystkich pracowników' })
    @ApiResponse({ status: 200, description: 'Lista pracowników' })
    findAll() {
        return this.employeesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Pobierz pracownika po ID' })
    @ApiResponse({ status: 200, description: 'Znaleziono pracownika' })
    @ApiResponse({ status: 404, description: 'Nie znaleziono pracownika' })
    findOne(@Param('id') id: string) {
        return this.employeesService.findOne(id);
    }

    @Post()
    @ApiOperation({ summary: 'Utwórz pracownika' })
    @ApiResponse({ status: 201, description: 'Utworzono pracownika' })
    create(@Body() createEmployeeDto: CreateEmployeeDto) {
        return this.employeesService.create(createEmployeeDto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Zaktualizuj pracownika' })
    @ApiResponse({ status: 200, description: 'Zaktualizowano pracownika' })
    @ApiResponse({ status: 404, description: 'Nie znaleziono pracownika' })
    update(
        @Param('id') id: string,
        @Body() updateEmployeeDto: UpdateEmployeeDto,
    ) {
        return this.employeesService.update(id, updateEmployeeDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Usuń pracownika' })
    @ApiResponse({ status: 200, description: 'Usunięto pracownika' })
    @ApiResponse({ status: 404, description: 'Nie znaleziono pracownika' })
    remove(@Param('id') id: string) {
        return this.employeesService.remove(id);
    }
}