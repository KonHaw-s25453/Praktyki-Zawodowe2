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
});
