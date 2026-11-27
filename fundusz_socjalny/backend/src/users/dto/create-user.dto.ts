import {
    IsString,
    IsNotEmpty,
    MaxLength,
    IsEmail,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
    @ApiProperty({
        example: 'jan.kowalski',
        description: 'Nazwa użytkownika',
        maxLength: 100,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    username: string;

    @ApiProperty({
        example: 'jan.kowalski@example.com',
        description: 'Adres e-mail użytkownika',
        maxLength: 255,
    })
    @IsEmail()
    @MaxLength(255)
    email: string;
}