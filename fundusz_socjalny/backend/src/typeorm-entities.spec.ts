import { getMetadataArgsStorage } from 'typeorm';
import { describe, expect, it } from 'vitest';
import { Application } from './applications/entities/application.entity.js';
import { ApplicationDocument } from './applications/entities/application_document.entity.js';
import { ApplicationHistory } from './applications/entities/application_history.entity.js';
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
    ApplicationHistory,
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
    expect(tableMap.get(ApplicationHistory)).toBe('application_history');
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

  it('should not define CHECK constraints absent from the SQL schema', () => {
    const entityChecks = storage.checks.filter((check) =>
      allEntities.includes(check.target as typeof User),
    );

    console.log(
      entityChecks.map((check) => ({
        name: check.name,
        entity: (check.target as { name: string }).name,
        expression: check.expression,
      })),
    );

    expect(entityChecks).toHaveLength(0);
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

    expect(appRelations).toHaveLength(3);

    const employeeRelation = appRelations.find(
      (r) => r.propertyName === 'employee',
    );
    expect(employeeRelation?.options?.onDelete).toBe('RESTRICT');

    const applicationPeriodRelation = appRelations.find(
      (r) => r.propertyName === 'benefitPeriod',
    );
    expect(applicationPeriodRelation?.options?.onDelete).toBe('RESTRICT');

    const incomeRelation = appRelations.find(
      (r) => r.propertyName === 'incomeDeclaration',
    );
    expect(incomeRelation?.options?.onDelete).toBe('SET NULL');

    const periodRelation = storage.relations.find(
      (r) => r.target === BenefitPeriod && r.propertyName === 'benefitType',
    );
    expect(periodRelation?.options?.onDelete).toBe('RESTRICT');
  });
});
