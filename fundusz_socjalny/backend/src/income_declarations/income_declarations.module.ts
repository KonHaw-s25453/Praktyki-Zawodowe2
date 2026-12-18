import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { IncomeDeclaration } from './entities/income_declaration.entity.js';
import { IncomeDeclarationsController } from './income_declarations.controller.js';
import { IncomeDeclarationsService } from './income_declarations.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([IncomeDeclaration])],
  controllers: [IncomeDeclarationsController],
  providers: [IncomeDeclarationsService],
})
export class IncomeDeclarationsModule {}
