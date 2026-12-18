import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DepartmentsService } from './departments.service.js';
import { CreateDepartmentDto } from './dto/create-department.dto.js';
import { CreateEmployeeAssignmentDto } from './dto/create-employee-assignment.dto.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateDepartmentDto } from './dto/update-department.dto.js';
import { UpdateEmployeeAssignmentDto } from './dto/update-employee-assignment.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';
import { EmployeeAssignmentsService } from './employee-assignments.service.js';
import { EmployeesService } from './employees.service.js';
import { Department } from './entities/departament.entity.js';
import { Employee } from './entities/employee.entity.js';
import { EmployeeAssignment } from './entities/employee_assignments.entity.js';

function makeEmployee(overrides: Partial<Employee> = {}): Employee {
  return Object.assign(new Employee(), {
    employeeId: '10',
    userId: '1',
    firstName: 'Anna',
    lastName: 'Nowak',
    isActive: true,
    createdAt: new Date('2026-01-10T08:00:00.000Z'),
    updatedAt: new Date('2026-01-10T08:00:00.000Z'),
    ...overrides,
  });
}

function makeDepartment(overrides: Partial<Department> = {}): Department {
  return Object.assign(new Department(), {
    departmentId: '2',
    departmentName: 'Katedra Informatyki',
    parentDepartmentId: '1',
    isActive: true,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  });
}

function makeAssignment(
  overrides: Partial<EmployeeAssignment> = {},
): EmployeeAssignment {
  return Object.assign(new EmployeeAssignment(), {
    assignmentId: '5',
    employeeId: '10',
    departmentId: '2',
    positionName: 'Wykładowca',
    startDate: new Date('2025-10-01'),
    endDate: null,
    createdAt: new Date('2025-10-01T00:00:00.000Z'),
    ...overrides,
  });
}

describe('Employees, Departments & EmployeeAssignments Services (WF-008..WF-012, WF-098)', () => {
  let employeesService: EmployeesService;
  let departmentsService: DepartmentsService;
  let assignmentsService: EmployeeAssignmentsService;

  const mockEmployeeRepo = {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    remove: vi.fn(),
  };

  const mockDepartmentRepo = {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    remove: vi.fn(),
  };

  const mockAssignmentRepo = {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeesService,
        DepartmentsService,
        EmployeeAssignmentsService,
        {
          provide: getRepositoryToken(Employee),
          useValue: mockEmployeeRepo,
        },
        {
          provide: getRepositoryToken(Department),
          useValue: mockDepartmentRepo,
        },
        {
          provide: getRepositoryToken(EmployeeAssignment),
          useValue: mockAssignmentRepo,
        },
      ],
    }).compile();

    employeesService = module.get<EmployeesService>(EmployeesService);
    departmentsService = module.get<DepartmentsService>(DepartmentsService);
    assignmentsService = module.get<EmployeeAssignmentsService>(
      EmployeeAssignmentsService,
    );
  });

  describe('EmployeesService', () => {
    it('should list and find employees by ID (WF-008)', async () => {
      const employee = makeEmployee();
      mockEmployeeRepo.find.mockResolvedValue([employee]);
      expect(await employeesService.findAll()).toEqual([employee]);

      mockEmployeeRepo.findOne.mockResolvedValueOnce(employee);
      expect(await employeesService.findOne('10')).toEqual(employee);
      expect(mockEmployeeRepo.findOne).toHaveBeenCalledWith({
        where: { employeeId: '10' },
      });

      mockEmployeeRepo.findOne.mockResolvedValueOnce(null);
      await expect(employeesService.findOne('999')).rejects.toThrow(
        new NotFoundException('Employee with ID 999 not found'),
      );
    });

    it('should create an employee linked to a user and handle missing user FK (WF-009, WF-012)', async () => {
      const dto: CreateEmployeeDto = {
        userId: '1',
        firstName: 'Anna',
        lastName: 'Nowak',
        isActive: true,
      };
      const employee = makeEmployee();
      mockEmployeeRepo.create.mockReturnValue(employee);
      mockEmployeeRepo.save.mockResolvedValueOnce(employee);

      const created = await employeesService.create(dto);
      expect(created).toEqual(employee);

      mockEmployeeRepo.save.mockRejectedValueOnce({
        code: 'ER_NO_REFERENCED_ROW_2',
      });
      await expect(employeesService.create(dto)).rejects.toThrow(
        ConflictException,
      );

      mockEmployeeRepo.save.mockRejectedValueOnce(
        new Error('Unexpected DB err'),
      );
      await expect(employeesService.create(dto)).rejects.toThrow(
        'Unexpected DB err',
      );
    });

    it('should update an employee and handle missing user FK or missing employee', async () => {
      const updateDto: UpdateEmployeeDto = { isActive: false, userId: '2' };
      const updated = makeEmployee({ isActive: false, userId: '2' });

      mockEmployeeRepo.findOne.mockResolvedValueOnce(makeEmployee());
      mockEmployeeRepo.save.mockResolvedValueOnce(updated);
      expect(await employeesService.update('10', updateDto)).toEqual(updated);

      mockEmployeeRepo.findOne.mockResolvedValueOnce(makeEmployee());
      mockEmployeeRepo.save.mockRejectedValueOnce({
        code: 'ER_NO_REFERENCED_ROW_2',
      });
      await expect(employeesService.update('10', updateDto)).rejects.toThrow(
        ConflictException,
      );

      mockEmployeeRepo.findOne.mockResolvedValueOnce(null);
      await expect(employeesService.update('999', updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should remove an existing employee or throw NotFoundException', async () => {
      const employee = makeEmployee();
      mockEmployeeRepo.findOne.mockResolvedValueOnce(employee);
      mockEmployeeRepo.remove.mockResolvedValueOnce(employee);
      await employeesService.remove('10');
      expect(mockEmployeeRepo.remove).toHaveBeenCalledWith(employee);

      mockEmployeeRepo.findOne.mockResolvedValueOnce(null);
      await expect(employeesService.remove('999')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('DepartmentsService', () => {
    it('should manage organizational units and parent hierarchy (WF-010, WF-098)', async () => {
      const rootDept = makeDepartment({
        departmentId: '1',
        departmentName: 'Wydział Techniczny',
        parentDepartmentId: null,
      });
      const childDept = makeDepartment();

      mockDepartmentRepo.find.mockResolvedValueOnce([rootDept, childDept]);
      expect(await departmentsService.findAll()).toEqual([rootDept, childDept]);

      mockDepartmentRepo.find.mockResolvedValueOnce([childDept]);
      expect(await departmentsService.findByParentDepartmentId('1')).toEqual([
        childDept,
      ]);
      expect(mockDepartmentRepo.find).toHaveBeenLastCalledWith({
        where: { parentDepartmentId: '1' },
      });

      mockDepartmentRepo.findOne.mockResolvedValueOnce(childDept);
      expect(await departmentsService.findOne('2')).toEqual(childDept);

      mockDepartmentRepo.findOne.mockResolvedValueOnce(null);
      await expect(departmentsService.findOne('999')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should create, update and remove a department', async () => {
      const createDto: CreateDepartmentDto = {
        departmentName: 'Katedra Informatyki',
        parentDepartmentId: '1',
      };
      const childDept = makeDepartment();
      mockDepartmentRepo.create.mockReturnValue(childDept);
      mockDepartmentRepo.save.mockResolvedValueOnce(childDept);
      expect(await departmentsService.create(createDto)).toEqual(childDept);

      const updateDto: UpdateDepartmentDto = {
        departmentName: 'Zakład Informatyki',
      };
      const updated = makeDepartment({ departmentName: 'Zakład Informatyki' });
      mockDepartmentRepo.findOne.mockResolvedValueOnce(makeDepartment());
      mockDepartmentRepo.save.mockResolvedValueOnce(updated);
      expect(await departmentsService.update('2', updateDto)).toEqual(updated);

      mockDepartmentRepo.findOne.mockResolvedValueOnce(childDept);
      mockDepartmentRepo.remove.mockResolvedValueOnce(childDept);
      await departmentsService.remove('2');
      expect(mockDepartmentRepo.remove).toHaveBeenCalledWith(childDept);
    });
  });

  describe('EmployeeAssignmentsService', () => {
    it('should find all and find one assignment (WF-011)', async () => {
      const assignment = makeAssignment();
      mockAssignmentRepo.find.mockResolvedValue([assignment]);
      expect(await assignmentsService.findAll()).toEqual([assignment]);

      mockAssignmentRepo.findOne.mockResolvedValueOnce(assignment);
      expect(await assignmentsService.findOne('5')).toEqual(assignment);

      mockAssignmentRepo.findOne.mockResolvedValueOnce(null);
      await expect(assignmentsService.findOne('999')).rejects.toThrow(
        new NotFoundException('Przypisanie pracownika nie znalezione'),
      );
    });

    it('should create assignment and map FK violations to ConflictException', async () => {
      const dto: CreateEmployeeAssignmentDto = {
        employeeId: '10',
        departmentId: '2',
        positionName: 'Wykładowca',
        startDate: '2025-10-01',
      };
      const assignment = makeAssignment();
      mockAssignmentRepo.create.mockReturnValue(assignment);
      mockAssignmentRepo.save.mockResolvedValueOnce(assignment);
      expect(await assignmentsService.create(dto)).toEqual(assignment);

      mockAssignmentRepo.save.mockRejectedValueOnce({
        code: 'ER_NO_REFERENCED_ROW_2',
      });
      await expect(assignmentsService.create(dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should update assignment and handle FK & date check constraint violations', async () => {
      const dto: UpdateEmployeeAssignmentDto = {
        endDate: '2026-09-30',
      };
      const updated = makeAssignment({ endDate: new Date('2026-09-30') });

      mockAssignmentRepo.findOne.mockResolvedValueOnce(makeAssignment());
      mockAssignmentRepo.save.mockResolvedValueOnce(updated);
      expect(await assignmentsService.update('5', dto)).toEqual(updated);

      mockAssignmentRepo.findOne.mockResolvedValueOnce(makeAssignment());
      mockAssignmentRepo.save.mockRejectedValueOnce({
        code: 'ER_NO_REFERENCED_ROW_2',
      });
      await expect(assignmentsService.update('5', dto)).rejects.toThrow(
        ConflictException,
      );

      mockAssignmentRepo.findOne.mockResolvedValueOnce(makeAssignment());
      mockAssignmentRepo.save.mockRejectedValueOnce({
        code: 'ER_CHECK_CONSTRAINT_VIOLATED',
      });
      await expect(
        assignmentsService.update('5', { endDate: '2024-01-01' }),
      ).rejects.toThrow(
        new ConflictException(
          'Data zakończenia przypisania nie może być wcześniejsza niż data rozpoczęcia.',
        ),
      );
    });

    it('should remove an existing assignment', async () => {
      const assignment = makeAssignment();
      mockAssignmentRepo.findOne.mockResolvedValueOnce(assignment);
      mockAssignmentRepo.remove.mockResolvedValueOnce(assignment);

      await assignmentsService.remove('5');
      expect(mockAssignmentRepo.remove).toHaveBeenCalledWith(assignment);
    });
  });
});
