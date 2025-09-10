import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, stopTestApp } from '../create-test-app';
import { SeedTokens, seedUsers } from '../seed-users';   // <= NUEVO
// tests/integration/library.e2e-spec.ts
describe('PersonalLibreryController – Roles', () => {
    let app, user, admin;
    let tokens: SeedTokens;


    beforeAll(async () => {
        app = await createTestApp();
        tokens = await seedUsers(app);
    });

    afterAll(() => stopTestApp(app));
    

    // it('POST /personal-librery (USER) → 201', () =>
    //     request(app.getHttpServer())
    //         .post('/personal-librery')
    //         .set('Authorization', `Bearer ${user}`)
    //         .send({ nombre: 'Mi Librería' })
    //         .expect(201));

            

    it('PATCH /personal-librery sin token → 401', () =>
        request(app.getHttpServer())
            .patch('/personal-librery')
            .expect(401));
});
