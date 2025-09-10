
import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, stopTestApp } from '../create-test-app';
import { seedUsers } from '../seed-users';

/**
 * Este archivo comprueba que **TODAS** las rutas del BookController
 * devuelven 401 cuando no se envía el header  Authorization: Bearer <token>.
 */
describe('BookController – RoleGuard (sin token)', () => {
  let app: INestApplication;

  // ────────────────────────────────────────────────
  //  Levantar y cerrar la app Nest para las pruebas
  // ────────────────────────────────────────────────
  beforeAll(async () => {
    app = await createTestApp();   // helper que inicia Nest + Postgres testcontainer
  });

  afterAll(async () => {
    await stopTestApp(app);        // helper que cierra Nest y el contenedor
  });

  // ────────────────────────────────────────────────
  //  Casos de prueba: misma expectativa (401) para
  //  todas las rutas protegidas
  // ────────────────────────────────────────────────
  const uuid = '00000000-0000-0000-0000-000000000000'; // UUID dummy

  /**
   * Cada objeto describe un caso:
   *   - method → verbo http (minúsculas porque supertest usa ese estilo)
   *   - url    → endpoint a golpear
   *   - body   → payload opcional (POST / PATCH)
   */
  const cases: Array<{
    method: 'get' | 'post' | 'patch' | 'delete';
    url: string;
    body?: any;
  }> = [
      // ----- CRUD básico -----
      {
        method: 'post', url: '/book', body: {
          titulo: 'x', autor: 'x', genero: 'x',
          usuarioId: uuid, imagen: 'x.jpg'
        }
      },
      { method: 'delete', url: `/book/${uuid}` },
      { method: 'get', url: '/book' },
      { method: 'get', url: '/book/search/demo' },
      { method: 'patch', url: `/book/${uuid}`, body: { titulo: 'nuevo' } },

      // ----- consultas auxiliares -----
      { method: 'get', url: '/book/books-read' },
      { method: 'get', url: '/book/books-by-genre?genre=Horror' },

      // ----- comentarios y reacciones -----
      { method: 'post', url: `/book/comentario/${uuid}`, body: { comentario: 'Hola' } },
      { method: 'get', url: `/book/get-coments/${uuid}` },
      { method: 'post', url: `/book/reaccion/${uuid}` },
      { method: 'get', url: `/book/reacciones/${uuid}` },
    ];

  // ────────────────────────────────────────────────
  //  Genera un test por ruta usando it.each
  // ────────────────────────────────────────────────
  it.each(cases)('%s %s → 401', async ({ method, url, body }) => {
    const res = await (request(app.getHttpServer()) as any)[method](url)
      .send(body ?? {})   // si no hay body .send({}) no afecta
      .expect(401);

    // Podemos comprobar que el cuerpo trae message / statusCode
    expect(res.body).toMatchObject({
      statusCode: 401,
    });
  });

  

});
