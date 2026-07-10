import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding process started...');

  // 1. Create Roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: 'ADMIN' },
  });

  const employeeRole = await prisma.role.upsert({
    where: { name: 'EMPLOYEE' },
    update: {},
    create: { name: 'EMPLOYEE' },
  });

  console.log('Roles created/verified successfully.');

  // 2. Create Default Admin User
  const adminPasswordHash = await bcrypt.hash('AdminPassword123!', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@taskmanager.com' },
    update: {},
    create: {
      name: 'System Administrator',
      email: 'admin@taskmanager.com',
      password: adminPasswordHash,
      roleId: adminRole.id,
      department: 'Operations',
      designation: 'General Operations Manager',
      status: 'ACTIVE',
    },
  });

  console.log('Admin account created/verified successfully: email=admin@taskmanager.com');

  // 3. Create Sample Employees
  const employeePasswordHash = await bcrypt.hash('Employee123!', 10);

  const emp1 = await prisma.user.upsert({
    where: { email: 'john.doe@taskmanager.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'john.doe@taskmanager.com',
      password: employeePasswordHash,
      roleId: employeeRole.id,
      department: 'Engineering',
      designation: 'Senior Frontend Developer',
      status: 'ACTIVE',
    },
  });

  const emp2 = await prisma.user.upsert({
    where: { email: 'jane.smith@taskmanager.com' },
    update: {},
    create: {
      name: 'Jane Smith',
      email: 'jane.smith@taskmanager.com',
      password: employeePasswordHash,
      roleId: employeeRole.id,
      department: 'Design',
      designation: 'Lead UI/UX Designer',
      status: 'ACTIVE',
    },
  });

  const emp3 = await prisma.user.upsert({
    where: { email: 'bob.johnson@taskmanager.com' },
    update: {},
    create: {
      name: 'Bob Johnson',
      email: 'bob.johnson@taskmanager.com',
      password: employeePasswordHash,
      roleId: employeeRole.id,
      department: 'Marketing',
      designation: 'SEO Analyst',
      status: 'ACTIVE',
    },
  });

  console.log('Sample employee accounts created successfully.');

  // 4. Create Sample Tasks
  const now = new Date();

  // Task 1: Completed task
  const startDate1 = new Date(now);
  startDate1.setDate(now.getDate() - 5);
  const dueDate1 = new Date(now);
  dueDate1.setDate(now.getDate() - 1);

  await prisma.task.create({
    data: {
      title: 'Design Dashboard Mockups',
      description: 'Create UI wireframes and interactive mockups for the dashboard views using Figma.',
      priority: 'HIGH',
      status: 'COMPLETED',
      startDate: startDate1,
      dueDate: dueDate1,
      assignedUserId: emp2.id,
    },
  });

  // Task 2: Pending task in progress
  const startDate2 = new Date(now);
  startDate2.setDate(now.getDate() - 2);
  const dueDate2 = new Date(now);
  dueDate2.setDate(now.getDate() + 3);

  await prisma.task.create({
    data: {
      title: 'Integrate Redux Store',
      description: 'Implement slices, actions, and services for tasks and employees on the React application frontend.',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      startDate: startDate2,
      dueDate: dueDate2,
      assignedUserId: emp1.id,
    },
  });

  // Task 3: Overdue task
  const startDate3 = new Date(now);
  startDate3.setDate(now.getDate() - 10);
  const dueDate3 = new Date(now);
  dueDate3.setDate(now.getDate() - 3);

  await prisma.task.create({
    data: {
      title: 'Set Up Marketing Analytics Dashboard',
      description: 'Integrate Google Analytics events and track conversions on the landing page components.',
      priority: 'URGENT',
      status: 'OVERDUE',
      startDate: startDate3,
      dueDate: dueDate3,
      assignedUserId: emp3.id,
    },
  });

  // Task 4: Future Pending task
  const startDate4 = new Date(now);
  startDate4.setDate(now.getDate() + 1);
  const dueDate4 = new Date(now);
  dueDate4.setDate(now.getDate() + 5);

  await prisma.task.create({
    data: {
      title: 'Conduct Performance Testing',
      description: 'Benchmark APIs and run load tests to ensure DB indices are functioning optimally.',
      priority: 'LOW',
      status: 'PENDING',
      startDate: startDate4,
      dueDate: dueDate4,
      assignedUserId: emp1.id,
    },
  });

  console.log('Sample tasks populated successfully.');
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
