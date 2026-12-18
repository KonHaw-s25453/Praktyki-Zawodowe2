import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Employee } from '../../employees/entities/employee.entity.js';
import { BenefitPeriod } from '../../benefits/entities/benefit_period.entity.js';
import { IncomeDeclaration } from '../../income_declarations/entities/income_declaration.entity.js';
@Entity('applications')
@Index('idx_applications_employee', ['employeeId'])
@Index('idx_applications_period', ['benefitPeriodId'])
@Index('idx_applications_status', ['currentStatus'])
@Index('idx_applications_employee_status', ['employeeId', 'currentStatus'])
@Index('idx_applications_income_declaration', ['incomeDeclarationId'])
export class Application {
  @PrimaryGeneratedColumn({
    name: 'application_id',
    type: 'bigint',
    unsigned: true,
  })
  applicationId: string;

  @Column({
    name: 'employee_id',
    type: 'bigint',
    unsigned: true,
  })
  employeeId: string;

  @Column({
    name: 'benefit_period_id',
    type: 'bigint',
    unsigned: true,
  })
  benefitPeriodId: string;

  @ManyToOne(() => Employee, {
    nullable: false,
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'employee_id',
    referencedColumnName: 'employeeId',
  })
  employee: Employee;

  @ManyToOne(() => BenefitPeriod, {
    nullable: false,
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'benefit_period_id',
    referencedColumnName: 'benefitPeriodId',
  })
  benefitPeriod: BenefitPeriod;

  @Column({
    name: 'current_status',
    type: 'varchar',
    length: 30,
    default: 'DRAFT',
  })
  currentStatus: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'datetime',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'datetime',
  })
  updatedAt: Date;

  @Column({
    name: 'submitted_at',
    type: 'datetime',
    nullable: true,
  })
  submittedAt: Date | null;

  @Column({
    name: 'income_declaration_id',
    type: 'bigint',
    unsigned: true,
    nullable: true,
  })
  incomeDeclarationId: string | null;

  @ManyToOne(() => IncomeDeclaration, {
    nullable: true,
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    name: 'income_declaration_id',
    referencedColumnName: 'incomeDeclarationId',
  })
  incomeDeclaration: IncomeDeclaration | null;
}
