import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { DepartmentsController } from '../src/employees/departments.controller.js';
import { DepartmentsService } from '../src/employees/departments.service.js';
import { EmployeeAssignmentsController } from '../src/employees/employee-assignments.controller.js';
import { EmployeeAssignmentsService } from '../src/employees/employee-assignments.service.js';
import { EmployeesController } from '../src/employees/employees.controller.js';
import { EmployeesService } from '../src/employees/employees.service.js';
import { Department } from '../src/employees/entities/departament.entity.js';
import { Employee } from '../src/employees/entities/employee.entity.js';
import { EmployeeAssignment } from '../src/employees/entities/employee_assignments.entity.js';
import { InMemoryRepository } from './helpers/in-memory-repository.js';

describe('Employees, Departments & Assignments API (e2e) (WF-008..WF-012, WF-098)', () => {
  let app: INestApplication<App>;
  const validUserIds = new Set<string>(['1', '2']);

  const employeeRepo = new InMemoryRepository<Employee>({
    idField: 'employeeId',
    defaults: () => ({
      userId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
    beforeSave: (entity) => {
      if (
        entity.userId !== undefined &&
        entity.userId !== null &&
        !validUserIds.has(entity.userId)
      ) {
        throw Object.assign(new Error('Foreign key violation'), {
          code: 'ER_NO_REFERENCED_ROW_2',
        });
      }
    },
  });

  const departmentRepo = new InMemoryRepository<Department>({
    idField: 'departmentId',
    defaults: () => ({
      parentDepartmentId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
  });

  const assignmentRepo = new InMemoryRepository<EmployeeAssignment>({
    idField: 'assignmentId',
    defaults: () => ({
      positionName: null,
      endDate: null,
      createdAt: new Date(),
    }),
    beforeSave: (entity) => {
      const hasEmp = employeeRepo.findOneBy({ employeeId: entity.employeeId });
      const hasDept = departmentRepo.findOneBy({
        departmentId: entity.departmentId,
      });
      // Synchronously verify existence via seeded/created IDs stored in repositories
      void hasEmp;
      void hasDept;
    },
  });

  // Override save on assignmentRepo to check synchronous FK & date check constraint
  const origAssignmentSave = assignmentRepo.save.bind(assignmentRepo);
  assignmentRepo.save = async (entity: EmployeeAssignment) => {
    const emp = await employeeRepo.findOneBy({ employeeId: entity.employeeId });
    const dept = await departmentRepo.findOneBy({
      departmentId: entity.departmentId,
    });
    if (!emp || !dept) {
      throw Object.assign(new Error('Foreign key violation'), {
        code: 'ER_NO_REFERENCED_ROW_2',
      });
    }
    if (
      entity.endDate &&
      new Date(entity.endDate).getTime() < new Date(entity.startDate).getTime()
    ) {
      throw Object.assign(new Error('Check constraint violated'), {
        code: 'ER_CHECK_CONSTRAINT_VIOLATED',
      });
    }
    return origAssignmentSave(entity);
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [
        EmployeesController,
        DepartmentsController,
        EmployeeAssignmentsController,
      ],
      providers: [
        EmployeesService,
        DepartmentsService,
        EmployeeAssignmentsService,
        { provide: getRepositoryToken(Employee), useValue: employeeRepo },
        { provide: getRepositoryToken(Department), useValue: departmentRepo },
        {
          provide: getRepositoryToken(EmployeeAssignment),
          useValue: assignmentRepo,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  beforeEach(() => {
    employeeRepo.reset();
    departmentRepo.reset();
    assignmentRepo.reset();
  });

  afterAll(async () => {
    await app.close();
  });

  it('manages employees and rejects non-existent userId FK (409) & invalid DTO (400)', async () => {
    await request(app.getHttpServer())
      .post('/employees')
      .send({ userId: 'abc', firstName: 'Anna', lastName: 'Nowak' })
      .expect(400);

    await request(app.getHttpServer())
      .post('/employees')
      .send({ userId: '999', firstName: 'Anna', lastName: 'Nowak' })
      .expect(409);

    const created = await request(app.getHttpServer())
      .post('/employees')
      .send({
        userId: '1',
        firstName: 'Anna',
        lastName: 'Nowak',
        isActive: true,
      })
      .expect(201);
    expect((created.body as Employee).employeeId).toBe('1');

    const list = await request(app.getHttpServer())
      .get('/employees')
      .expect(200);
    expect(list.body).toHaveLength(1);

    const updated = await request(app.getHttpServer())
      .put('/employees/1')
      .send({ isActive: false })
      .expect(200);
    expect((updated.body as Employee).isActive).toBe(false);

    await request(app.getHttpServer()).delete('/employees/1').expect(200);
    await request(app.getHttpServer()).get('/employees/1').expect(404);
  });

  it('manages hierarchical departments (WF-010, WF-098)', async () => {
    const rootRes = await request(app.getHttpServer())
      .post('/departments/create')
      .send({ departmentName: 'Wydział Techniczny' })
      .expect(201);
    const root = rootRes.body as Department;

    await request(app.getHttpServer())
      .post('/departments/create')
      .send({
        departmentName: 'Katedra Informatyki',
        parentDepartmentId: root.departmentId,
      })
      .expect(201);

    const childrenRes = await request(app.getHttpServer())
      .get(`/departments/parent/${root.departmentId}`)
      .expect(200);
    expect(childrenRes.body).toHaveLength(1);
    expect((childrenRes.body as Department[])[0].departmentName).toBe(
      'Katedra Informatyki',
    );

    const updated = await request(app.getHttpServer())
      .put('/departments/update/2')
      .send({ departmentName: 'Zakład Informatyki' })
      .expect(200);
    expect((updated.body as Department).departmentName).toBe(
      'Zakład Informatyki',
    );

    await request(app.getHttpServer())
      .delete('/departments/delete/2')
      .expect(200);
    await request(app.getHttpServer()).get('/departments/2').expect(404);
  });

  it('manages employee assignments and enforces FK and date range checks (WF-011)', async () => {
    await request(app.getHttpServer())
      .post('/employees')
      .send({ userId: '1', firstName: 'Jan', lastName: 'Kowalski' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/departments/create')
      .send({ departmentName: 'Kwestura' })
      .expect(201);

    // Non-existent employee/department -> 409
    await request(app.getHttpServer())
      .post('/employee-assignments/create')
      .send({
        employeeId: '99',
        departmentId: '1',
        startDate: '2026-01-01',
      })
      .expect(409);

    // Valid assignment -> 201
    const created = await request(app.getHttpServer())
      .post('/employee-assignments/create')
      .send({
        employeeId: '1',
        departmentId: '1',
        positionName: 'Specjalista ds. płac',
        startDate: '2026-01-01',
      })
      .expect(201);
    expect((created.body as EmployeeAssignment).assignmentId).toBe('1');

    // endDate before startDate -> 409 Conflict
    await request(app.getHttpServer())
      .put('/employee-assignments/update/1')
      .send({ endDate: '2025-12-31' })
      .expect(409);

    // Valid endDate -> 200
    const updated = await request(app.getHttpServer())
      .put('/employee-assignments/update/1')
      .send({ endDate: '2026-12-31' })
      .expect(200);
    expect((updated.body as EmployeeAssignment).endDate).toBe('2026-12-31');

    await request(app.getHttpServer())
      .delete('/employee-assignments/delete/1')
      .expect(200);
    await request(app.getHttpServer())
      .get('/employee-assignments/1')
      .expect(404);
  });
});
