import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { randomUUID } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { BenefitsController } from '../src/benefits/benefits.controller.js';
import { BenefitsService } from '../src/benefits/benefits.service.js';
import { BenefitType } from '../src/benefits/entities/benefit-type.entity.js';
import { BenefitPeriod } from '../src/benefits/entities/benefit_period.entity.js';
import { InMemoryRepository } from './helpers/in-memory-repository.js';

function dupError(msg: string): QueryFailedError {
  return new QueryFailedError(
    'QUERY',
    [],
    Object.assign(new Error(msg), { code: 'ER_DUP_ENTRY' }),
  );
}

describe('Benefits & Periods API (e2e) (WF-014..WF-018, WF-025, WF-093, WF-096)', () => {
  let app: INestApplication<App>;

  const benefitTypeRepo = new InMemoryRepository<BenefitType>({
    idField: 'benefitTypeId',
    defaults: () => ({
      description: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
    beforeSave: (entity, existing) => {
      const duplicate = existing.some(
        (bt) =>
          bt.benefitTypeId !== entity.benefitTypeId &&
          bt.benefitCode === entity.benefitCode,
      );
      if (duplicate) {
        throw dupError('Duplicate benefit_code');
      }
    },
  });

  const benefitPeriodRepo = new InMemoryRepository<BenefitPeriod>({
    idField: 'benefitPeriodId',
    defaults: () => ({
      benefitDate: null,
      applicationOpenAt: null,
      applicationCloseAt: null,
      periodStatus: 'DRAFT',
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
    beforeSave: (entity, existing) => {
      const duplicate = existing.some(
        (bp) =>
          bp.benefitPeriodId !== entity.benefitPeriodId &&
          bp.benefitTypeId === entity.benefitTypeId &&
          bp.periodCode === entity.periodCode,
      );
      if (duplicate) {
        throw dupError('Duplicate (benefit_type_id, period_code)');
      }
    },
  });

  // Hydrate benefitType relation synchronously on find / findOne
  const origFind = benefitPeriodRepo.find.bind(benefitPeriodRepo);
  benefitPeriodRepo.find = async (options) => {
    const periods = await origFind(options);
    if (options?.relations?.benefitType) {
      for (const period of periods) {
        const bt = await benefitTypeRepo.findOneBy({
          benefitTypeId: period.benefitTypeId,
        });
        if (bt) {
          period.benefitType = bt;
        }
      }
    }
    return periods;
  };

  const origFindOne = benefitPeriodRepo.findOne.bind(benefitPeriodRepo);
  benefitPeriodRepo.findOne = async (options) => {
    const period = await origFindOne(options);
    if (period && options?.relations?.benefitType) {
      const bt = await benefitTypeRepo.findOneBy({
        benefitTypeId: period.benefitTypeId,
      });
      if (bt) {
        period.benefitType = bt;
      }
    }
    return period;
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [BenefitsController],
      providers: [
        BenefitsService,
        { provide: getRepositoryToken(BenefitType), useValue: benefitTypeRepo },
        {
          provide: getRepositoryToken(BenefitPeriod),
          useValue: benefitPeriodRepo,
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
    benefitTypeRepo.reset();
    benefitPeriodRepo.reset();
  });

  afterAll(async () => {
    await app.close();
  });

  it('manages benefit types: create, list, get, update, deactivate and duplicate conflict', async () => {
    const created = await request(app.getHttpServer())
      .post('/benefits')
      .send({
        benefitCode: 'WCZASY_POD_GRUSZA',
        benefitName: 'Dofinansowanie do wypoczynku pracownika',
        description: 'Min. 14 kolejnych dni kalendarzowych urlopu',
        isActive: true,
      })
      .expect(201);

    const benefitType = created.body as BenefitType;
    expect(benefitType.benefitTypeId).toBe('1');
    expect(benefitType.isActive).toBe(true);

    await request(app.getHttpServer())
      .post('/benefits')
      .send({
        benefitCode: 'WCZASY_POD_GRUSZA',
        benefitName: 'Duplikat',
      })
      .expect(409);

    await request(app.getHttpServer()).get('/benefits').expect(200);
    await request(app.getHttpServer()).get('/benefits/1').expect(200);
    await request(app.getHttpServer()).get('/benefits/999').expect(404);

    const updated = await request(app.getHttpServer())
      .patch('/benefits/1')
      .send({ benefitName: 'Wczasy pod gruszą' })
      .expect(200);
    expect((updated.body as BenefitType).benefitName).toBe('Wczasy pod gruszą');

    const deactivated = await request(app.getHttpServer())
      .patch('/benefits/1/deactivate')
      .expect(200);
    expect((deactivated.body as BenefitType).isActive).toBe(false);
  });

  it('manages benefit periods lifecycle (DRAFT -> OPEN -> CLOSED -> ARCHIVED) and validates status enum', async () => {
    await request(app.getHttpServer())
      .post('/benefits')
      .send({
        benefitCode: 'POZYCZKA_MIESZKANIOWA',
        benefitName: 'Pożyczka na cele mieszkaniowe',
      })
      .expect(201);

    // Invalid periodStatus -> 400
    await request(app.getHttpServer())
      .post('/benefits/periods')
      .send({
        benefitTypeId: '1',
        periodCode: '2026',
        periodName: 'Pożyczki 2026',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        periodStatus: 'INVALID_STATUS',
      })
      .expect(400);

    const createdPeriod = await request(app.getHttpServer())
      .post('/benefits/periods')
      .send({
        benefitTypeId: '1',
        periodCode: '2026',
        periodName: 'Pożyczki mieszkaniowe 2026',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        applicationOpenAt: '2026-01-05',
        applicationCloseAt: '2026-11-30',
        periodStatus: 'OPEN',
      })
      .expect(201);
    expect((createdPeriod.body as BenefitPeriod).benefitPeriodId).toBe('1');
    expect((createdPeriod.body as BenefitPeriod).periodStatus).toBe('OPEN');

    // Duplicate period code for same benefitTypeId -> 409
    await request(app.getHttpServer())
      .post('/benefits/periods')
      .send({
        benefitTypeId: '1',
        periodCode: '2026',
        periodName: 'Duplikat',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
      })
      .expect(409);

    const listRes = await request(app.getHttpServer())
      .get('/benefits/periods')
      .expect(200);
    expect((listRes.body as BenefitPeriod[])[0].benefitType.benefitCode).toBe(
      'POZYCZKA_MIESZKANIOWA',
    );

    const oneRes = await request(app.getHttpServer())
      .get('/benefits/periods/1')
      .expect(200);
    expect((oneRes.body as BenefitPeriod).benefitType.benefitCode).toBe(
      'POZYCZKA_MIESZKANIOWA',
    );

    await request(app.getHttpServer())
      .get('/benefits/periods/999')
      .expect(404);

    const closedRes = await request(app.getHttpServer())
      .patch('/benefits/periods/1/close')
      .expect(200);
    expect((closedRes.body as BenefitPeriod).periodStatus).toBe('CLOSED');

    const archivedRes = await request(app.getHttpServer())
      .patch('/benefits/periods/1/archive')
      .expect(200);
    expect((archivedRes.body as BenefitPeriod).periodStatus).toBe('ARCHIVED');
  });
});

describe('Benefits API - real MariaDB integration', () => {
  let app: INestApplication<App> | undefined;
  let dataSource: DataSource | undefined;
  let createdBenefitTypeId: string | undefined;
  let createdBenefitPeriodId: string | undefined;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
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

 const db = app.get(DataSource);

dataSource = db;

const databaseName = String(db.options.database ?? '');

    if (databaseName !== 'fundusz_socjalny') {
      throw new Error(
        `Integration test przerwany: oczekiwano bazy fundusz_socjalny, otrzymano "${databaseName}".`,
      );
    }
  }, 15000);

  afterAll(async () => {
  const db = dataSource;

  try {
    if (db && db.isInitialized) {
      if (createdBenefitPeriodId) {
        await db
          .getRepository(BenefitPeriod)
          .delete(createdBenefitPeriodId);
      }

      if (createdBenefitTypeId) {
        await db
          .getRepository(BenefitType)
          .delete(createdBenefitTypeId);
      }
    }
  } finally {
    if (app) {
      await app.close();
    }
  }
}, 15000);

  it(
    'creates and retrieves a benefit type using the real TypeORM repository and MariaDB',
    async () => {
      const uniqueCode = `TEST_${randomUUID()
        .replaceAll('-', '')
        .toUpperCase()}`;

      const created = await request(app!.getHttpServer())
        .post('/benefits')
        .send({
          benefitCode: uniqueCode,
          benefitName: 'Test integracyjny',
          description: 'Rekord utworzony przez test integracyjny',
          isActive: true,
        })
        .expect(201);

      expect(created.body.benefitTypeId).toBeDefined();

      createdBenefitTypeId = String(created.body.benefitTypeId);

      expect(created.body.benefitCode).toBe(uniqueCode);
      expect(created.body.benefitName).toBe('Test integracyjny');

      const retrieved = await request(app!.getHttpServer())
        .get(`/benefits/${createdBenefitTypeId}`)
        .expect(200);

      expect(retrieved.body.benefitTypeId).toBe(createdBenefitTypeId);
      expect(retrieved.body.benefitCode).toBe(uniqueCode);
      expect(retrieved.body.benefitName).toBe('Test integracyjny');
    },
    15000,
  );

  it(
  'creates and retrieves a benefit period with a real MariaDB relation',
  async () => {
    const uniqueSuffix = randomUUID()
      .replaceAll('-', '')
      .toUpperCase();

    // Tworzymy rodzaj świadczenia.
    const benefitType = await request(app!.getHttpServer())
      .post('/benefits')
      .send({
        benefitCode: `PERIOD_TEST_${uniqueSuffix}`,
        benefitName: 'Rodzaj świadczenia do testu okresu',
      })
      .expect(201);

    createdBenefitTypeId = String(benefitType.body.benefitTypeId);

    // Tworzymy okres powiązany z rzeczywistym rodzajem świadczenia.
    const createdPeriod = await request(app!.getHttpServer())
      .post('/benefits/periods')
      .send({
        benefitTypeId: createdBenefitTypeId,
        periodCode: `PERIOD_${uniqueSuffix}`,
        periodName: 'Testowy okres świadczenia',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        periodStatus: 'DRAFT',
      })
      .expect(201);

    expect(createdPeriod.body.benefitPeriodId).toBeDefined();

    createdBenefitPeriodId = String(
      createdPeriod.body.benefitPeriodId,
    );

    expect(createdPeriod.body.benefitTypeId).toBe(
      createdBenefitTypeId,
    );

    // Pobieramy okres ponownie, tym razem wraz z relacją.
    const retrievedPeriod = await request(app!.getHttpServer())
      .get(`/benefits/periods/${createdBenefitPeriodId}`)
      .expect(200);

    expect(retrievedPeriod.body.benefitPeriodId).toBe(
      createdBenefitPeriodId,
    );

    expect(retrievedPeriod.body.benefitType).toBeDefined();

    expect(retrievedPeriod.body.benefitType.benefitTypeId).toBe(
      createdBenefitTypeId,
    );

    expect(retrievedPeriod.body.benefitType.benefitCode).toBe(
      `PERIOD_TEST_${uniqueSuffix}`,
    );
  },
  15000,
);
});