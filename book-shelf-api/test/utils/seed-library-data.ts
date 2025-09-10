import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';

/**
 * Crea:
 *   1. un usuario (rol "user")  ➜ tokenUser
 *   2. un libro asociado a ese usuario ➜ bookId
 *
 * Devuelve { userId, tokenUser, bookId }
 */
export async function seedLibraryData(app: INestApplication) {
    /* ---------- REGISTRO ---------- */
    const timestamp = Date.now();
    const baseUser = {
        email: `user_${timestamp}@mail.com`,
        password: 'User123!',
        username: `user_${timestamp}`,
        nombre: 'User',
        apellido: 'Test',
        direccion: 'Calle #123',
        sexo: 1,
        ciudad: 'Xela',
        departamento: 'Quetzaltenango',
        foto: '',
        telefono: '55555555',
        role: 'user',
    };

    // 1. crear usuario
    const { body: { id: userId } } = await request(app.getHttpServer())
        .post('/auth/register')
        .send(baseUser)
        .expect(201);

    // 2. login → JWT
    const login = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: baseUser.email, password: baseUser.password })
        .expect(200);

    const token = login.body.access_token;

    /* ---------- LIBRO ---------- */
    const { body: { id: bookId } } = await request(app.getHttpServer())
        .post('/book')
        .set('Authorization', `Bearer ${token}`)
        .send({
            titulo: 'Libro de prueba',
            autor: 'Autor Demo',
            genero: 'Fantasía',
            imagen: 'https://dummyimage.com/200',
            usuarioId: userId,
        })
        .expect(201);

    const libroRes = await request(app.getHttpServer())
        .post('/book')
        .set('Authorization', `Bearer ${token}`)
        .send({
            titulo: 'Aprende Nest',
            autor: 'SA Team',
            genero: 'Tecnología',
            usuarioId: login.body.id,         // del seed
            imagen: 'dummy.png',
        })
        .expect(201);

    const idLibro = libroRes.body.id;


    return { userId, tokenUser: token, bookId };
}
