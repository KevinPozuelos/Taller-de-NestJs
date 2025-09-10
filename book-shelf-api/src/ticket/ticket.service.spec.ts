import { Test, TestingModule } from '@nestjs/testing';
import { TicketService } from './ticket.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity';
import { User } from 'src/auth/entities/user.entity';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

const mockTicketRepository = () => ({
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  delete: jest.fn(),
});

const mockUserRepository = () => ({
  findOneBy: jest.fn(),
});

describe('TicketService', () => {
  let service: TicketService;
  let ticketRepository: jest.Mocked<Repository<Ticket>>;
  let userRepository: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketService,
        { provide: getRepositoryToken(Ticket), useFactory: mockTicketRepository },
        { provide: getRepositoryToken(User), useFactory: mockUserRepository },
      ],
    }).compile();

    service = module.get<TicketService>(TicketService);
    ticketRepository = module.get(getRepositoryToken(Ticket));
    userRepository = module.get(getRepositoryToken(User));
  });

  describe('create', () => {
    it('debería crear un ticket si el usuario existe', async () => {
      const dto = { descripcion: 'Prueba', motivo: 'Soporte', usuario_id: '1' };
      const user = { id: '1' } as User;
      const createdTicket = { ...dto, usuario: user };

      userRepository.findOneBy.mockResolvedValue(user);
      ticketRepository.create.mockReturnValue(createdTicket as unknown as Ticket);
      ticketRepository.save.mockResolvedValue(createdTicket as unknown as Ticket);

      const result = await service.create(dto);
      expect(result).toEqual(createdTicket);
      expect(userRepository.findOneBy).toHaveBeenCalledWith({ id: '1' });
    });

    it('debería lanzar NotFoundException si el usuario no existe', async () => {
      userRepository.findOneBy.mockResolvedValue(null);
      await expect(service.create({ descripcion: 'a', motivo: 'b', usuario_id: '2' }))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('debería retornar una lista de tickets', async () => {
      const tickets = [{ id: '1' }] as Ticket[];
      ticketRepository.find.mockResolvedValue(tickets);
      const result = await service.findAll();
      expect(result).toEqual(tickets);
    });
  });

  describe('findOne', () => {
    it('debería retornar un ticket si existe', async () => {
      const ticket = { id: '1' } as Ticket;
      ticketRepository.findOne.mockResolvedValue(ticket);
      const result = await service.findOne('1');
      expect(result).toEqual(ticket);
    });

    it('debería lanzar NotFoundException si el ticket no existe', async () => {
      ticketRepository.findOne.mockResolvedValue(null);
      await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debería actualizar un ticket existente', async () => {
      const ticket = { id: '1', descripcion: 'Old' } as Ticket;
      ticketRepository.findOneBy.mockResolvedValue(ticket);
      ticketRepository.save.mockResolvedValue({ ...ticket, descripcion: 'New' } as Ticket);

      const result = await service.update('1', { descripcion: 'New' });
      expect(result.descripcion).toEqual('New');
    });

    it('debería lanzar NotFoundException si el ticket no existe', async () => {
      ticketRepository.findOneBy.mockResolvedValue(null);
      await expect(service.update('999', { descripcion: 'X' })).rejects.toThrow(NotFoundException);
    });

    it('debería lanzar NotFoundException si el nuevo usuario no existe', async () => {
      const ticket = { id: '1' } as Ticket;
      ticketRepository.findOneBy.mockResolvedValue(ticket);
      userRepository.findOneBy.mockResolvedValue(null);

      await expect(service.update('1', { usuario_id: '999' }))
        .rejects.toThrow(NotFoundException);
    });
  });

});
