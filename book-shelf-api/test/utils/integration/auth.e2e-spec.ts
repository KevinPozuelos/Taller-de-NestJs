import * as request from 'supertest';
import { createTestApp, stopTestApp } from '../create-test-app';

describe('AuthController (e2e)', () => {
    let app;
    beforeAll(async () => { app = await createTestApp(); });
    afterAll(async () => { await stopTestApp(app); });

    it('POST /auth/register bad dto → 400', async () => {
        const dto = { email: 'demo@mail.com', password: 'Secret123', name: 'Demo' };
        return request(app.getHttpServer())
            .post('/auth/register')
            .send(dto)
            .expect(400);
    });

    it('POST /auth/login user not exist → 200 (JWT)', async () => {
        const dto = { email: 'demo@mail.com', password: 'Secret123' };
        const res = await request(app.getHttpServer())
            .post('/auth/login')
            .send(dto)
            .expect(401);

      
        const token = res.body.access_token? res.body.access_token : '';

       
    });

    it('GET ruta inexistente → 404  ', () =>
        request(app.getHttpServer()).get('/collection').expect(404));
});
