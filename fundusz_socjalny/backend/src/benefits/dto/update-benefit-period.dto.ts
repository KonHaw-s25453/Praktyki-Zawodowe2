import { PartialType } from '@nestjs/swagger';
import { CreateBenefitPeriodDto } from './create-benefit-period.dto.js';

export class UpdateBenefitPeriodDto extends PartialType(
  CreateBenefitPeriodDto,
) {}
