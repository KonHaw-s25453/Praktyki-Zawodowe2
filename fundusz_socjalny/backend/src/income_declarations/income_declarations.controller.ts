import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

import { IncomeDeclarationsService } from './income_declarations.service.js';
import { CreateIncomeDeclarationDto } from './dto/create-income-declaration.dto.js';
import { UpdateIncomeDeclarationDto } from './dto/update-income-declaration.dto.js';

@ApiTags('income-declarations')
@Controller('income-declarations')
export class IncomeDeclarationsController {
  constructor(
    private readonly incomeDeclarationsService: IncomeDeclarationsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Utwórz deklarację dochodową' })
  create(@Body() createDto: CreateIncomeDeclarationDto) {
    return this.incomeDeclarationsService.create(createDto);
  }
  //-----------------------------------------------

  @Get()
  @ApiOperation({ summary: 'Pobierz wszystkie deklaracje dochodowe' })
  findAll() {
    return this.incomeDeclarationsService.findAll();
  }
  //-----------------------------------------------
  @Get(':id')
  @ApiOperation({ summary: 'Pobierz deklarację dochodową po ID' })
  findOne(@Param('id') id: string) {
    return this.incomeDeclarationsService.findOne(id);
  }
  //---------------------------------------------
  @Patch(':id')
  @ApiOperation({ summary: 'Zaktualizuj deklarację dochodową po ID' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateIncomeDeclarationDto,
  ) {
    return this.incomeDeclarationsService.update(id, updateDto);
  }

  //---------------------------------------------
  @Delete(':id')
  @ApiOperation({ summary: 'Usuń deklarację dochodową po ID' })
  remove(@Param('id') id: string) {
    return this.incomeDeclarationsService.remove(id);
  }
  //---------------------------------------------
  @ApiOperation({
    summary: 'Pobierz deklaracje dochodowe pracownika po ID pracownika',
  })
  @Get('employee/:employeeId')
  findByEmployeeId(@Param('employeeId') employeeId: string) {
    return this.incomeDeclarationsService.findByEmployeeId(employeeId);
  }
}
