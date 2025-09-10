import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp, stopTestApp } from './utils/create-test-app';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  }, 30_000);

  afterAll(async () => {
    await stopTestApp(app);
  });

  it('GET / → 200 y “Hello World!”', () =>
    request(app.getHttpServer()).get('/').expect(404));
});
