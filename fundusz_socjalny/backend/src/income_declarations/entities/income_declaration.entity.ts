import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('income_declarations')
@Index('idx_income_declarations_employee', ['employeeId'])
@Index('idx_income_declarations_validity', ['validFrom', 'validTo'])
@Index('idx_income_declarations_verification', ['verificationStatus'])
@Index('idx_income_declarations_verifier', ['verifiedBy'])

export class IncomeDeclaration {

  @PrimaryGeneratedColumn({
    name: 'income_declaration_id',
    type: 'bigint',
    unsigned: true,
  })
  incomeDeclarationId: string;

  @Column({
    name: 'employee_id',
    type: 'bigint',
    unsigned: true,
  })
  employeeId: string;

  @Column({
    name: 'income_basis',
    type: 'enum',
    enum: ['PREVIOUS_CALENDAR_YEAR', 'PREVIOUS_MONTH'],
  })
  incomeBasis: 'PREVIOUS_CALENDAR_YEAR' | 'PREVIOUS_MONTH';

  @Column({
    name: 'reference_period_start',
    type: 'date',
  })
  referencePeriodStart: string;

  @Column({
    name: 'reference_period_end',
    type: 'date',
  })
  referencePeriodEnd: string;

  @Column({
    name: 'submitted_at',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  submittedAt: Date;

  @Column({
    name: 'valid_from',
    type: 'date',
  })
  validFrom: string;

  @Column({
    name: 'valid_to',
    type: 'date',
    nullable: true,
  })
  validTo: string | null;

  @Column({
    name: 'household_size',
    type: 'int',
    unsigned: true,
  })
  householdSize: number;

  @Column({
    name: 'declared_income_data',
    type: 'longtext',
  })
  declaredIncomeData: string;

  @Column({
    name: 'calculated_income_per_person',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
  })
  calculatedIncomePerPerson: string | null;

  @Column({
    name: 'verification_status',
    type: 'enum',
    enum: ['NOT_REQUESTED', 'REQUESTED', 'VERIFIED', 'REJECTED'],
    default: 'NOT_REQUESTED',
  })
  verificationStatus:
    | 'NOT_REQUESTED'
    | 'REQUESTED'
    | 'VERIFIED'
    | 'REJECTED';

  @Column({
    name: 'verification_requested_at',
    type: 'datetime',
    nullable: true,
  })
  verificationRequestedAt: Date | null;

  @Column({
    name: 'verification_notes',
    type: 'text',
    nullable: true,
  })
  verificationNotes: string | null;

  @Column({
    name: 'verified_by',
    type: 'bigint',
    unsigned: true,
    nullable: true,
  })
  verifiedBy: string | null;

  @Column({
    name: 'verified_at',
    type: 'datetime',
    nullable: true,
  })
  verifiedAt: Date | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}