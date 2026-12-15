import "dotenv/config";
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { MongoDuplicateKeyFilter } from '../src/common/filters/mongo-duplicate-key.filter';
import { Membership } from '../src/core/memberships/schemas/membership.schema';

jest.setTimeout(60000);

describe('Core data layer (e2e)', () => {
  let app: INestApplication;
  let connection: Connection;
  let memberships: Model<any>;
  let adminId: string;
  let memberId: string;
  let communityId: string;
  const missingId = '000000000000000000000000';
  const unique = Date.now();
  const newUser = (name: string, email: string) => ({
    email,
    profile: { displayName: name },
    skills: [{ name: 'NestJS', level: 'beginner' }],
  });

  beforeAll(async () => {
    process.env.MONGODB_URI = (process.env.MONGODB_URI ?? '').replace(
      '/communities?',
      '/communities_test?',
    );
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new MongoDuplicateKeyFilter());
    await app.init();

    connection = app.get<Connection>(getConnectionToken());
    memberships = app.get<Model<any>>(getModelToken(Membership.name));
    await Promise.all(Object.values(connection.models).map((m) => m.init()));
  });

  afterAll(async () => {
    if (connection.name === 'communities_test') await connection.dropDatabase();
    await app.close();
  });

  describe('Users', () => {
    it('POST /api/users creates a user', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/users')
        .send(newUser('Admin', `admin${unique}@example.com`))
        .expect(201);
      expect(res.body.profile.displayName).toBe('Admin');
      expect(res.body.skills).toHaveLength(1);
      expect(res.body.password).toBeUndefined();
      adminId = res.body._id;

      const second = await request(app.getHttpServer())
        .post('/api/users')
        .send(newUser('Member', `member${unique}@example.com`))
        .expect(201);
      memberId = second.body._id;
    });

    it('POST /api/users returns 409 for a duplicate email', async () => {
      await request(app.getHttpServer())
        .post('/api/users')
        .send(newUser('Again', `admin${unique}@example.com`))
        .expect(409);
    });

    it('POST /api/users returns 400 for a bad body', async () => {
      await request(app.getHttpServer())
        .post('/api/users')
        .send({ email: 'nope', profile: { displayName: 'X' } })
        .expect(400);
    });

    it('GET /api/users/:id returns the user', async () => {
      const res = await request(app.getHttpServer()).get(`/api/users/${adminId}`).expect(200);
      expect(res.body._id).toBe(adminId);
    });

    it('GET /api/users/:id returns 400 for an invalid id and 404 if missing', async () => {
      await request(app.getHttpServer()).get('/api/users/abc').expect(400);
      await request(app.getHttpServer()).get(`/api/users/${missingId}`).expect(404);
    });
  });

  describe('Communities', () => {
    it('POST /api/communities creates a community with a slug', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/communities')
        .send({
          name: `Nairobi Devs ${unique}`,
          description: 'Developers in Nairobi',
          type: 'public',
          userId: adminId,
        })
        .expect(201);
      expect(res.body.slug).toBe(`nairobi-devs-${unique}`);
      expect(res.body.createdBy).toBe(adminId);
      communityId = res.body._id;
    });

    it('makes the creator an admin member', async () => {
      const all = await memberships.find({}).lean(); 
      const membership = all.find((m: any) => String(m.community) === communityId && String(m.user) === adminId);
      expect(membership).not.toBeNull();
      expect(membership!.role).toBe('admin');
    });

    it('POST /api/communities returns 409 for a duplicate name', async () => {
      await request(app.getHttpServer())
        .post('/api/communities')
        .send({
          name: `Nairobi Devs ${unique}`,
          description: 'Again',
          type: 'public',
          userId: adminId,
        })
        .expect(409);
    });

    it('POST /api/communities returns 400 for a bad body and 404 for an unknown user', async () => {
      await request(app.getHttpServer())
        .post('/api/communities')
        .send({ name: 'No user', description: 'x', type: 'public' })
        .expect(400);
      await request(app.getHttpServer())
        .post('/api/communities')
        .send({ name: 'Ghost', description: 'x', type: 'public', userId: missingId })
        .expect(404);
    });

    it('GET /api/communities lists communities', async () => {
      const res = await request(app.getHttpServer()).get('/api/communities').expect(200);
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
        .get(`/api/communities/${communityId}`)
        .expect(200);
      expect(res.body._id).toBe(communityId);
    });

    it('GET /api/communities/:id returns 400 for an invalid id and 404 if missing', async () => {
      await request(app.getHttpServer()).get('/api/communities/does-not-exist').expect(400);
      await request(app.getHttpServer()).get(`/api/communities/${missingId}`).expect(404);
    });
  });

  describe('Memberships', () => {
    it('POST /api/communities/:id/members adds a member', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/communities/${communityId}/members`)
        .send({ userId: memberId })
        .expect(201);
      expect(res.body.role).toBe('member');
    });

    it('returns 409 when the same user joins twice', async () => {
      await request(app.getHttpServer())
        .post(`/api/communities/${communityId}/members`)
        .send({ userId: memberId })
        .expect(409);
    });

    it('returns 400 for a bad userId and 404 for unknown community or user', async () => {
      await request(app.getHttpServer())
        .post(`/api/communities/${communityId}/members`)
        .send({ userId: 'abc' })
        .expect(400);
      await request(app.getHttpServer())
        .post(`/api/communities/${missingId}/members`)
        .send({ userId: memberId })
        .expect(404);
      await request(app.getHttpServer())
        .post(`/api/communities/${communityId}/members`)
        .send({ userId: missingId })
        .expect(404);
    });
  });
});
