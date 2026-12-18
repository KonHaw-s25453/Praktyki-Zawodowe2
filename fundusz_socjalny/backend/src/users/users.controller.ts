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
  ApiResponse,
} from '@nestjs/swagger';

import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ActivateAccountDto } from './dto/activate-account.dto.js';
@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
  //metoda do tworzenia użytkownika

  @Post()
  @ApiOperation({
    summary: 'Utwórz nowego użytkownika',
    description: 'Dodaje nowe konto użytkownika do systemu.',
  })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({
    description: 'Użytkownik został utworzony.',
  })
  @ApiBadRequestResponse({
    description: 'Nieprawidłowe dane wejściowe.',
  })
  @ApiConflictResponse({
    description: 'Nazwa użytkownika lub adres e-mail jest już zajęty.',
  })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }
  //metoda do pobierania wszystkich użytkowników
  @Get()
  @ApiOperation({
    summary: 'Pobierz wszystkich użytkowników',
    description: 'Zwraca listę wszystkich użytkowników systemu.',
  })
  @ApiOkResponse({
    description: 'Lista użytkowników została pobrana.',
  })
  findAll() {
    return this.usersService.findAll();
  }
  //metoda do pobierania konkretnego użytkownika
  @Get(':id')
  @ApiOperation({
    summary: 'Pobierz konkretnego użytkownika',
    description: 'Zwraca informacje o danym użytkowniku systemu.',
  })
  @ApiOkResponse({
    description: 'Informacje o użytkowniku zostały pobrane.',
  })
  @ApiNotFoundResponse({
    description: 'Użytkownik o podanym ID nie został znaleziony.',
  })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }
  //metoda do aktualizacji użytkownika
  @Patch(':id')
  @ApiBody({ type: UpdateUserDto })
  @ApiOperation({
    summary: 'Zaktualizuj informacje o użytkowniku',
    description: 'Umożliwia aktualizację informacji o istniejącym użytkowniku.',
  })
  @ApiOkResponse({
    description: 'Informacje o użytkowniku zostały zaktualizowane.',
  })
  @ApiNotFoundResponse({
    description: 'Użytkownik o podanym ID nie został znaleziony.',
  })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }
  //metoda do usuwania użytkownika
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Usuń użytkownika',
    description: 'Usuwa konto użytkownika z systemu.',
  })
  @ApiNoContentResponse({
    description: 'Użytkownik został usunięty.',
  })
  @ApiNotFoundResponse({
    description: 'Użytkownik o podanym ID nie został znaleziony.',
  })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @HttpCode(HttpStatus.OK)
  @Post('activate')
  @ApiOperation({ summary: 'Aktywuj konto użytkownika' })
  @ApiResponse({ status: 200, description: 'Konto zostało aktywowane.' })
  @ApiResponse({ status: 404, description: 'Nie znaleziono zaproszenia.' })
  @ApiResponse({
    status: 409,
    description:
      'Zaproszenie jest nieważne lub konto nie może zostać aktywowane.',
  })
  async activateAccount(@Body() activateAccountDto: ActivateAccountDto) {
    return this.usersService.activateAccount(
      activateAccountDto.token,
      activateAccountDto.password,
    );
  }
}
