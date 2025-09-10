// test/utils/typeorm-test.module.ts
import { TypeOrmModule } from '@nestjs/typeorm';

export const TypeOrmTestModule = TypeOrmModule.forRoot({
  type: 'sqlite',
  database: ':memory:',
  dropSchema: true,
  entities: [__dirname + '/../../src/**/*.entity{.ts,.js}'],
  synchronize: true,
  logging: false,
});
