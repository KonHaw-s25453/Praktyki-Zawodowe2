import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { QueryFailedError } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ApplicationsController } from '../src/applications/applications.controller.js';
import { ApplicationsService } from '../src/applications/applications.service.js';
import { Application } from '../src/applications/entities/application.entity.js';
import { DocumentTypesController } from '../src/documents/documents.controller.js';
import { DocumentTypesService } from '../src/documents/documents.service.js';
import { DocumentType } from '../src/documents/entities/document_type.entity.js';
import { InMemoryRepository } from './helpers/in-memory-repository.js';

function dupError(msg: string): QueryFailedError {
  return new QueryFailedError(
    'QUERY',
    [],
    Object.assign(new Error(msg), { code: 'ER_DUP_ENTRY' }),
  );
}

describe('DocumentTypes & Applications API (e2e) (WF-029, WF-049..WF-054, WF-094)', () => {
  let app: INestApplication<App>;

  const documentTypeRepo = new InMemoryRepository<DocumentType>({
    idField: 'documentTypeId',
    defaults: () => ({
      description: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
    beforeSave: (entity, existing) => {
      const duplicate = existing.some(
        (dt) =>
          dt.documentTypeId !== entity.documentTypeId &&
          dt.documentCode === entity.documentCode,
      );
      if (duplicate) {
        throw dupError('Duplicate document_code');
      }
    },
  });

  const applicationRepo = new InMemoryRepository<Application>({
    idField: 'applicationId',
    defaults: () => ({
      currentStatus: 'DRAFT',
      submittedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [DocumentTypesController, ApplicationsController],
      providers: [
        DocumentTypesService,
        ApplicationsService,
        {
          provide: getRepositoryToken(DocumentType),
          useValue: documentTypeRepo,
        },
        {
          provide: getRepositoryToken(Application),
          useValue: applicationRepo,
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
    documentTypeRepo.reset();
    applicationRepo.reset();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/document-types endpoints', () => {
    it('creates, reads, updates, deactivates and deletes document types', async () => {
      const created = await request(app.getHttpServer())
        .post('/document-types')
        .send({
          documentCode: 'BIRTH_CERTIFICATE',
          documentName: 'Akt urodzenia dziecka (do wglądu)',
          description: 'Okazanie dokumentu w Komisji Socjalnej bez kopii',
          isActive: true,
        })
        .expect(201);

      const docType = created.body as DocumentType;
      expect(docType.documentTypeId).toBe('1');
      expect(docType.isActive).toBe(true);

      // Duplicate documentCode -> 409
      await request(app.getHttpServer())
        .post('/document-types')
        .send({
          documentCode: 'BIRTH_CERTIFICATE',
          documentName: 'Duplikat',
        })
        .expect(409);

      const listRes = await request(app.getHttpServer())
        .get('/document-types')
        .expect(200);
      expect(listRes.body).toHaveLength(1);

      await request(app.getHttpServer()).get('/document-types/1').expect(200);
      await request(app.getHttpServer()).get('/document-types/999').expect(404);

      const updated = await request(app.getHttpServer())
        .patch('/document-types/1')
        .send({ documentName: 'Odpis skrócony aktu urodzenia' })
        .expect(200);
      expect((updated.body as DocumentType).documentName).toBe(
        'Odpis skrócony aktu urodzenia',
      );

      const deactivated = await request(app.getHttpServer())
        .patch('/document-types/1/deactivate')
        .expect(200);
      expect((deactivated.body as DocumentType).isActive).toBe(false);

      await request(app.getHttpServer())
        .delete('/document-types/1')
        .expect(204);
      await request(app.getHttpServer()).get('/document-types/1').expect(404);
    });

    it('validates CreateDocumentTypeDto constraints (400)', async () => {
      await request(app.getHttpServer())
        .post('/document-types')
        .send({
          documentCode: '',
          documentName: '',
        })
        .expect(400);

      await request(app.getHttpServer())
        .post('/document-types')
        .send({
          documentCode: 'INVOICE',
          documentName: 'Faktura',
          extraField: true,
        })
        .expect(400);
    });
  });

  describe('/applications endpoints', () => {
    it('creates a DRAFT application, lists all and finds by ID (404 when missing)', async () => {
      const created = await request(app.getHttpServer())
        .post('/applications')
        .send({
          employeeId: '15',
          benefitPeriodId: '3',
        })
        .expect(201);

      const application = created.body as Application;
      expect(application.applicationId).toBe('1');
      expect(application.currentStatus).toBe('DRAFT');
      expect(application.submittedAt).toBeNull();

      const listRes = await request(app.getHttpServer())
        .get('/applications')
        .expect(200);
      expect(listRes.body).toHaveLength(1);

      const oneRes = await request(app.getHttpServer())
        .get('/applications/1')
        .expect(200);
      expect((oneRes.body as Application).employeeId).toBe('15');

      const missingRes = await request(app.getHttpServer())
        .get('/applications/999')
        .expect(404);
      expect((missingRes.body as { message: string }).message).toBe(
        'Wniosek o ID 999 nie istnieje',
      );
    });

    it('rejects invalid CreateApplicationDto payloads (400)', async () => {
      await request(app.getHttpServer())
        .post('/applications')
        .send({ employeeId: '', benefitPeriodId: '3' })
        .expect(400);

      await request(app.getHttpServer())
        .post('/applications')
        .send({
          employeeId: '15',
          benefitPeriodId: '3',
          currentStatus: 'APPROVED',
        })
        .expect(400);
    });
  });
});
