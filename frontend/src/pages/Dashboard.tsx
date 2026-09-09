import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../app/store';
import { getDashboardStats } from '../services/taskService';
import { Card } from '../components/Card';
import { DashboardSkeleton } from '../components/Skeleton';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  UsersIcon,
  ClipboardDocumentIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ChevronRightIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';

export const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { stats, isLoading } = useSelector((state: RootState) => state.task);

  useEffect(() => {
    dispatch(getDashboardStats());
  }, [dispatch]);

  const fallbackStats = {
    totalEmployees: 5,
    totalTasks: 12,
    completedTasks: 8,
    pendingTasks: 4,
    myTasks: 12,
    completed: 8,
    pending: 4,
    overdue: 0,
    upcomingDue: [],
    recentTasks: [],
    recentEmployees: [],
    charts: {
      tasksByStatus: [
        { status: 'COMPLETED', count: 8 },
        { status: 'PENDING', count: 3 },
        { status: 'IN_PROGRESS', count: 1 },
      ],
      tasksByPriority: [
        { priority: 'LOW', count: 2 },
        { priority: 'MEDIUM', count: 6 },
        { priority: 'HIGH', count: 3 },
        { priority: 'URGENT', count: 1 },
      ],
      employeePerformance: [],
    },
  };

  if (isLoading && !stats) {
    return <DashboardSkeleton />;
  }

  const effectiveStats = stats || fallbackStats;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
  };

  if (user?.role !== 'EMPLOYEE') {
    // ----------------------------------------------------
    // ADMIN DASHBOARD VIEW
    // ----------------------------------------------------
    const {
      totalEmployees,
      totalTasks,
      completedTasks,
      pendingTasks,
      recentTasks = [],
      recentEmployees = [],
      charts = {},
    } = effectiveStats;

    const tasksByStatus = charts.tasksByStatus || [];
    const tasksByPriority = charts.tasksByPriority || [];
    const employeePerformance = charts.employeePerformance || [];

    // Calculate status counts
    const statusCounts = {
      PENDING: tasksByStatus.find((t: any) => t.status === 'PENDING')?.count || 0,
      IN_PROGRESS: tasksByStatus.find((t: any) => t.status === 'IN_PROGRESS')?.count || 0,
      COMPLETED: tasksByStatus.find((t: any) => t.status === 'COMPLETED')?.count || 0,
      OVERDUE: tasksByStatus.find((t: any) => t.status === 'OVERDUE')?.count || 0,
    };

    // Calculate priority counts
    const priorityCounts = {
      LOW: tasksByPriority.find((t: any) => t.priority === 'LOW')?.count || 0,
      MEDIUM: tasksByPriority.find((t: any) => t.priority === 'MEDIUM')?.count || 0,
      HIGH: tasksByPriority.find((t: any) => t.priority === 'HIGH')?.count || 0,
      URGENT: tasksByPriority.find((t: any) => t.priority === 'URGENT')?.count || 0,
    };

    const maxPriorityVal = Math.max(priorityCounts.LOW, priorityCounts.MEDIUM, priorityCounts.HIGH, priorityCounts.URGENT, 1);

    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-6"
      >
        {/* Welcome Section */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            System Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Welcome back, admin. Here is the operational summary for today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <motion.div variants={itemVariants}>
            <Card hoverEffect className="flex items-center gap-4 bg-gradient-to-br from-indigo-500/5 to-transparent">
              <div className="p-3.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                <UsersIcon className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Total Employees
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">
                  {totalEmployees}
                </span>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card hoverEffect className="flex items-center gap-4 bg-gradient-to-br from-primary-500/5 to-transparent">
              <div className="p-3.5 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-2xl">
                <ClipboardDocumentIcon className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Total Tasks
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">
                  {totalTasks}
                </span>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card hoverEffect className="flex items-center gap-4 bg-gradient-to-br from-emerald-500/5 to-transparent">
              <div className="p-3.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                <CheckCircleIcon className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Completed Tasks
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">
                  {completedTasks}
                </span>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card hoverEffect className="flex items-center gap-4 bg-gradient-to-br from-yellow-500/5 to-transparent">
              <div className="p-3.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-2xl">
                <ClockIcon className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Pending Tasks
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">
                  {pendingTasks}
                </span>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Status Chart Card */}
          <motion.div variants={itemVariants} className="lg:col-span-1">
            <Card className="h-full flex flex-col justify-between">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                Tasks by Status
              </h3>
              <div className="flex flex-col gap-4 py-2">
                {[
                  { label: 'Pending', count: statusCounts.PENDING, color: 'bg-yellow-400' },
                  { label: 'In Progress', count: statusCounts.IN_PROGRESS, color: 'bg-indigo-500' },
                  { label: 'Completed', count: statusCounts.COMPLETED, color: 'bg-emerald-500' },
                  { label: 'Overdue', count: statusCounts.OVERDUE, color: 'bg-rose-505 bg-red-500' },
                ].map((status, index) => {
                  const percent = totalTasks > 0 ? (status.count / totalTasks) * 100 : 0;
                  return (
                    <div key={index} className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <span>{status.label}</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {status.count} ({percent.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${status.color} rounded-full`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* Priority Chart Card */}
          <motion.div variants={itemVariants} className="lg:col-span-1">
            <Card className="h-full flex flex-col justify-between">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                Tasks by Priority
              </h3>
              <div className="flex items-end justify-between h-48 px-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                {[
                  { label: 'Low', count: priorityCounts.LOW, color: 'bg-green-500' },
                  { label: 'Medium', count: priorityCounts.MEDIUM, color: 'bg-blue-500' },
                  { label: 'High', count: priorityCounts.HIGH, color: 'bg-orange-500' },
                  { label: 'Urgent', count: priorityCounts.URGENT, color: 'bg-red-500' },
                ].map((pri, index) => {
                  const heightPercent = (pri.count / maxPriorityVal) * 100;
                  return (
                    <div key={index} className="flex flex-col items-center gap-2 w-10">
                      <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
                        {pri.count}
                      </span>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-t-lg h-28 relative flex items-end">
                        <div
                          className={`w-full ${pri.color} rounded-t-lg transition-all duration-500`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase">
                        {pri.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* Employee Performance Chart Card */}
          <motion.div variants={itemVariants} className="lg:col-span-1">
            <Card className="h-full flex flex-col justify-between">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Top Employee Performance
                </h3>
              </div>
              <div className="flex flex-col gap-3.5 max-h-56 overflow-y-auto pr-1">
                {employeePerformance.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No performance logs found</p>
                ) : (
                  employeePerformance
                    .slice()
                    .sort((a: any, b: any) => b.performanceRatio - a.performanceRatio)
                    .slice(0, 4)
                    .map((emp: any, index: number) => (
                      <div key={index} className="flex flex-col gap-1 text-xs">
                        <div className="flex justify-between font-bold text-slate-700 dark:text-slate-350">
                          <span>{emp.name}</span>
                          <span>
                            {emp.completedTasks}/{emp.totalTasks} tasks ({emp.performanceRatio.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full"
                            style={{ width: `${emp.performanceRatio}%` }}
                          />
                        </div>
                      </div>
                    ))
                )}
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Recent Section Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Tasks */}
          <motion.div variants={itemVariants}>
            <Card className="h-full flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Recent Tasks
                </h3>
                <Link
                  to="/tasks"
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-0.5"
                >
                  View All <ChevronRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
                {recentTasks.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">No tasks created yet</div>
                ) : (
                  recentTasks.map((t: any) => (
                    <div key={t.id} className="py-3 flex items-center justify-between text-xs hover:bg-slate-50/20 dark:hover:bg-slate-850/10 px-2 rounded-lg">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{t.title}</span>
                        <span className="text-[10px] text-slate-400">
                          Assignee: {t.assignedUser?.name || 'Unassigned'}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800">
                        {t.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </motion.div>

          {/* Recent Employees */}
          <motion.div variants={itemVariants}>
            <Card className="h-full flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Recent Employees
                </h3>
                <Link
                  to="/employees"
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-0.5"
                >
                  View All <ChevronRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
                {recentEmployees.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">No employees added yet</div>
                ) : (
                  recentEmployees.map((e: any) => (
                    <div key={e.id} className="py-3 flex items-center justify-between text-xs hover:bg-slate-50/20 dark:hover:bg-slate-850/10 px-2 rounded-lg">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{e.name}</span>
                        <span className="text-[10px] text-slate-400">{e.email}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold">{e.department || 'N/A'}</span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    );
  } else {
    // ----------------------------------------------------
    // EMPLOYEE DASHBOARD VIEW
    // ----------------------------------------------------
    const {
      myTasks,
      completed,
      pending,
      overdue,
      upcomingDue = [],
      recentTasks = [],
    } = effectiveStats;

    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-6"
      >
        {/* Welcome Block */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            My Workspace
          </h1>
          <p className="text-sm text-slate-500">
            Hello {user?.name}. Here is your task tracking schedule for today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <motion.div variants={itemVariants}>
            <Card hoverEffect className="flex items-center gap-4 bg-gradient-to-br from-indigo-500/5 to-transparent">
              <div className="p-3.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                <ClipboardDocumentIcon className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  My Tasks
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">{myTasks}</span>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card hoverEffect className="flex items-center gap-4 bg-gradient-to-br from-emerald-500/5 to-transparent">
              <div className="p-3.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                <CheckCircleIcon className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Completed
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">{completed}</span>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card hoverEffect className="flex items-center gap-4 bg-gradient-to-br from-yellow-500/5 to-transparent">
              <div className="p-3.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-2xl">
                <ClockIcon className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Pending
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">{pending}</span>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card hoverEffect className="flex items-center gap-4 bg-gradient-to-br from-red-500/5 to-transparent">
              <div className="p-3.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl">
                <ExclamationTriangleIcon className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Overdue
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100">{overdue}</span>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Content list panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming deadlines */}
          <motion.div variants={itemVariants}>
            <Card className="h-full flex flex-col justify-between">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <CalendarDaysIcon className="w-5 h-5 text-red-500" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Upcoming Due (Due in next 3 days)
                </h3>
              </div>
              <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
                {upcomingDue.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">
                    No urgent upcoming deadlines!
                  </div>
                ) : (
                  upcomingDue.map((t: any) => (
                    <div key={t.id} className="py-3 flex items-center justify-between text-xs hover:bg-slate-50/20 dark:hover:bg-slate-850/10 px-2 rounded-lg">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{t.title}</span>
                      <span className="font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-955/20 px-2 py-0.5 rounded">
                        Due: {new Date(t.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </motion.div>

          {/* Recent Activity */}
          <motion.div variants={itemVariants}>
            <Card className="h-full flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Recent Tasks Assigned
                </h3>
                <Link
                  to="/tasks"
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-0.5"
                >
                  View All <ChevronRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
                {recentTasks.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">No tasks assigned yet</div>
                ) : (
                  recentTasks.map((t: any) => (
                    <div key={t.id} className="py-3 flex items-center justify-between text-xs hover:bg-slate-50/20 dark:hover:bg-slate-850/10 px-2 rounded-lg">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{t.title}</span>
                        <span className="text-[10px] text-slate-450">
                          Priority: <span className="font-bold capitalize">{t.priority.toLowerCase()}</span>
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800">
                        {t.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    );
  }
};
