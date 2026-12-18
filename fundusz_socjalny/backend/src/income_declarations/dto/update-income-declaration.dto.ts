import { PartialType } from '@nestjs/swagger';
import { CreateIncomeDeclarationDto } from './create-income-declaration.dto.js';

export class UpdateIncomeDeclarationDto extends PartialType(
  CreateIncomeDeclarationDto,
) {}
