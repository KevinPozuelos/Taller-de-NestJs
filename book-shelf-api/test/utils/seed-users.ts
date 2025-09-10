// test/utils/seed-users.ts
import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';

export interface SeedTokens {          // 👈  así no falla el import que te marca error
  idUser: string;
  tokenUser: string;
}

export async function seedUsers(app: INestApplication): Promise<SeedTokens> {
  const now = Date.now();              // evita colisión de e-mails

  const base = {
    direccion: 'Calle 123',
    sexo: 1,
    ciudad: 'Guatemala',
    departamento: 'Guatemala',
    foto: '',
    telefono: '55555555',
    nombre: 'Juan',
    apellido: 'Pérez',
    password: 'Secret123',
  };

  /* ---------- REGISTRO ---------- */
  const { body } = await request(app.getHttpServer())
    .post('/auth/register')
    .send({
      ...base,
      email: `user_${now}@mail.com`,
      username: `user_${now}`,
    })
    .expect(201);

  /* ---------- LOGIN ---------- */
  const login = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email: `user_${now}@mail.com`, password: base.password })
    .expect(201);

  const token = login.body.access_token


  return { idUser: body.id, tokenUser: login.body.access_token };


}
