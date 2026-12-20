import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter';

describe('CivicOS Public & Intake API (e2e)', () => {
  let app: INestApplication;
  let createdTrackingCode = '';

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
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health reports database with PostGIS and Redis up', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.dependencies.database).toBe('up');
    expect(res.body.dependencies.postgisVersion).toBeTruthy();
    expect(res.body.dependencies.redis).toBe('up');
  });

  it('POST /api/v1/requests/public rejects invalid payload', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/requests/public')
      .send({ title: 'Bad', latitude: 200 })
      .expect(400);
  });

  it('POST /api/v1/requests/public creates geotagged case, auto-routes & resolves ward', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/requests/public')
      .send({
        title: 'Broken curb ramp at Market and 8th St',
        description: 'Concrete curb cut has fractured and blocks wheelchair access.',
        category: 'ROADS',
        severity: 'HIGH',
        latitude: 37.7775,
        longitude: -122.4145,
        address: '1180 Market St',
        reporterName: 'QA Citizen',
        reporterEmail: 'qa.citizen@example.org',
      })
      .expect(201);

    expect(res.body.trackingCode).toMatch(/^CIV-\d{4}-\d{4}$/);
    expect(res.body.status).toBe('TRIAGED');
    expect(res.body.department.code).toBe('ROADS');
    expect(res.body.ward.code).toBe('WARD-01');
    createdTrackingCode = res.body.trackingCode;
  });

  it('GET /api/v1/requests/track/:code returns public timeline without reporterEmail', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1/requests/track/${createdTrackingCode}`)
      .expect(200);

    expect(res.body.trackingCode).toBe(createdTrackingCode);
    expect(res.body.reporterEmail).toBeUndefined();
    expect(res.body.events.length).toBeGreaterThanOrEqual(1);
  });
});
