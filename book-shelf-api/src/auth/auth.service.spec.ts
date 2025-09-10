import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

const mockUser: Partial<User> = {
  id: '1',
  email: 'test@example.com',
  username: 'testuser',
  password: bcrypt.hashSync('testpassword', 10),
  nombre: 'John',
  apellido: 'Doe',
  telefono: '123456789',
  direccion: 'Somewhere',
  ciudad: 'Ciudad',
  departamento: 'Depto',
  sexo: 1,
  foto: 'urlfoto.jpg',
};

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: Repository<User>;
  let jwtService: JwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mocked-jwt-token'),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            create: jest.fn().mockImplementation((dto) => dto),
            save: jest.fn().mockResolvedValue(mockUser),
            findOne: jest.fn(),
            update: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get(getRepositoryToken(User));
    jwtService = module.get<JwtService>(JwtService);
  });

  describe('create', () => {
    it('should create a user and return user with token', async () => {
      const createDto = { ...mockUser, password: 'newpass' } as any;
      jest.spyOn(userRepository, 'save').mockResolvedValue({
        ...mockUser,
        password: undefined,
      } as any);

      const result = await service.create(createDto);
      expect(result).toHaveProperty('token');
      expect(result.token).toBe('mocked-jwt-token');
    });

    it('should throw on duplicate entry (23505)', async () => {
      jest.spyOn(userRepository, 'save').mockRejectedValue({ code: '23505', detail: 'Duplicate' });

      await expect(service.create({ ...mockUser, password: 'newpass' } as any)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('loginUser', () => {
    it('should return token on valid credentials', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser as any);

      const result = await service.loginUser({
        email: "kevin.pozuelosestrada@gmail.com",
        username: "akrpozuel",
        password: 'testpassword',
      });

      expect(result).toHaveProperty('token', 'mocked-jwt-token');
    });

    it('should throw Unauthorized if user not found', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.loginUser({
          username: 'wrong', password: '123',
          email: ''
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw Unauthorized if password is invalid', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue({
        ...mockUser,
        password: bcrypt.hashSync('otherpassword', 10),
      } as any);

      await expect(
        service.loginUser({ username: "kevin.pozuelosestrada@gmail.com", email: "kevin.pozuelosestrada@gmail.com", password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('changePassword', () => {
    it('should change password if valid', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser as any);
      const result = await service.changePassword({
        username: "kevin.pozuelosestrada@gmail.com",
        email: "test@example.com",
        password: 'testpassword',
        newPassword: 'newSecurePassword',
      });

      expect(result).toEqual({ email: mockUser.email });
    });

    it('should throw Unauthorized if user not found', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.changePassword({
          username: "userWrong",
          email: 'wrong@email.com',
          password: 'testpassword',
          newPassword: 'new',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw Unauthorized if old password is invalid', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue({
        ...mockUser,
        password: bcrypt.hashSync('other', 10),
      } as any);

      await expect(
        service.changePassword({
          username: "kevin.pozuelosestrada@gmail.com",
          email: "kevin.pozuelosestrada@gmail.com",
          password: 'invalid',
          newPassword: 'new',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('resetPasswordAndSendEmail', () => {
    it('should throw NotFound if user not found', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);

      await expect(service.resetPasswordAndSendEmail('notfound@mail.com')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should update password and send email', async () => {
      const sendMock = jest.fn().mockResolvedValue({});
      const createTransportMock = jest.spyOn(require('nodemailer'), 'createTransport').mockReturnValue({
        sendMail: sendMock,
      } as any);

      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser as any);
      jest.spyOn(userRepository, 'save').mockResolvedValue( mockUser as any);

      await service.resetPasswordAndSendEmail( 'kevnidsdsad@gmail.com' );

      expect(sendMock).toHaveBeenCalled();
      createTransportMock.mockRestore();
    });
  });
});
