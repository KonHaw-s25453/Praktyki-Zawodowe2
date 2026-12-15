import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { IncomeDeclarationsController } from '../src/income_declarations/income_declarations.controller.js';
import { IncomeDeclarationsService } from '../src/income_declarations/income_declarations.service.js';
import { IncomeDeclaration } from '../src/income_declarations/entities/income_declaration.entity.js';
import { InMemoryRepository } from './helpers/in-memory-repository.js';

describe('IncomeDeclarations API (e2e)', () => {
  let app: INestApplication<App>;

  const incomeDeclarationRepo = new InMemoryRepository<IncomeDeclaration>({
    idField: 'incomeDeclarationId',
    defaults: () => ({
      submittedAt: new Date(),
      validTo: null,
      calculatedIncomePerPerson: null,
      verificationStatus: 'NOT_REQUESTED',
      verificationRequestedAt: null,
      verificationNotes: null,
      verifiedBy: null,
      verifiedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
  });

      const validIncomeDeclaration = {
    employeeId: '1',
    incomeBasis: 'PREVIOUS_CALENDAR_YEAR' as const,
    referencePeriodStart: '2025-01-01',
    referencePeriodEnd: '2025-12-31',
    validFrom: '2026-05-11',
    validTo: '2027-05-10',
    householdSize: 3,
    declaredIncomeData: '{"income":5000,"otherIncome":1000}',
  };

    beforeAll(async () => {

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [IncomeDeclarationsController],
      providers: [
        IncomeDeclarationsService,
        {
          provide: getRepositoryToken(IncomeDeclaration),
          useValue: incomeDeclarationRepo,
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
    incomeDeclarationRepo.reset();
  });

  afterAll(async () => {
    
    await app.close();
  });

  it('should create an income declaration', async () => {
  const response = await request(app.getHttpServer())
    .post('/income-declarations')
    .send(validIncomeDeclaration)
    .expect(201);

  expect(response.body).toMatchObject(validIncomeDeclaration);
  expect(response.body.incomeDeclarationId).toBeDefined();
});

it.each([0, -1, -100, 0.5, 1.5, 'a'])(
  'should reject householdSize = %S',
  async (householdSize) => {
    await request(app.getHttpServer())
      .post('/income-declarations')
      .send({ ...validIncomeDeclaration, householdSize })
      .expect(400);
  },
);

it('should reject an income declaration with invalid income basis', async () => {
  const response = await request(app.getHttpServer())
    .post('/income-declarations')
    .send({
      ...validIncomeDeclaration,
      incomeBasis: 'INVALID_BASIS',
    })
    .expect(400);
})


it('should reject an income declaration with invalid declaredIncomeData', async () => {
  const response = await request(app.getHttpServer())
    .post('/income-declarations')
    .send({
      ...validIncomeDeclaration,
      declaredIncomeData: 'not a json',
    })
    .expect(400);
})

it('should retrieve an income declaration by ID', async () => {
  const createdResponse = await request(app.getHttpServer())
    .post('/income-declarations')
    .send(validIncomeDeclaration)
    .expect(201);

    const createdId = createdResponse.body.incomeDeclarationId;
    const retrievedResponse = await request(app.getHttpServer())
      .get(`/income-declarations/${createdId}`)
      .expect(200);

    expect(retrievedResponse.body).toMatchObject(validIncomeDeclaration);
    expect(retrievedResponse.body.incomeDeclarationId).toBe(createdId);
  });

  it('should return 404 for non-existent income declaration', async () => {
    await request(app.getHttpServer())
      .get('/income-declarations/999')
      .expect(404);
  });

  it('should update an income declaration', async () => {
    const createdResponse = await request(app.getHttpServer())
      .post('/income-declarations')
      .send(validIncomeDeclaration)
      .expect(201);
    const createdId = createdResponse.body.incomeDeclarationId;

    const updatedData = {
      householdSize: 4,
      validTo: '2027-12-31',
    };
    const updatedResponse = await request(app.getHttpServer())
  .patch(`/income-declarations/${createdId}`)
  .send(updatedData);

console.log('Status:', updatedResponse.status);
console.log('Response:', updatedResponse.body);
console.log('Raw response:', updatedResponse.text);

expect(updatedResponse.status).toBe(200);
    
    expect(updatedResponse.body.householdSize).toBe(4);
    expect(updatedResponse.body.validTo).toBe('2027-12-31');
  });

    it('should delete an income declaration', async () => {
      const createdResponse = await request(app.getHttpServer())
        .post('/income-declarations')
        .send(validIncomeDeclaration)
        .expect(201);
      const createdId = createdResponse.body.incomeDeclarationId;

      await request(app.getHttpServer())
        .delete(`/income-declarations/${createdId}`)
        .expect(200);

      await request(app.getHttpServer())
        .get(`/income-declarations/${createdId}`)
        .expect(404);
    });

    it('should retrieve income declarations by employee ID', async () => {
      const employeeId = '42';
      const incomeDeclaration1 = {
        ...validIncomeDeclaration,
        employeeId,
      };
      const incomeDeclaration2 = {
        ...validIncomeDeclaration,
        employeeId,
        referencePeriodStart: '2024-01-01',
        referencePeriodEnd: '2024-12-31',
      };

        await request(app.getHttpServer())
        .post('/income-declarations')
        .send(incomeDeclaration1)
        .expect(201);
        await request(app.getHttpServer())
        .post('/income-declarations')
        .send(incomeDeclaration2)
        .expect(201);   
        
        const response = await request(app.getHttpServer())
        .get(`/income-declarations/employee/${employeeId}`)
        .expect(200);

        expect(response.body).toHaveLength(2);
        expect(response.body[0]).toMatchObject(incomeDeclaration1);
        expect(response.body[1]).toMatchObject(incomeDeclaration2);
    });

    it('should return an empty array for an employee with no income declarations', async () => {
      const response = await request(app.getHttpServer())
        .get('/income-declarations/employee/999')
        .expect(200);
      expect(response.body).toHaveLength(0);
    });
    
    it('should reject an income declaration with invalid employeeId', async () => {
      const response = await request(app.getHttpServer())
        .post('/income-declarations')
        .send({
          ...validIncomeDeclaration,
          employeeId: 'invalid-id',
        })
        .expect(400);
    });

    it('should reject an income declaration with missing required fields', async () => {
      const response = await request(app.getHttpServer())
        .post('/income-declarations')
        .send({
          ...validIncomeDeclaration,
          employeeId: undefined,
        })
        .expect(400);
    });

    it('should reject an income declaration with extra fields', async () => {
      const response = await request(app.getHttpServer())
        .post('/income-declarations')
        .send({
          ...validIncomeDeclaration,
          extraField: 'invalid',
        })
        .expect(400);
    });


    it('should reject an income declaration with invalid date format', async () => {
      const response = await request(app.getHttpServer())
        .post('/income-declarations')
        .send({
          ...validIncomeDeclaration,
          referencePeriodStart: 'invalid-date',
          referencePeriodEnd: 'invalid-date',
        })
        .expect(400);
    });


})