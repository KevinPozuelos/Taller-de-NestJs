
import { Test, TestingModule } from '@nestjs/testing';
import { CollectionService } from './collection.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Collection } from './entities/collection.entity';
import { Repository } from 'typeorm';
import { BookService } from '../book/book.service';
import { User } from '../auth/entities/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('CollectionService', () => {
  let service: CollectionService;
  let collectionRepo: Repository<Collection>;
  let userRepo: Repository<User>;
  let bookService: BookService;

  const mockCollectionRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoin: jest.fn().mockReturnThis(),
      innerJoin: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    })),
  };

  const mockUserRepo = {
    findBy: jest.fn(),
  };

  const mockBookService = {
    searchBooks: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CollectionService,
        {
          provide: getRepositoryToken(Collection),
          useValue: mockCollectionRepo,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepo,
        },
        {
          provide: BookService,
          useValue: mockBookService,
        },
      ],
    }).compile();

    service = module.get<CollectionService>(CollectionService);
    collectionRepo = module.get(getRepositoryToken(Collection));
    userRepo = module.get(getRepositoryToken(User));
    bookService = module.get(BookService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should create a collection', async () => {
    const dto = { nombre: 'Nueva Colección', descripcion: 'Descripción' };
    const user = { id: 'user-id' } as User;
    const mockSaved = { ...dto, usuario: user };

    mockCollectionRepo.create.mockReturnValue(mockSaved);
    mockCollectionRepo.save.mockResolvedValue(mockSaved);

    const result = await service.create(dto, user);
    expect(mockCollectionRepo.create).toHaveBeenCalledWith({ ...dto, usuario: user });
    expect(mockCollectionRepo.save).toHaveBeenCalledWith(mockSaved);
    expect(result).toEqual(mockSaved);
  });

  it('should add books to collection', async () => {
    const collectionId = 'c1';
    const dto = { libroIds: ['b1', 'b2'] };
    const collection = { id: collectionId, libros: [] } as unknown as Collection;
    const libros = [{ id: 'b1' }, { id: 'b2' }];

    mockCollectionRepo.findOne.mockResolvedValue(collection);
    mockBookService.searchBooks.mockResolvedValue(libros);
    mockCollectionRepo.save.mockResolvedValue({ ...collection, libros });

    const result = await service.addedBooks(collectionId, dto);
    expect(result.libros).toHaveLength(2);
    expect(mockCollectionRepo.save).toHaveBeenCalled();
  });

  it('should throw if collection not found in addedBooks', async () => {
    mockCollectionRepo.findOne.mockResolvedValue(null);
    await expect(service.addedBooks('fake', { libroIds: [] }))
      .rejects
      .toThrowError('Collection with id fake not found');
  });

  it('should get books in collection', async () => {
    const libros = [{ id: 'l1' }];
    mockCollectionRepo.findOne.mockResolvedValue({ libros });

    const result = await service.getBooksInCollection('cid');
    expect(result).toEqual(libros);
  });

  it('should throw if collection not found in getBooksInCollection', async () => {
    mockCollectionRepo.findOne.mockResolvedValue(null);
    await expect(service.getBooksInCollection('invalid')).rejects.toThrow(NotFoundException);
  });

  it('should remove a collection', async () => {
    mockCollectionRepo.findOneBy.mockResolvedValue({ id: 'cid' });
    const result = await service.remove('cid');
    expect(result).toBe('Colección eliminada correctamente');
  });

  it('should throw on remove if collection not found', async () => {
    mockCollectionRepo.findOneBy.mockResolvedValue(null);
    await expect(service.remove('invalid')).rejects.toThrow(NotFoundException);
  });

  it('should share a collection with users', async () => {
    const dto = { userIds: ['u1'] };
    const users = [{ id: 'u1' }] as User[];
    const collection = { usuariosCompartidos: [] } as unknown as Collection;

    mockCollectionRepo.findOne.mockResolvedValue(collection);
    mockUserRepo.findBy.mockResolvedValue(users);
    mockCollectionRepo.save.mockResolvedValue({ ...collection, usuariosCompartidos: users });

    const result = await service.shareCollection('cid', dto);
    expect(result.usuariosCompartidos).toEqual(users);
  });

  it('should throw if collection not found when sharing', async () => {
    mockCollectionRepo.findOne.mockResolvedValue(null);
    await expect(service.shareCollection('invalid', { userIds: [] }))
      .rejects.toThrow(NotFoundException);
  });

  
 
});
