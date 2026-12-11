import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { Role } from './entities/role.entity.js';
import { User } from './entities/user.entity.js';
import { RolesService } from './roles.service.js';
import { UsersService } from './users.service.js';

function createDuplicateEntryError(message = 'Duplicate entry'): QueryFailedError {
  const driverError = Object.assign(new Error(message), {
    code: 'ER_DUP_ENTRY',
  });
  return new QueryFailedError('INSERT INTO ...', [], driverError);
}

function createRowReferencedError(
  message = 'Cannot delete or update a parent row',
): QueryFailedError {
  const driverError = Object.assign(new Error(message), {
    code: 'ER_ROW_IS_REFERENCED_2',
  });
  return new QueryFailedError('DELETE FROM ...', [], driverError);
}

function makeUser(overrides: Partial<User> = {}): User {
  return Object.assign(new User(), {
    userId: '1',
    username: 'jan.kowalski',
    email: 'jan.kowalski@pansjar.edu.pl',
    passwordHash: null,
    isActive: true,
    isActivated: false,
    activatedAt: null,
    createdAt: new Date('2026-01-10T08:00:00.000Z'),
    updatedAt: new Date('2026-01-10T08:00:00.000Z'),
    ...overrides,
  });
}

function makeRole(overrides: Partial<Role> = {}): Role {
  return Object.assign(new Role(), {
    roleId: '1',
    roleCode: 'COMMISSION_MEMBER',
    roleName: 'Członek Komisji',
    description: 'Weryfikacja wniosków i opiniowanie świadczeń ZFŚS',
    ...overrides,
  });
}

describe('UsersService & RolesService (WF-001, WF-002, WF-004, WF-099)', () => {
  let usersService: UsersService;
  let rolesService: RolesService;

  const mockUserRepository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    remove: vi.fn(),
  };

  const mockRoleRepository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        RolesService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(Role),
          useValue: mockRoleRepository,
        },
      ],
    }).compile();

    usersService = module.get<UsersService>(UsersService);
    rolesService = module.get<RolesService>(RolesService);
  });

  describe('UsersService', () => {
    it('should create and persist a user account (WF-001)', async () => {
      const dto: CreateUserDto = {
        username: 'jan.kowalski',
        email: 'jan.kowalski@pansjar.edu.pl',
      };
      const user = makeUser();
      mockUserRepository.create.mockReturnValue(user);
      mockUserRepository.save.mockResolvedValue(user);

      const result = await usersService.create(dto);

      expect(mockUserRepository.create).toHaveBeenCalledWith(dto);
      expect(mockUserRepository.save).toHaveBeenCalledWith(user);
      expect(result).toEqual(user);
    });

    it('should throw ConflictException when username or email already exists (ER_DUP_ENTRY)', async () => {
      const dto: CreateUserDto = {
        username: 'jan.kowalski',
        email: 'jan.kowalski@pansjar.edu.pl',
      };
      mockUserRepository.create.mockReturnValue(makeUser());
      mockUserRepository.save.mockRejectedValue(createDuplicateEntryError());

      await expect(usersService.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow unexpected database errors on user creation', async () => {
      const dto: CreateUserDto = {
        username: 'jan.kowalski',
        email: 'jan.kowalski@pansjar.edu.pl',
      };
      mockUserRepository.create.mockReturnValue(makeUser());
      mockUserRepository.save.mockRejectedValue(new Error('Connection lost'));

      await expect(usersService.create(dto)).rejects.toThrow('Connection lost');
    });

    it('should return all users', async () => {
      const user = makeUser();
      mockUserRepository.find.mockResolvedValue([user]);

      const result = await usersService.findAll();

      expect(mockUserRepository.find).toHaveBeenCalledTimes(1);
      expect(result).toEqual([user]);
    });

    it('should return a user by userId', async () => {
      const user = makeUser();
      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await usersService.findOne('1');

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { userId: '1' },
      });
      expect(result).toEqual(user);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(usersService.findOne('999')).rejects.toThrow(
        new NotFoundException('User with ID 999 not found'),
      );
    });

    it('should update an existing user', async () => {
      const updateDto: UpdateUserDto = {
        email: 'nowy.email@pansjar.edu.pl',
      };
      const updatedUser = makeUser({ email: 'nowy.email@pansjar.edu.pl' });
      mockUserRepository.findOne.mockResolvedValue(makeUser());
      mockUserRepository.save.mockResolvedValue(updatedUser);

      const result = await usersService.update('1', updateDto);

      expect(mockUserRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: '1',
          email: 'nowy.email@pansjar.edu.pl',
        }),
      );
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException when updating a missing user', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        usersService.update('999', { username: 'missing' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should remove an existing user', async () => {
      const user = makeUser();
      mockUserRepository.findOne.mockResolvedValue(user);
      mockUserRepository.remove.mockResolvedValue(user);

      await usersService.remove('1');

      expect(mockUserRepository.remove).toHaveBeenCalledWith(user);
    });

    it('should throw NotFoundException when removing a missing user', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(usersService.remove('999')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('RolesService', () => {
    it('should create a role according to specification (WF-002, WF-099)', async () => {
      const dto: CreateRoleDto = {
        roleCode: 'COMMISSION_MEMBER',
        roleName: 'Członek Komisji',
        description: 'Weryfikacja wniosków i opiniowanie świadczeń ZFŚS',
      };
      const role = makeRole();
      mockRoleRepository.create.mockReturnValue(role);
      mockRoleRepository.save.mockResolvedValue(role);

      const result = await rolesService.create(dto);

      expect(mockRoleRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRoleRepository.save).toHaveBeenCalledWith(role);
      expect(result).toEqual(role);
    });

    it('should throw ConflictException on duplicate roleCode', async () => {
      const dto: CreateRoleDto = {
        roleCode: 'ADMIN',
        roleName: 'Administrator',
      };
      mockRoleRepository.create.mockReturnValue(makeRole());
      mockRoleRepository.save.mockRejectedValue(createDuplicateEntryError());

      await expect(rolesService.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should list all roles', async () => {
      const role = makeRole();
      mockRoleRepository.find.mockResolvedValue([role]);

      const result = await rolesService.findAll();

      expect(result).toEqual([role]);
    });

    it('should find a role by roleId or throw NotFoundException', async () => {
      const role = makeRole();
      mockRoleRepository.findOne.mockResolvedValueOnce(role);
      const found = await rolesService.findOne('1');
      expect(found).toEqual(role);

      mockRoleRepository.findOne.mockResolvedValueOnce(null);
      await expect(rolesService.findOne('404')).rejects.toThrow(
        new NotFoundException('Role with ID 404 not found'),
      );
    });

    it('should update a role and handle duplicate roleCode conflict', async () => {
      const updateDto: UpdateRoleDto = { roleCode: 'ADMIN' };
      const updatedRole = makeRole({ roleCode: 'ADMIN' });

      mockRoleRepository.findOne.mockResolvedValueOnce(makeRole());
      mockRoleRepository.save.mockResolvedValueOnce(updatedRole);
      const result = await rolesService.update('1', updateDto);
      expect(result).toEqual(updatedRole);

      mockRoleRepository.findOne.mockResolvedValueOnce(makeRole());
      mockRoleRepository.save.mockRejectedValueOnce(createDuplicateEntryError());
      await expect(rolesService.update('1', updateDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should remove a role when unassigned, and throw ConflictException when referenced by users', async () => {
      const role = makeRole();
      mockRoleRepository.findOne.mockResolvedValueOnce(role);
      mockRoleRepository.remove.mockResolvedValueOnce(role);
      await expect(rolesService.remove('1')).resolves.toBeUndefined();

      mockRoleRepository.findOne.mockResolvedValueOnce(role);
      mockRoleRepository.remove.mockRejectedValueOnce(
        createRowReferencedError(),
      );
      await expect(rolesService.remove('1')).rejects.toThrow(ConflictException);
    });
  });
});
