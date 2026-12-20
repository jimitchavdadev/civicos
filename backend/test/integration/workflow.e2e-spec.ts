import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter';

describe('CivicOS Staff & Contractor Workflow (e2e)', () => {
  let app: INestApplication;
  let triageToken = '';
  let contractorToken = '';
  let citizenToken = '';
  let contractorId = '';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    const [triageRes, contractorRes, citizenRes] = await Promise.all([
      request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'triage@civicos.gov', password: 'CivicOS!2026' }),
      request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'contractor.apex@civicos.gov', password: 'CivicOS!2026' }),
      request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'citizen@civicos.gov', password: 'CivicOS!2026' }),
    ]);

    triageToken = triageRes.body.accessToken;
    contractorToken = contractorRes.body.accessToken;
    citizenToken = citizenRes.body.accessToken;
    contractorId = contractorRes.body.user.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('blocks unauthenticated and citizen access to operational case queue', async () => {
    await request(app.getHttpServer()).get('/api/v1/requests').expect(401);
    await request(app.getHttpServer())
      .get('/api/v1/requests')
      .set('Authorization', `Bearer ${citizenToken}`)
      .expect(403);
  });

  it('completes full intake -> assign contractor -> resolve -> analytics workflow', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/requests/public')
      .send({
        title: 'Overflowing public litter receptacle at Embarcadero',
        description: 'Bin at Ferry Building north plaza is overflowing onto walkway.',
        category: 'WASTE',
        severity: 'MEDIUM',
        latitude: 37.7955,
        longitude: -122.3937,
        address: '1 Ferry Building',
        reporterName: 'Flow Tester',
        reporterEmail: 'flow@example.org',
      })
      .expect(201);

    const wo = await request(app.getHttpServer())
      .post('/api/v1/work-orders')
      .set('Authorization', `Bearer ${triageToken}`)
      .send({
        requestId: created.body.id,
        contractorId,
        instructions: 'Empty bin, sanitize surrounding concrete, and log completion.',
      })
      .expect(201);

    expect(wo.body.request.status).toBe('ASSIGNED');

    const completed = await request(app.getHttpServer())
      .patch(`/api/v1/work-orders/${wo.body.id}`)
      .set('Authorization', `Bearer ${contractorToken}`)
      .send({
        status: 'COMPLETED',
        completionNotes: 'Bin emptied and plaza washed down.',
      })
      .expect(200);

    expect(completed.body.status).toBe('COMPLETED');
    expect(completed.body.request.status).toBe('RESOLVED');

    const analytics = await request(app.getHttpServer())
      .get('/api/v1/analytics/summary')
      .expect(200);
    expect(analytics.body.totalCases).toBeGreaterThanOrEqual(4);
    expect(analytics.body.resolvedCases).toBeGreaterThanOrEqual(2);
  });
});
