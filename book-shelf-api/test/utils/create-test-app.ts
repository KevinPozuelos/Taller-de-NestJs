import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../../src/auth/auth.module';
import { BookModule } from '../../src/book/book.module';
import { CollectionModule } from '../../src/collection/collection.module';
import { PersonalLibreryModule } from '../../src/personal-librery/personal-librery.module';
import { TicketModule } from '../../src/ticket/ticket.module';
import { HistorialComentarioModule } from '../../src/historial-comentario/historial-comentario.module';

/* Testcontainers, pruebas para base de datos */
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';

let pg: StartedPostgreSqlContainer;

/**
 * Crea una aplicación Nest configurada con una BD Postgres
 */
// test/utils/create-test-app.ts
export async function createTestApp(): Promise<INestApplication> {
  /* ——— NUEVO ——— */
  process.env.JWT_SECRET ??= 'your_jwt_secret';   // valor solo para pruebas
  /* ———————————— */

  pg = await new PostgreSqlContainer('postgres:16-alpine').start();

  const moduleRef = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot({
        type: 'postgres',
        host: pg.getHost(),
        port: pg.getPort(),
        username: pg.getUsername(),
        password: pg.getPassword(),
        database: pg.getDatabase(),
        entities: [__dirname + '/../../src/**/*.entity{.ts,.js}'],
        synchronize: true,
        logging: false,
      }),
      AuthModule,
      BookModule,
      CollectionModule,
      PersonalLibreryModule,
      TicketModule,
      HistorialComentarioModule,
    ],
  }).compile();

  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.init();
  return app;
}

export async function stopTestApp(app?: INestApplication) {
  if (app) await app.close();
  if (pg) await pg.stop();
}

