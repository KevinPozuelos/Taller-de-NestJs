import { Test, TestingModule } from '@nestjs/testing';
import { BookService } from './book.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Libro } from './entities/book.entity';
import { ComentarioLibro } from './entities/comentario-libro.entity';
import { ReaccionLibro } from './entities/reaccion-libro.entity';
import { Repository } from 'typeorm';
import { User } from 'src/auth/entities/user.entity';
import { BadRequestException } from '@nestjs/common';

const mockBookRepo = () => ({
  create: jest.fn(),
  save: jest.fn(),
  findOneBy: jest.fn(),
  find: jest.fn(),
  remove: jest.fn(),
  preload: jest.fn(),
  createQueryBuilder: jest.fn(() => ({
    where: jest.fn().mockReturnThis(),
    orWhere: jest.fn().mockReturnThis(),
    getOne: jest.fn(),
  })),
});

const mockComentarioRepo = () => ({
  save: jest.fn(),
  find: jest.fn(),
});

const mockReaccionRepo = () => ({
  save: jest.fn(),
  findOne: jest.fn(),
  count: jest.fn(),
});

describe('BookService', () => {
  let service: BookService;
  let libroRepo: jest.Mocked<Repository<Libro>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookService,
        { provide: getRepositoryToken(Libro), useFactory: mockBookRepo },
        { provide: getRepositoryToken(ComentarioLibro), useFactory: mockComentarioRepo },
        { provide: getRepositoryToken(ReaccionLibro), useFactory: mockReaccionRepo },
      ],
    }).compile();

    service = module.get<BookService>(BookService);
    libroRepo = module.get(getRepositoryToken(Libro));
  });


  describe('create', () => {
    it('debe crear un libro con usuario asociado', async () => {
      const dto = { titulo: 'Título', autor: 'Autor', genero: 'Ficción', descripcion: 'Descripción', anioPublicacion: 2021, imagen: 'imagen.jpg' };
      const mockUser = { id: '1', username: 'testuser' } as User;
      const savedBook = {
        id: '123',
        titulo: 'Título',
        autor: 'Autor',
        genero: 'Ficción',
        descripcion: 'Una prueba',
        anioPublicacion: 2024,
        imagen: 'url.jpg',
        usuario: mockUser,
        isRead: false,
        librerias: [],
        colecciones: [],
        comentarios: [],
        reacciones: [],
      };

      libroRepo.create.mockReturnValue(savedBook);
      libroRepo.save.mockResolvedValue(savedBook);

      const result = await service.create(dto as any, mockUser);

      expect(libroRepo.create).toHaveBeenCalledWith({ ...dto, usuario: mockUser });
      expect(libroRepo.save).toHaveBeenCalledWith(savedBook);
      expect(result.message).toBe('Book created successfully');
    });
  });

  describe('findOne', () => {
    it('debe devolver un libro por UUID', async () => {
      const mockBook = { id: '724b0667-cc05-428e-9f47-697fa199c2a0', titulo: 'adsad' } as Libro;
      libroRepo.findOneBy.mockResolvedValue(mockBook);

      const result = await service.findOne('724b0667-cc05-428e-9f47-697fa199c2a0');

      expect(libroRepo.findOneBy).toHaveBeenCalledWith({ id: '724b0667-cc05-428e-9f47-697fa199c2a0' });
      expect(result).toEqual(mockBook);
    });

    it('debe lanzar excepción si no lo encuentra', async () => {
      libroRepo.findOneBy.mockResolvedValue(null);

      await expect(service.findOne('724b0667-cc05-428e-9f47-697fa199c2a0')).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un libro existente', async () => {
      const mockBook = { id: 'id123' } as Libro;
      jest.spyOn(service, 'findOne').mockResolvedValueOnce(mockBook);
      libroRepo.remove.mockResolvedValueOnce(mockBook);

      const result = await service.remove('id123');

      expect(libroRepo.remove).toHaveBeenCalledWith(mockBook);
      expect(result.message).toContain('removed successfully');
    });
  });

});