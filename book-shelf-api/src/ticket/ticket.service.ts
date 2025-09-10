import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { Repository } from 'typeorm';
import { User } from 'src/auth/entities/user.entity';
import { Ticket } from './entities/ticket.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class TicketService {

  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) { }


  async create(dto: CreateTicketDto) {
    const user = await this.userRepository.findOneBy({ id: dto.usuario_id });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    const ticket = this.ticketRepository.create({
      descripcion: dto.descripcion,
      Motivo: dto.motivo,
      estado: dto.estado ?? 0,
      usuario: user,
    });

    return await this.ticketRepository.save(ticket);
  }

  findAll(): Promise<Ticket[]> {
    return this.ticketRepository.find({
      relations: ['usuario'],
    });
  }

  async findOne(id: string): Promise<Ticket> {
    const ticket = await this.ticketRepository.findOne({
      where: { id },
      relations: ['usuario'],
    });
    if (!ticket) throw new NotFoundException('Ticket no encontrado');
    return ticket;
  }

  async update(id: string, dto: UpdateTicketDto): Promise<Ticket> {
    const ticket = await this.ticketRepository.findOneBy({ id });
    if (!ticket) throw new NotFoundException('Ticket no encontrado');

    if (dto.usuario_id) {
      const user = await this.userRepository.findOneBy({ id: dto.usuario_id });
      if (!user) throw new NotFoundException('Usuario no encontrado');
      ticket.usuario = user;
    }

    Object.assign(ticket, dto);
    return await this.ticketRepository.save(ticket);
  }

  async remove(id: string): Promise<void> {
    const result = await this.ticketRepository.delete(id);
    if (result.affected === 0)
      throw new NotFoundException('Ticket no encontrado');
  }
}
