import bcrypt from 'bcrypt';
import { userRepository } from '../repositories/userRepository';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/token';

export class AuthService {
  async register(data: { name: string; email: string; passwordConfirm?: string; confirmPassword?: string; password: string; role: string; department?: string; designation?: string }) {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('Email is already registered');
    }

    const roleName = data.role.toUpperCase();
    const role = await userRepository.findRoleByName(roleName);
    if (!role) {
      throw new Error(`Role ${roleName} does not exist`);
    }

    // Password requirements validation (fail-safe back-end check)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(data.password)) {
      throw new Error('Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, and one number');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await userRepository.create({
      name: data.name,
      email: data.email.toLowerCase(),
      password: hashedPassword,
      roleId: role.id,
      department: data.department || null,
      designation: data.designation || null,
      status: 'ACTIVE',
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.name,
      department: user.department,
      designation: user.designation,
      status: user.status,
    };
  }

  async login(credentials: { email: string; password: string }) {
    const user = await userRepository.findByEmail(credentials.email.toLowerCase());
    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (user.status !== 'ACTIVE') {
      throw new Error('User account is suspended');
    }

    const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const payload = { userId: user.id, role: user.role.name };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Save refresh token in db
    await userRepository.update(user.id, { refreshToken });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.name,
        department: user.department,
        designation: user.designation,
      },
      accessToken,
      refreshToken,
    };
  }

  async logout(userId: string) {
    await userRepository.update(userId, { refreshToken: null });
    return { success: true };
  }

  async refresh(token: string) {
    try {
      const decoded = verifyRefreshToken(token);
      const user = await userRepository.findById(decoded.userId);

      if (!user || user.refreshToken !== token) {
        throw new Error('Invalid refresh token');
      }

      const payload = { userId: user.id, role: user.role.name };
      const newAccessToken = generateAccessToken(payload);
      const newRefreshToken = generateRefreshToken(payload);

      // Rotate Refresh Token
      await userRepository.update(user.id, { refreshToken: newRefreshToken });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role.name,
          department: user.department,
          designation: user.designation,
        },
      };
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }

  async getMe(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.name,
      department: user.department,
      designation: user.designation,
      status: user.status,
    };
  }
}
export const authService = new AuthService();
