import { PartialType } from '@nestjs/mapped-types';
import { CreateEmployeeAssignmentDto } from './create-employee-assignment.dto.js';

export class UpdateEmployeeAssignmentDto extends PartialType(
  CreateEmployeeAssignmentDto,
) {}
