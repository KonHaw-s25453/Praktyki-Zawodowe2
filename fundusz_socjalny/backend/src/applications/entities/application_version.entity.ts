import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Application } from './application.entity.js';
import { BenefitFormVersion } from '../../benefits/entities/benefit_form_version.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity('application_versions')
@Index('uq_application_version', ['applicationId', 'versionNo'], {
  unique: true,
})
@Index('idx_application_versions_form', ['formVersionId'])
@Index('idx_application_versions_user', ['createdBy'])
export class ApplicationVersion {
  @PrimaryGeneratedColumn({
    name: 'application_version_id',
    type: 'bigint',
    unsigned: true,
  })
  applicationVersionId: string;

  @Column({ name: 'application_id', type: 'bigint', unsigned: true })
  applicationId: string;

  @Column({ name: 'form_version_id', type: 'bigint', unsigned: true })
  formVersionId: string;

  @Column({ name: 'created_by', type: 'bigint', unsigned: true })
  createdBy: string;

  @ManyToOne(() => Application, {
    nullable: false,
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'application_id', referencedColumnName: 'applicationId' })
  application: Application;

  @ManyToOne(() => BenefitFormVersion, {
    nullable: false,
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'form_version_id',
    referencedColumnName: 'formVersionId',
  })
  formVersion: BenefitFormVersion;

  @ManyToOne(() => User, {
    nullable: false,
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by', referencedColumnName: 'userId' })
  createdByUser: User;

  @Column({ name: 'version_no', type: 'int', unsigned: true })
  versionNo: number;

  @Column({ name: 'form_data', type: 'longtext' })
  formData: string;

  @Column({
    name: 'requested_amount',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
  })
  requestedAmount: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @Column({ name: 'submitted_at', type: 'datetime', nullable: true })
  submittedAt: Date | null;
}
