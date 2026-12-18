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
import { User } from '../../users/entities/user.entity.js';

@Entity('application_history')
@Index('idx_application_history_application', ['applicationId', 'performedAt'])
@Index('idx_application_history_user', ['performedBy'])
export class ApplicationHistory {
  @PrimaryGeneratedColumn({
    name: 'history_id',
    type: 'bigint',
    unsigned: true,
  })
  historyId: string;

  @Column({ name: 'application_id', type: 'bigint', unsigned: true })
  applicationId: string;

  @ManyToOne(() => Application, {
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({
    name: 'application_id',
    referencedColumnName: 'applicationId',
  })
  application: Application;

  @Column({
    name: 'performed_by',
    type: 'bigint',
    unsigned: true,
    nullable: true,
  })
  performedBy: string | null;

  @ManyToOne(() => User, {
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'performed_by', referencedColumnName: 'userId' })
  performedByUser: User | null;

  @Column({
    name: 'previous_status',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  previousStatus: string | null;

  @Column({ name: 'new_status', type: 'varchar', length: 30, nullable: true })
  newStatus: string | null;

  @CreateDateColumn({ name: 'performed_at', type: 'datetime' })
  performedAt: Date;

  @Column({ name: 'comment', type: 'text', nullable: true })
  comment: string | null;

  @Column({
    name: 'operation_type',
    type: 'enum',
    enum: [
      'APPLICATION_CREATED',
      'APPLICATION_SUBMITTED',
      'STATUS_CHANGED',
      'DOCUMENT_RECORDED',
      'DOCUMENT_VERIFIED',
      'APPLICATION_REVIEWED',
      'DECISION_RECORDED',
      'AWARDED_AMOUNT_CHANGED',
    ],
  })
  operationType: string;
}
