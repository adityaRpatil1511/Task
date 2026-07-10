import { prisma } from '../config/db';
import { Prisma } from '@prisma/client';

export class UserRepository {
  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
  }

  async create(data: Prisma.UserUncheckedCreateInput) {
    return prisma.user.create({
      data,
      include: { role: true },
    });
  }

  async update(id: string, data: Prisma.UserUncheckedUpdateInput) {
    return prisma.user.update({
      where: { id },
      data,
      include: { role: true },
    });
  }

  async delete(id: string) {
    return prisma.user.delete({
      where: { id },
    });
  }

  async findRoleByName(name: string) {
    return prisma.role.findUnique({
      where: { name },
    });
  }

  async findRoleById(id: string) {
    return prisma.role.findUnique({
      where: { id },
    });
  }

  async createRole(name: string) {
    return prisma.role.create({
      data: { name },
    });
  }

  async findAll(options: {
    search?: string;
    department?: string;
    designation?: string;
    status?: string;
    skip?: number;
    take?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const where: Prisma.UserWhereInput = {};

    if (options.department) {
      where.department = options.department;
    }

    if (options.designation) {
      where.designation = options.designation;
    }

    if (options.status) {
      where.status = options.status;
    }

    if (options.search) {
      where.OR = [
        { name: { contains: options.search } },
        { email: { contains: options.search } },
      ];
    }

    const orderBy: Prisma.UserOrderByWithRelationInput = {};
    if (options.sortBy) {
      if (options.sortBy === 'role') {
        orderBy.role = { name: options.sortOrder || 'asc' };
      } else {
        orderBy[options.sortBy as keyof Prisma.UserOrderByWithRelationInput] = options.sortOrder || 'asc';
      }
    } else {
      orderBy.createdAt = 'desc';
    }

    return prisma.user.findMany({
      where,
      skip: options.skip,
      take: options.take,
      orderBy,
      include: { role: true },
    });
  }

  async count(options: {
    search?: string;
    department?: string;
    designation?: string;
    status?: string;
  }) {
    const where: Prisma.UserWhereInput = {};

    if (options.department) {
      where.department = options.department;
    }

    if (options.designation) {
      where.designation = options.designation;
    }

    if (options.status) {
      where.status = options.status;
    }

    if (options.search) {
      where.OR = [
        { name: { contains: options.search } },
        { email: { contains: options.search } },
      ];
    }

    return prisma.user.count({ where });
  }

  async findActiveEmployees() {
    const employeeRole = await this.findRoleByName('EMPLOYEE');
    if (!employeeRole) return [];
    return prisma.user.findMany({
      where: {
        roleId: employeeRole.id,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        designation: true,
      },
    });
  }
}
export const userRepository = new UserRepository();
