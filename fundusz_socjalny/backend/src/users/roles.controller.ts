import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  Delete,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiNoContentResponse,
} from '@nestjs/swagger';

import { RolesService } from './roles.service.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

@ApiTags('Roles')
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}
  //metoda do tworzenia roli
  @Post()
  @ApiOperation({
    summary: 'Utwórz nową rolę',
    description: 'Dodaje nową rolę do systemu.',
  })
  @ApiBody({ type: CreateRoleDto })
  @ApiCreatedResponse({
    description: 'Rola została utworzona.',
  })
  @ApiBadRequestResponse({
    description: 'Nieprawidłowe dane wejściowe.',
  })
  @ApiConflictResponse({
    description: 'Rola o podanym kodzie już istnieje.',
  })
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.rolesService.create(createRoleDto);
  }
  //metoda do pobierania wszystkich ról
  @Get()
  @ApiOperation({
    summary: 'Pobierz wszystkie role',
    description: 'Zwraca listę wszystkich ról dostępnych w systemie.',
  })
  @ApiOkResponse({
    description: 'Lista ról została pobrana.',
  })
  findAll() {
    return this.rolesService.findAll();
  }
  //metoda do pobierania konkretnej roli
  @Get(':id')
  @ApiOperation({
    summary: 'Pobierz rolę po ID',
    description: 'Zwraca szczegółowe informacje o wskazanej roli.',
  })
  @ApiOkResponse({
    description: 'Rola została znaleziona.',
  })
  @ApiNotFoundResponse({
    description: 'Nie znaleziono roli o podanym ID.',
  })
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }
  //metoda do aktualizacji roli
  @Patch(':id')
  @ApiOperation({
    summary: 'Aktualizuj rolę',
    description: 'Aktualizuje dane wskazanej roli.',
  })
  @ApiBody({ type: UpdateRoleDto })
  @ApiOkResponse({
    description: 'Rola została zaktualizowana.',
  })
  @ApiNotFoundResponse({
    description: 'Nie znaleziono roli o podanym ID.',
  })
  @ApiConflictResponse({
    description: 'Kod roli jest już używany przez inną rolę.',
  })
  update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.rolesService.update(id, updateRoleDto);
  }
  //metoda do usuwania roli
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Usuń rolę',
    description: 'Usuwa wskazaną rolę z systemu.',
  })
  @ApiNoContentResponse({
    description: 'Rola została usunięta.',
  })
  @ApiNotFoundResponse({
    description: 'Nie znaleziono roli o podanym ID.',
  })
  @ApiConflictResponse({
    description:
      'Nie można usunąć roli, ponieważ jest przypisana do użytkowników.',
  })
  remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }
}
