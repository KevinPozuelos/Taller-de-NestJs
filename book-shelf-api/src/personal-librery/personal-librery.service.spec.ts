import { Test, TestingModule } from '@nestjs/testing';
import { PersonalLibreryService } from './personal-librery.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PersonalLibrery } from './entities/personal-librery.entity';
import { BookService } from 'src/book/book.service';
import { NotFoundException } from '@nestjs/common';

describe('PersonalLibreryService', () => {
  let service: PersonalLibreryService;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let bookService: BookService;

  const mockPersonalLibreryRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
  };

  const mockBookService = {
    searchBooks: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonalLibreryService,
        {
          provide: getRepositoryToken(PersonalLibrery),
          useValue: mockPersonalLibreryRepo,
        },
        {
          provide: BookService,
          useValue: mockBookService,
        },
      ],
    }).compile();

    service = module.get<PersonalLibreryService>(PersonalLibreryService);
    bookService = module.get<BookService>(BookService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and save a new personal librery', async () => {
      const user = { id: 'user1' } as any;
      const createDto = {
        usuarioId: user.id,
        librosIds: ['lib1', 'lib2'],
        estadoLectura: 'en progreso',
        notas: 'Notas de prueba',
      };

      const foundBooks = [{ id: 'lib1' }, { id: 'lib2' }];
      mockBookService.searchBooks.mockResolvedValue(foundBooks);

      const createdEntity = {
        id: 'pl1',
        usuarioId: 'dwddqwdwqdwqdwqdwq',
        librosIds: ['lib1', 'lib2'],
        estadoLectura: createDto.estadoLectura,
        notas: createDto.notas,
      };

      mockPersonalLibreryRepo.create.mockReturnValue(createdEntity);
      mockPersonalLibreryRepo.save.mockResolvedValue(createdEntity);

      const result = await service.create(createDto, user);

      expect(mockBookService.searchBooks).toHaveBeenCalledWith(
        createDto.librosIds,
      );
      expect(mockPersonalLibreryRepo.create).toHaveBeenCalledWith({
        usuario: user,
        libros: foundBooks,
        estadoLectura: createDto.estadoLectura,
        notas: createDto.notas,
      });
      expect(mockPersonalLibreryRepo.save).toHaveBeenCalledWith(createdEntity);
      expect(result).toEqual(createdEntity);
    });
  });

  describe('getPersonalbyUser', () => {
    it('should return biblioteca personal if found', async () => {
      const userId = 'user1';
      const biblioteca = { id: 'pl1', usuario: { id: userId }, libros: [] };

      mockPersonalLibreryRepo.findOne.mockResolvedValue(biblioteca);

      const result = await service.getPersonalbyUser(userId);

      expect(mockPersonalLibreryRepo.findOne).toHaveBeenCalledWith({
        where: { usuario: { id: userId } },
        relations: ['libros'],
      });
      expect(result).toEqual(biblioteca);
    });

    it('should throw NotFoundException if biblioteca personal not found', async () => {
      mockPersonalLibreryRepo.findOne.mockResolvedValue(null);

      await expect(service.getPersonalbyUser('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('addBooksToLibrary', () => {
    it('should add new books to the personal librery', async () => {
      const userId = 'user1';
      const existingBooks = [{ id: 'lib1' }];
      const biblioteca = {
        id: 'pl1',
        usuario: { id: userId },
        libros: [...existingBooks],
      };
      const newBooks = [{ id: 'lib2' }, { id: 'lib3' }];

      mockPersonalLibreryRepo.findOne.mockResolvedValue(biblioteca);
      mockBookService.searchBooks.mockResolvedValue([
        ...existingBooks,
        ...newBooks,
      ]);
      mockPersonalLibreryRepo.save.mockResolvedValue(true);

      await service.addBooksToLibrary(['lib2', 'lib3'], userId);

      expect(mockPersonalLibreryRepo.findOne).toHaveBeenCalledWith({
        where: { usuario: { id: userId } },
        relations: ['libros'],
      });

      expect(mockBookService.searchBooks).toHaveBeenCalledWith([
        'lib2',
        'lib3',
      ]);

      // The libros property should now include newBooks but no duplicates
      expect(biblioteca.libros).toEqual(
        expect.arrayContaining([...existingBooks, ...newBooks]),
      );

      expect(mockPersonalLibreryRepo.save).toHaveBeenCalledWith(biblioteca);
    });

    it('should throw NotFoundException if biblioteca personal not found', async () => {
      mockPersonalLibreryRepo.findOne.mockResolvedValue(null);

      await expect(
        service.addBooksToLibrary(['lib1'], 'user1'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
