import { Module } from '@nestjs/common';
import { TicketService } from './ticket.service';
import { TicketController } from './ticket.controller';
import { Ticket } from './entities/ticket.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  controllers: [TicketController],
  providers: [TicketService],
  imports: [ConfigModule, AuthModule,
   TypeOrmModule.forFeature([Ticket]),
  ],
})
export class TicketModule {}
