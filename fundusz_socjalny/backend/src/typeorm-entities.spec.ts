import { getMetadataArgsStorage } from 'typeorm';
import { describe, expect, it } from 'vitest';
import { Application } from './applications/entities/application.entity.js';
import { ApplicationDocument } from './applications/entities/application_document.entity.js';
import { ApplicationStatusHistory } from './applications/entities/application_status_history.entity.js';
import { ApplicationVersion } from './applications/entities/application_version.entity.js';
import { BenefitBudget } from './benefits/entities/benefit-budget.entity.js';
import { BenefitType } from './benefits/entities/benefit-type.entity.js';
import { BenefitFormVersion } from './benefits/entities/benefit_form_version.entity.js';
import { BenefitPeriod } from './benefits/entities/benefit_period.entity.js';
import { BenefitRequiredDocument } from './benefits/entities/benefit_required_document.entity.js';
import { DocumentType } from './documents/entities/document_type.entity.js';
import { Department } from './employees/entities/departament.entity.js';
import { Employee } from './employees/entities/employee.entity.js';
import { EmployeeAssignment } from './employees/entities/employee_assignments.entity.js';
import { AccountInvitation } from './users/entities/account_invitation.entity.js';
import { Role } from './users/entities/role.entity.js';
import { UserRole } from './users/entities/user-roles.entity.js';
import { User } from './users/entities/user.entity.js';

describe('TypeORM Entity Schema & Constraints Specification', () => {
  const storage = getMetadataArgsStorage();

  const allEntities = [
    User,
    Role,
    UserRole,
    AccountInvitation,
    Employee,
    Department,
    EmployeeAssignment,
    BenefitType,
    BenefitPeriod,
    BenefitBudget,
    BenefitFormVersion,
    BenefitRequiredDocument,
    DocumentType,
    Application,
    ApplicationDocument,
    ApplicationStatusHistory,
    ApplicationVersion,
  ];

  it('should register all 17 domain entities with expected snake_case table names', () => {
    const tableMap = new Map(
      storage.tables
        .filter((t) => allEntities.includes(t.target as typeof User))
        .map((t) => [t.target, t.name]),
    );

    expect(tableMap.get(User)).toBe('users');
    expect(tableMap.get(Role)).toBe('roles');
    expect(tableMap.get(UserRole)).toBe('user_roles');
    expect(tableMap.get(AccountInvitation)).toBe('account_invitations');
    expect(tableMap.get(Employee)).toBe('employees');
    expect(tableMap.get(Department)).toBe('departments');
    expect(tableMap.get(EmployeeAssignment)).toBe('employee_assignments');
    expect(tableMap.get(BenefitType)).toBe('benefit_types');
    expect(tableMap.get(BenefitPeriod)).toBe('benefit_periods');
    expect(tableMap.get(BenefitBudget)).toBe('benefit_budgets');
    expect(tableMap.get(BenefitFormVersion)).toBe('benefit_form_versions');
    expect(tableMap.get(BenefitRequiredDocument)).toBe(
      'benefit_required_documents',
    );
    expect(tableMap.get(DocumentType)).toBe('document_types');
    expect(tableMap.get(Application)).toBe('applications');
    expect(tableMap.get(ApplicationDocument)).toBe('application_documents');
    expect(tableMap.get(ApplicationStatusHistory)).toBe(
      'application_status_history',
    );
    expect(tableMap.get(ApplicationVersion)).toBe('application_versions');
  });

  it('should define unique constraints matching user, benefit, document and versioning rules', () => {
    const uniqueIndexes = storage.indices.filter((idx) => idx.unique);
    const byName = new Map(uniqueIndexes.map((idx) => [idx.name, idx]));

    expect(byName.get('uq_users_username')?.target).toBe(User);
    expect(byName.get('uq_users_email')?.target).toBe(User);
    expect(byName.get('uq_roles_role_code')?.target).toBe(Role);
    expect(byName.get('uq_account_invitations_token_hash')?.target).toBe(
      AccountInvitation,
    );
    expect(byName.get('uq_employees_user_id')?.target).toBe(Employee);
    expect(byName.get('uq_benefit_types_code')?.target).toBe(BenefitType);
    expect(byName.get('uq_benefit_period_code')?.columns).toEqual([
      'benefitTypeId',
      'periodCode',
    ]);
    expect(byName.get('uq_benefit_form_version')?.columns).toEqual([
      'benefitTypeId',
      'versionNo',
    ]);
    expect(byName.get('uq_benefit_document_version')?.columns).toEqual([
      'benefitTypeId',
      'documentTypeId',
      'versionNo',
    ]);
    expect(byName.get('uq_document_types_code')?.target).toBe(DocumentType);
    expect(byName.get('uq_application_document_requirement')?.columns).toEqual([
      'applicationId',
      'requirementId',
    ]);
    expect(byName.get('uq_application_version')?.columns).toEqual([
      'applicationId',
      'versionNo',
    ]);
  });

  it('should define composite primary key on user_roles (WF-002)', () => {
    const pkCols = storage.columns
      .filter((col) => col.target === UserRole && col.options.primary)
      .map((col) => col.propertyName);

    expect(pkCols).toEqual(['userId', 'roleId']);
  });

  it('should enforce status, date range, budget and JSON CHECK constraints per specification', () => {
    const checksByName = new Map(
      storage.checks.map((check) => [check.name, check]),
    );

    expect(checksByName.get('chk_applications_status')?.expression).toContain(
      "'DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'REQUIRES_CORRECTION', 'APPROVED', 'REJECTED', 'WITHDRAWN'",
    );
    expect(
      checksByName.get('chk_application_document_status')?.expression,
    ).toContain("'NOT_REQUIRED','PENDING','DELIVERED','VERIFIED'");
    expect(
      checksByName.get('chk_application_history_new_status')?.target,
    ).toBe(ApplicationStatusHistory);
    expect(
      checksByName.get('chk_application_history_previous_status')?.target,
    ).toBe(ApplicationStatusHistory);
    expect(checksByName.get('chk_application_version_no')?.expression).toContain(
      '`version_no` >= 1',
    );
    expect(
      checksByName.get('chk_application_requested_amount')?.expression,
    ).toContain('`requested_amount` >= 0');
    expect(checksByName.get('chk_application_form_json')?.expression).toContain(
      'JSON_VALID(`form_data`)',
    );

    expect(checksByName.get('chk_benefit_period_dates')?.expression).toContain(
      '`end_date` >= `start_date`',
    );
    expect(
      checksByName.get('chk_benefit_application_dates')?.expression,
    ).toContain('`application_close_at` >= `application_open_at`');
    expect(checksByName.get('chk_benefit_period_status')?.expression).toContain(
      "'DRAFT', 'OPEN', 'CLOSED', 'ARCHIVED'",
    );

    expect(checksByName.get('chk_benefit_budget_amount')?.expression).toContain(
      '`budget_amount` >= 0',
    );
    expect(
      checksByName.get('chk_benefit_warning_threshold')?.expression,
    ).toContain('<= 100');

    expect(checksByName.get('chk_benefit_form_json')?.expression).toContain(
      'JSON_VALID(`schema_json`)',
    );
    expect(
      checksByName.get('chk_benefit_document_version')?.expression,
    ).toContain('`version_no` >= 1');
  });

  it('should use DECIMAL(12,2) for monetary columns and RESTRICT delete rules for historical integrity', () => {
    const budgetAmountCol = storage.columns.find(
      (c) => c.target === BenefitBudget && c.propertyName === 'budgetAmount',
    );
    expect(budgetAmountCol?.options.type).toBe('decimal');
    expect(budgetAmountCol?.options.precision).toBe(12);
    expect(budgetAmountCol?.options.scale).toBe(2);

    const requestedAmountCol = storage.columns.find(
      (c) =>
        c.target === ApplicationVersion && c.propertyName === 'requestedAmount',
    );
    expect(requestedAmountCol?.options.type).toBe('decimal');
    expect(requestedAmountCol?.options.precision).toBe(12);
    expect(requestedAmountCol?.options.scale).toBe(2);

    const appRelations = storage.relations.filter(
      (r) => r.target === Application,
    );
    expect(appRelations).toHaveLength(2);
    for (const rel of appRelations) {
      expect(rel.options?.onDelete).toBe('RESTRICT');
    }

    const periodRelation = storage.relations.find(
      (r) => r.target === BenefitPeriod && r.propertyName === 'benefitType',
    );
    expect(periodRelation?.options?.onDelete).toBe('RESTRICT');
  });
});
