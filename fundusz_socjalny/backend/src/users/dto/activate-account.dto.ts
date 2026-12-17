import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ActivateAccountDto {
    @ApiProperty({
        description: 'Jednorazowy token otrzymany w zaproszeniu.',
    })
    @IsString()
    token: string;

    @ApiProperty({
        description: 'Hasło ustawiane podczas aktywacji konta.',
        minLength: 12,
        maxLength: 128,
    })
    @IsString()
    @MinLength(12)
    @MaxLength(128)
    password: string;
}