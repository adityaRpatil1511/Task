import { taskService } from '../services/taskService';
import { taskRepository } from '../repositories/taskRepository';
import { userRepository } from '../repositories/userRepository';
import { notificationService } from '../services/notificationService';
import { mailService } from '../services/mailService';

// Mock dependencies
jest.mock('../repositories/taskRepository');
jest.mock('../repositories/userRepository');
jest.mock('../services/notificationService');
jest.mock('../services/mailService');

describe('TaskService Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createTask', () => {
    it('should throw an error if the due date is earlier than the start date', async () => {
      await expect(
        taskService.createTask({
          title: 'Invalid Timeline',
          description: 'Desc',
          priority: 'MEDIUM',
          startDate: '2026-07-10',
          dueDate: '2026-07-08',
        })
      ).rejects.toThrow('Due Date cannot be earlier than Start Date');
    });

    it('should create a task, send email notifications, and write notifications on success', async () => {
      const mockAssignee = { id: 'emp-1', name: 'John Doe', email: 'john@test.com' };
      const mockCreatedTask = {
        id: 'task-1',
        title: 'New Task',
        description: 'Desc',
        priority: 'MEDIUM',
        status: 'PENDING',
        startDate: new Date('2026-07-09'),
        dueDate: new Date('2026-07-12'),
        assignedUserId: 'emp-1',
      };

      (userRepository.findById as jest.Mock).mockResolvedValue(mockAssignee);
      (taskRepository.create as jest.Mock).mockResolvedValue(mockCreatedTask);
      (taskRepository.findById as jest.Mock).mockResolvedValue(mockCreatedTask);

      const result = await taskService.createTask({
        title: 'New Task',
        description: 'Desc',
        priority: 'MEDIUM',
        startDate: '2026-07-09',
        dueDate: '2026-07-12',
        assignedUserId: 'emp-1',
      });

      expect(result).toBeDefined();
      expect(taskRepository.create).toHaveBeenCalled();
      expect(notificationService.createNotification).toHaveBeenCalledWith(
        'emp-1',
        'Task Assigned',
        expect.stringContaining('assigned a new task'),
        'TASK_ASSIGNED'
      );
      expect(mailService.sendTaskAssignedEmail).toHaveBeenCalled();
    });
  });

  describe('updateTask', () => {
    it('should throw an error if the task is already COMPLETED', async () => {
      (taskRepository.findById as jest.Mock).mockResolvedValue({
        id: 'task-1',
        status: 'COMPLETED',
        assignedUserId: 'emp-1',
      });

      await expect(
        taskService.updateTask(
          'task-1',
          { title: 'New Title' },
          { id: 'admin-1', role: 'ADMIN' }
        )
      ).rejects.toThrow('Completed tasks cannot be modified');
    });

    it('should throw an error if an employee tries to access or update someone else\'s task', async () => {
      (taskRepository.findById as jest.Mock).mockResolvedValue({
        id: 'task-1',
        status: 'PENDING',
        assignedUserId: 'emp-2',
      });

      await expect(
        taskService.updateTask(
          'task-1',
          { status: 'IN_PROGRESS' },
          { id: 'emp-1', role: 'EMPLOYEE' }
        )
      ).rejects.toThrow('Access denied');
    });
  });
});
