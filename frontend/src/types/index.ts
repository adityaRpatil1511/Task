export interface Role {
  id: string;
  name: 'ADMIN' | 'EMPLOYEE';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
  department?: string;
  designation?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export interface Attachment {
  id: string;
  taskId: string;
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';
  startDate: string;
  dueDate: string;
  assignedUserId: string | null;
  assignedUser?: Pick<User, 'id' | 'name' | 'email' | 'department' | 'designation'> | null;
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'TASK_ASSIGNED' | 'TASK_DUE_TOMORROW' | 'TASK_COMPLETED';
  isRead: boolean;
  createdAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  error: string | null;
  rememberMe: boolean;
}

export interface TaskState {
  tasks: Task[];
  taskDetail: Task | null;
  isLoading: boolean;
  error: string | null;
  pagination: Pagination | null;
  stats: any | null; // dashboard stats
}

export interface EmployeeState {
  employees: User[];
  activeEmployees: Pick<User, 'id' | 'name' | 'email' | 'department' | 'designation'>[];
  employeeDetail: User | null;
  isLoading: boolean;
  error: string | null;
  pagination: Pagination | null;
}

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

export interface ReportState {
  completedTasks: Task[];
  pendingTasks: Task[];
  employeeWiseTasks: any[];
  isLoading: boolean;
  error: string | null;
}
