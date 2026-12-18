import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { QueryFailedError } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Role } from '../src/users/entities/role.entity.js';
import { User } from '../src/users/entities/user.entity.js';
import { RolesController } from '../src/users/roles.controller.js';
import { RolesService } from '../src/users/roles.service.js';
import { UsersController } from '../src/users/users.controller.js';
import { UsersService } from '../src/users/users.service.js';
import { InMemoryRepository } from './helpers/in-memory-repository.js';
import { AccountInvitation } from '../src/users/entities/account_invitation.entity.js';
import { createHash } from 'node:crypto';

function dupError(msg: string): QueryFailedError {
  return new QueryFailedError(
    'QUERY',
    [],
    Object.assign(new Error(msg), { code: 'ER_DUP_ENTRY' }),
  );
}

describe('Users & Roles API (e2e) (WF-001..WF-005, WF-099)', () => {
  let app: INestApplication<App>;
  const assignedRoleIds = new Set<string>();

  const userRepo = new InMemoryRepository<User>({
    idField: 'userId',
    defaults: () => ({
      passwordHash: null,
      isActive: true,
      isActivated: false,
      activatedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
    beforeSave: (entity, existing) => {
      const duplicate = existing.some(
        (u) =>
          u.userId !== entity.userId &&
          (u.username === entity.username || u.email === entity.email),
      );
      if (duplicate) {
        throw dupError('Duplicate username or email');
      }
    },
  });

  const invitationRepo = new InMemoryRepository<AccountInvitation>({
    idField: 'invitationId',
    defaults: () => ({
      usedAt: null,
      revokedAt: null,
      createdAt: new Date(),
      invitedBy: null,
    }),
  });

  Object.assign(invitationRepo, {
    manager: {
      transaction: async (callback: (manager: any) => Promise<any>) =>
        callback({
          getRepository: (entity: Function) => {
            if (entity === User) return userRepo;
            if (entity === AccountInvitation) return invitationRepo;

            throw new Error('Unexpected repository');
          },
        }),
    },
  });

  const roleRepo = new InMemoryRepository<Role>({
    idField: 'roleId',
    defaults: () => ({
      description: null,
    }),
    beforeSave: (entity, existing) => {
      const duplicate = existing.some(
        (r) => r.roleId !== entity.roleId && r.roleCode === entity.roleCode,
      );
      if (duplicate) {
        throw dupError('Duplicate role_code');
      }
    },
    beforeRemove: (entity) => {
      if (assignedRoleIds.has(entity.roleId)) {
        throw new QueryFailedError(
          'DELETE FROM roles',
          [],
          Object.assign(new Error('Role is referenced'), {
            code: 'ER_ROW_IS_REFERENCED_2',
          }),
        );
      }
    },
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [UsersController, RolesController],
      providers: [
        UsersService,
        RolesService,
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: getRepositoryToken(Role), useValue: roleRepo },
        {
          provide: getRepositoryToken(AccountInvitation),
          useValue: invitationRepo,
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
    userRepo.reset();
    roleRepo.reset();
    invitationRepo.reset();
    assignedRoleIds.clear();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/users endpoints', () => {
    it('creates, fetches, updates and deletes a user (201, 200, 204, 404)', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/users')
        .send({
          username: 'jan.kowalski',
          email: 'jan.kowalski@pansjar.edu.pl',
        })
        .expect(201);

      const createdUser = createRes.body as User;
      expect(createdUser.userId).toBe('1');
      expect(createdUser.username).toBe('jan.kowalski');
      expect(createdUser.isActive).toBe(true);
      expect(createdUser.isActivated).toBe(false);

      const listRes = await request(app.getHttpServer())
        .get('/users')
        .expect(200);
      expect(listRes.body).toHaveLength(1);

      const oneRes = await request(app.getHttpServer())
        .get('/users/1')
        .expect(200);
      expect((oneRes.body as User).email).toBe('jan.kowalski@pansjar.edu.pl');

      const patchRes = await request(app.getHttpServer())
        .patch('/users/1')
        .send({ email: 'j.kowalski@pansjar.edu.pl' })
        .expect(200);
      expect((patchRes.body as User).email).toBe('j.kowalski@pansjar.edu.pl');

      await request(app.getHttpServer()).delete('/users/1').expect(204);
      await request(app.getHttpServer()).get('/users/1').expect(404);
    });

    it('rejects invalid payloads via ValidationPipe (400) and duplicate users (409)', async () => {
      await request(app.getHttpServer())
        .post('/users')
        .send({ username: '', email: 'not-an-email' })
        .expect(400);

      await request(app.getHttpServer())
        .post('/users')
        .send({
          username: 'jan.kowalski',
          email: 'jan.kowalski@pansjar.edu.pl',
          unexpectedField: 'blocked',
        })
        .expect(400);

      await request(app.getHttpServer())
        .post('/users')
        .send({
          username: 'jan.kowalski',
          email: 'jan.kowalski@pansjar.edu.pl',
        })
        .expect(201);

      await request(app.getHttpServer())
        .post('/users')
        .send({
          username: 'jan.kowalski',
          email: 'other@pansjar.edu.pl',
        })
        .expect(409);
    });
  });

  describe('/roles endpoints', () => {
    it('supports full role lifecycle and prevents deleting referenced roles (409)', async () => {
      const adminRes = await request(app.getHttpServer())
        .post('/roles')
        .send({
          roleCode: 'ADMIN',
          roleName: 'Administrator',
          description: 'Zarządzanie konfiguracją systemu',
        })
        .expect(201);
      expect((adminRes.body as Role).roleCode).toBe('ADMIN');

      await request(app.getHttpServer())
        .post('/roles')
        .send({
          roleCode: 'EMPLOYEE',
          roleName: 'Osoba uprawniona',
        })
        .expect(201);

      // Duplicate roleCode -> 409 Conflict
      await request(app.getHttpServer())
        .post('/roles')
        .send({
          roleCode: 'ADMIN',
          roleName: 'Duplikat',
        })
        .expect(409);

      // Conflict on PATCH when changing roleCode to existing code
      await request(app.getHttpServer())
        .patch('/roles/2')
        .send({ roleCode: 'ADMIN' })
        .expect(409);

      // Successful PATCH
      const updated = await request(app.getHttpServer())
        .patch('/roles/2')
        .send({ roleName: 'Pracownik / Osoba uprawniona' })
        .expect(200);
      expect((updated.body as Role).roleName).toBe(
        'Pracownik / Osoba uprawniona',
      );

      // Referenced role cannot be deleted -> 409
      assignedRoleIds.add('1');
      await request(app.getHttpServer()).delete('/roles/1').expect(409);

      // Unreferenced role deleted -> 204
      await request(app.getHttpServer()).delete('/roles/2').expect(204);
      await request(app.getHttpServer()).get('/roles/2').expect(404);
    });
  });

  describe('/users/activate', () => {
    it('should activate an account with a valid invitation token', async () => {
      const token = 'valid-invitation-token';

      const tokenHash = createHash('sha256').update(token).digest('hex');

      userRepo.seed([
        {
          userId: '1',
          username: 'activation_test',
          email: 'activation@test.local',
          passwordHash: null,
          isActive: true,
          isActivated: false,
          activatedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);

      invitationRepo.seed([
        {
          invitationId: '1',
          userId: '1',
          tokenHash,
          expiresAt: new Date(Date.now() + 86400000),
          usedAt: null,
          revokedAt: null,
          createdAt: new Date(),
          invitedBy: null,
        },
      ]);
      const response = await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          token,
          password: 'a-very-secure-test-password',
        })
        .expect(200);
      expect(response.body).toEqual({
        message: 'Konto zostało pomyślnie aktywowane.',
      });

      await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          token,
          password: 'another-secure-test-password',
        })
        .expect(409);
    });
    it('should reject an invalid invitation token', async () => {
      await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          token: 'nonexistent-token',
          password: 'a-very-secure-test-password',
        })
        .expect(404);
    });

    it('should reject an expired invitation token', async () => {
      const expiredToken = 'expired-invitation-token';

      const expiredTokenHash = createHash('sha256')
        .update(expiredToken)
        .digest('hex');

      invitationRepo.seed([
        {
          invitationId: '2',
          userId: '1',
          tokenHash: expiredTokenHash,
          expiresAt: new Date(Date.now() - 1000),
          usedAt: null,
          revokedAt: null,
          createdAt: new Date(),
          invitedBy: null,
        },
      ]);

      await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          token: expiredToken,
          password: 'a-very-secure-test-password',
        })
        .expect(409);
    });
    it('should reject a revoked invitation token', async () => {
      const revokedToken = 'revoked-invitation-token';

      const revokedTokenHash = createHash('sha256')
        .update(revokedToken)
        .digest('hex');

      invitationRepo.seed([
        {
          invitationId: '3',
          userId: '1',
          tokenHash: revokedTokenHash,
          expiresAt: new Date(Date.now() + 86400000),
          usedAt: null,
          revokedAt: new Date(),
          createdAt: new Date(),
          invitedBy: null,
        },
      ]);

      await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          token: revokedToken,
          password: 'a-very-secure-test-password',
        })
        .expect(409);
    });
    it('should reject a password shorter than 12 characters', async () => {
      await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          token: 'any-token',
          password: 'short',
        })
        .expect(400);
    });
    it('should reject a password longer than 128 characters', async () => {
      const longPassword = 'a'.repeat(129);
      await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          token: 'any-token',
          password: longPassword,
        })
        .expect(400);
    });
    it('should reject a password that is not a string', async () => {
      await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          token: 'any-token',
          password: 123456789012,
        })
        .expect(400);
    });
    it('should reject a request with missing token or password', async () => {
      await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          password: 'a-very-secure-test-password',
        })
        .expect(400);

      await request(app.getHttpServer())
        .post('/users/activate')
        .send({
          token: 'any-token',
        })
        .expect(400);
    });
  });
});
