import { Controller, Get, Param, Post, Body, Patch } from '@nestjs/common';

import { BenefitsService } from './benefits.service.js';

import { CreateBenefitTypeDto } from './dto/create-benefit-type.dto.js';
import { UpdateBenefitTypeDto } from './dto/update-benefit-type.dto.js';
import { BenefitTypeResponseDto } from './dto/benefit-type-response.dto.js';

import { CreateBenefitPeriodDto } from './dto/create-benefit-period.dto.js';
import { UpdateBenefitPeriodDto } from './dto/update-benefit-period.dto.js';
import { BenefitPeriodResponseDto } from './dto/benefit-period-response.dto.js';

import {
    ApiTags,
    ApiOperation,
    ApiOkResponse,
    ApiCreatedResponse,
    ApiParam,
    ApiBody,
    ApiNotFoundResponse,
    ApiConflictResponse,
} from '@nestjs/swagger';


// ============================================================
// GŁÓWNY BLOK KONTROLERA
// ============================================================

@ApiTags('benefits')
@Controller('benefits')
export class BenefitsController {

    constructor(
        private readonly benefitsService: BenefitsService,
    ) {}

    // ========================================================

    @ApiOperation({ summary: 'Pobierz wszystkie rodzaje świadczeń' })
    @ApiOkResponse({
        description: 'Lista rodzajów świadczeń',
        type: BenefitTypeResponseDto,
        isArray: true,
    })
    @Get()
    findAll() {
        return this.benefitsService.findAll();
    }

    // ========================================================

    @ApiOperation({ summary: 'Pobierz wszystkie okresy świadczeń' })
    @ApiOkResponse({
        description: 'Lista okresów świadczeń',
        type: BenefitPeriodResponseDto,
        isArray: true,
    })
    @Get('periods')
    findAllPeriods() {
        return this.benefitsService.findAllPeriods();
    }

    // ========================================================

    @ApiOperation({ summary: 'Pobierz okres świadczenia po ID' })
    @ApiParam({
        name: 'id',
        description: 'ID okresu świadczenia',
        example: '1',
    })
    @ApiOkResponse({
        description: 'Szczegóły okresu świadczenia',
        type: BenefitPeriodResponseDto,
    })
    @ApiNotFoundResponse({
        description: 'Nie znaleziono okresu świadczenia o podanym ID',
    })
    @Get('periods/:id')
    findOnePeriod(@Param('id') id: string) {
        return this.benefitsService.findOnePeriod(id);
    }

    // ========================================================

    @ApiOperation({ summary: 'Pobierz rodzaj świadczenia po ID' })
    @ApiParam({
        name: 'id',
        description: 'ID rodzaju świadczenia',
        example: '1',
    })
    @ApiOkResponse({
        description: 'Szczegóły rodzaju świadczenia',
        type: BenefitTypeResponseDto,
    })
    @ApiNotFoundResponse({
        description: 'Nie znaleziono rodzaju świadczenia o podanym ID',
    })
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.benefitsService.findOne(id);
    }

    // ========================================================

    @ApiOperation({ summary: 'Utwórz nowy rodzaj świadczenia' })
    @ApiBody({
        type: CreateBenefitTypeDto,
        description: 'Dane nowego rodzaju świadczenia',
    })
    @ApiCreatedResponse({
        description: 'Utworzono nowy rodzaj świadczenia',
        type: BenefitTypeResponseDto,
    })
    @ApiConflictResponse({
        description: 'Rodzaj świadczenia o podanym kodzie już istnieje',
    })
    @Post()
    create(@Body() createBenefitTypeDto: CreateBenefitTypeDto) {
        return this.benefitsService.create(createBenefitTypeDto);
    }

    // ========================================================

    @ApiOperation({ summary: 'Utwórz nowy okres świadczenia' })
    @ApiBody({
        type: CreateBenefitPeriodDto,
        description: 'Dane nowego okresu świadczenia',
    })
    @ApiCreatedResponse({
        description: 'Utworzono nowy okres świadczenia',
        type: BenefitPeriodResponseDto,
    })
    @ApiConflictResponse({
        description: 'Okres o podanym kodzie już istnieje dla tego rodzaju świadczenia',
    })
    @Post('periods')
    createPeriod(
        @Body() createBenefitPeriodDto: CreateBenefitPeriodDto,
    ) {
        return this.benefitsService.createPeriod(createBenefitPeriodDto);
    }

    // ========================================================
   

    @ApiOperation({ summary: 'Zaktualizuj rodzaj świadczenia' })
    @ApiParam({
        name: 'id',
        description: 'Identyfikator rodzaju świadczenia',
        example: '1',
    })
    @ApiBody({
        type: UpdateBenefitTypeDto,
        description: 'Dane do aktualizacji rodzaju świadczenia',
    })
    @ApiNotFoundResponse({
        description: 'Nie znaleziono rodzaju świadczenia o podanym ID',
    })
    @ApiOkResponse({
        description: 'Zaktualizowano rodzaj świadczenia',
        type: BenefitTypeResponseDto,
    })
    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() updateBenefitTypeDto: UpdateBenefitTypeDto,
    ) {
        return this.benefitsService.update(id, updateBenefitTypeDto);
    }

    // ============================================================

@ApiOperation({ summary: 'Zaktualizuj okres świadczenia' })
@ApiParam({
    name: 'id',
    description: 'Identyfikator okresu świadczenia',
    example: '1',
})
@ApiBody({
    type: UpdateBenefitPeriodDto,
    description: 'Dane do aktualizacji okresu świadczenia',
})
@ApiNotFoundResponse({
    description: 'Nie znaleziono okresu świadczenia o podanym ID',
})
@ApiConflictResponse({
    description: 'Okres o podanym kodzie już istnieje dla tego rodzaju świadczenia',
})
@ApiOkResponse({
    description: 'Zaktualizowano okres świadczenia',
    type: BenefitPeriodResponseDto,
})
@Patch('periods/:id')
updatePeriod(
    @Param('id') id: string,
    @Body() updateBenefitPeriodDto: UpdateBenefitPeriodDto,
) {
    return this.benefitsService.updatePeriod(id, updateBenefitPeriodDto);
}

// =========================================================

@ApiOperation({ summary: 'Dezaktywuj rodzaj świadczenia' })
@ApiParam({
        name: 'id',
        description: 'Identyfikator rodzaju świadczenia',
        example: '1',
    })
@ApiNotFoundResponse({
        description: 'Nie znaleziono rodzaju świadczenia o podanym ID',
    })
@ApiOkResponse({
        description: 'Dezaktywowano rodzaj świadczenia',
        type: BenefitTypeResponseDto,
    })
@Patch(':id/deactivate')
deactivate(@Param('id') id: string) {
        return this.benefitsService.deactivate(id);
    }
// ============================================================

@ApiOperation({ summary: 'Zamknij okres świadczeniowy' })
@ApiParam({ name: 'id', description: 'ID okresu świadczeniowego' })
@ApiNotFoundResponse({ description: 'Benefit period not found' })
@ApiOkResponse({ type: BenefitPeriodResponseDto })
@Patch('periods/:id/close')
async closePeriod(
    @Param('id') id: string,
): Promise<BenefitPeriodResponseDto> {
    return this.benefitsService.closePeriod(id);
}

// ============================================================

@ApiOperation({ summary: 'Zarchiwizuj okres świadczeniowy' })
@ApiParam({ name: 'id', description: 'ID okresu świadczeniowego' })
@ApiNotFoundResponse({ description: 'Benefit period not found' })
@ApiOkResponse({ type: BenefitPeriodResponseDto })
@Patch('periods/:id/archive')
async archivePeriod(
    @Param('id') id: string,
): Promise<BenefitPeriodResponseDto> {
    return this.benefitsService.archivePeriod(id);
}
    

}
