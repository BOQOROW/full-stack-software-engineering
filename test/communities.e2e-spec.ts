import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Communities (e2e)', () => {
  let app: INestApplication;
  let createdId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/communities creates a community', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Nairobi Devs',
        description: 'Developers in Nairobi',
        type: 'public',
      })
      .expect(201);

    expect(res.body.id).toBeDefined();
    expect(res.body.name).toBe('Nairobi Devs');
    expect(res.body.description).toBe('Developers in Nairobi');
    expect(res.body.type).toBe('public');
    expect(res.body.createdAt).toBeDefined();
    createdId = res.body.id;
  });

  it('GET /api/communities lists communities', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/communities')
      .expect(200);

    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  it('GET /api/communities?search= matches names', async () => {
    const match = await request(app.getHttpServer())
      .get('/api/communities?search=nairobi')
      .expect(200);
    expect(match.body.length).toBeGreaterThanOrEqual(1);

    const noMatch = await request(app.getHttpServer())
      .get('/api/communities?search=zzzz')
      .expect(200);
    expect(noMatch.body).toEqual([]);
  });

  it('GET /api/communities/:id returns one community', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/communities/${createdId}`)
      .expect(200);

    expect(res.body.id).toBe(createdId);
  });

  it('GET /api/communities/:id returns 404 if missing', async () => {
    await request(app.getHttpServer())
      .get('/api/communities/does-not-exist')
      .expect(404);
  });
});