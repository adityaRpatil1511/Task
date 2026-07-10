import { authService } from '../services/authService';
import { userRepository } from '../repositories/userRepository';
import bcrypt from 'bcrypt';
import * as tokenUtils from '../utils/token';

// Mock the dependencies
jest.mock('../repositories/userRepository');
jest.mock('bcrypt');
jest.mock('../utils/token');

describe('AuthService Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should throw an error if email is already registered', async () => {
      (userRepository.findByEmail as jest.Mock).mockResolvedValue({ id: 'user-1' });

      await expect(
        authService.register({
          name: 'John Doe',
          email: 'duplicate@test.com',
          password: 'Password123!',
          confirmPassword: 'Password123!',
          role: 'EMPLOYEE',
        })
      ).rejects.toThrow('Email is already registered');
    });

    it('should throw an error if password does not meet strength requirements', async () => {
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.register({
          name: 'John Doe',
          email: 'new@test.com',
          password: 'weak',
          confirmPassword: 'weak',
          role: 'EMPLOYEE',
        })
      ).rejects.toThrow('Password must be at least 8 characters long');
    });

    it('should create a user when valid data is supplied', async () => {
      const mockRole = { id: 'role-emp-id', name: 'EMPLOYEE' };
      const mockCreatedUser = {
        id: 'new-user-id',
        name: 'John Doe',
        email: 'john@test.com',
        role: { name: 'EMPLOYEE' },
        department: 'Engineering',
        designation: 'Engineer',
        status: 'ACTIVE',
      };

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      (userRepository.findRoleByName as jest.Mock).mockResolvedValue(mockRole);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_pwd_123');
      (userRepository.create as jest.Mock).mockResolvedValue(mockCreatedUser);

      const result = await authService.register({
        name: 'John Doe',
        email: 'john@test.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        role: 'EMPLOYEE',
        department: 'Engineering',
        designation: 'Engineer',
      });

      expect(result).toBeDefined();
      expect(result.name).toBe('John Doe');
      expect(result.role).toBe('EMPLOYEE');
      expect(userRepository.create).toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should throw an error if the email does not exist', async () => {
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.login({ email: 'nonexistent@test.com', password: 'Password123!' })
      ).rejects.toThrow('Invalid email or password');
    });

    it('should throw an error if the password is incorrect', async () => {
      (userRepository.findByEmail as jest.Mock).mockResolvedValue({
        id: 'user-1',
        password: 'hashedpassword',
        status: 'ACTIVE',
        role: { name: 'EMPLOYEE' },
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        authService.login({ email: 'user@test.com', password: 'wrongpassword' })
      ).rejects.toThrow('Invalid email or password');
    });

    it('should return token payloads when credentials are correct', async () => {
      const mockUser = {
        id: 'user-1',
        name: 'John Doe',
        email: 'john@test.com',
        password: 'hashedpassword',
        status: 'ACTIVE',
        role: { name: 'EMPLOYEE' },
      };

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (tokenUtils.generateAccessToken as jest.Mock).mockReturnValue('mock_access_token');
      (tokenUtils.generateRefreshToken as jest.Mock).mockReturnValue('mock_refresh_token');

      const result = await authService.login({ email: 'john@test.com', password: 'Password123!' });

      expect(result).toHaveProperty('accessToken');
      expect(result.user.name).toBe('John Doe');
      expect(userRepository.update).toHaveBeenCalledWith('user-1', {
        refreshToken: 'mock_refresh_token',
      });
    });
  });
});
