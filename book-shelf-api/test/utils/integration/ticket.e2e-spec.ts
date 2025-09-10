// test/utils/integration/ticket.e2e-spec.ts
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp, stopTestApp } from '../create-test-app';
import { seedUsers } from '../seed-users';

describe('TicketController – e2e', () => {
    let app: INestApplication;
    let token = '';
    let userId = '';
    let ticketId = '';

    beforeAll(async () => {
        app = await createTestApp();
        ({ idUser: userId } = await seedUsers(app));   // ⬅ solo necesitamos el id
    });

    afterAll(() => stopTestApp(app));

    it('POST /ticket/user → 201', async () => {
        const dto = {
            descripcion: 'Algo no funciona',
            motivo: 'BUG',
            usuario_id: userId,
        };

        const res = await request(app.getHttpServer())
            .post('/ticket/user')
            .send(dto)
            .expect(201);

        ticketId = res.body.id;
        expect(ticketId).toBeDefined();
    });

    it('GET /ticket/user → 200 + lista', () =>
        request(app.getHttpServer())
            .get('/ticket/user')
            .expect(200)
            .expect(res => expect(res.body.length).toBeGreaterThan(0)));

    it('GET /ticket/user/:id → 200 + dto', () =>
        request(app.getHttpServer())
            .get(`/ticket/user/${ticketId}`)
            .expect(200)
            .expect(res => expect(res.body.id).toBe(ticketId)));

    it('PATCH /ticket/user/:id → 200 (estado=2)', () =>
        request(app.getHttpServer())
            .patch(`/ticket/user/${ticketId}`)
            .send({ estado: 2 })
            .expect(200)
            .expect(res => expect(res.body.estado).toBe(2)));

    it('DELETE /ticket/user/:id → 200', () =>
        request(app.getHttpServer())
            .delete(`/ticket/user/${ticketId}`)
            .expect(200));
});
