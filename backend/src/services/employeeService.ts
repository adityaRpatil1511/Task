import bcrypt from 'bcrypt';
import { userRepository } from '../repositories/userRepository';

export class EmployeeService {
  async createEmployee(data: {
    name: string;
    email: string;
    role: string;
    department?: string;
    designation?: string;
    password?: string;
  }) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw new Error('Email is already registered');
    }

    const roleName = data.role.toUpperCase();
    const role = await userRepository.findRoleByName(roleName);
    if (!role) {
      throw new Error(`Role ${roleName} does not exist`);
    }

    const rawPassword = data.password || 'TempPass123!';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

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
      createdAt: user.createdAt,
    };
  }

  async updateEmployee(
    id: string,
    data: {
      name?: string;
      email?: string;
      department?: string;
      designation?: string;
      status?: string;
      role?: string;
      password?: string;
    }
  ) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new Error('Employee not found');
    }

    const updateData: any = { ...data };

    if (data.email && data.email.toLowerCase() !== user.email) {
      const existing = await userRepository.findByEmail(data.email);
      if (existing) {
        throw new Error('Email is already in use');
      }
      updateData.email = data.email.toLowerCase();
    }

    if (data.role) {
      const roleName = data.role.toUpperCase();
      const role = await userRepository.findRoleByName(roleName);
      if (!role) {
        throw new Error(`Role ${roleName} does not exist`);
      }
      updateData.roleId = role.id;
      delete updateData.role;
    }

    if (data.password) {
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
      if (!passwordRegex.test(data.password)) {
        throw new Error('Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, and one number');
      }
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const updated = await userRepository.update(id, updateData);

    return {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role.name,
      department: updated.department,
      designation: updated.designation,
      status: updated.status,
      updatedAt: updated.updatedAt,
    };
  }

  async deleteEmployee(id: string) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new Error('Employee not found');
    }
    // Safeguard: Prevent deleting the final administrator
    if (user.role.name === 'ADMIN') {
      const admins = await userRepository.findAll({ status: 'ACTIVE', sortBy: 'name', sortOrder: 'asc' });
      const adminCount = admins.filter((u) => u.role.name === 'ADMIN').length;
      if (adminCount <= 1) {
        throw new Error('Cannot delete the only system administrator');
      }
    }
    await userRepository.delete(id);
    return { success: true };
  }

  async getEmployeeById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new Error('Employee not found');
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.name,
      department: user.department,
      designation: user.designation,
      status: user.status,
      createdAt: user.createdAt,
    };
  }

  async listEmployees(options: {
    search?: string;
    department?: string;
    designation?: string;
    status?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const skip = (page - 1) * limit;

    const employees = await userRepository.findAll({
      search: options.search,
      department: options.department,
      designation: options.designation,
      status: options.status,
      skip,
      take: limit,
      sortBy: options.sortBy,
      sortOrder: options.sortOrder,
    });

    const total = await userRepository.count({
      search: options.search,
      department: options.department,
      designation: options.designation,
      status: options.status,
    });

    return {
      data: employees.map((emp) => ({
        id: emp.id,
        name: emp.name,
        email: emp.email,
        role: emp.role.name,
        department: emp.department,
        designation: emp.designation,
        status: emp.status,
        createdAt: emp.createdAt,
      })),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getActiveEmployeesList() {
    return userRepository.findActiveEmployees();
  }
}
export const employeeService = new EmployeeService();
