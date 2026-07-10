import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../app/store';
import {
  getCompletedReport,
  getPendingReport,
  getEmployeeReport,
  exportReportCSV,
  exportReportExcel,
} from '../services/reportService';
import { Table, Column } from '../components/Table';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Alert } from '../components/Alert';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  CheckCircleIcon,
  ClockIcon,
  UserGroupIcon,
  DocumentArrowDownIcon,
} from '@heroicons/react/24/outline';

type TabType = 'completed' | 'pending' | 'employee';

export const Reports: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { completedTasks, pendingTasks, employeeWiseTasks, isLoading, error } = useSelector(
    (state: RootState) => state.report
  );

  const [activeTab, setActiveTab] = useState<TabType>('completed');
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // Load report data based on active tab selection
  useEffect(() => {
    if (activeTab === 'completed') {
      dispatch(getCompletedReport());
    } else if (activeTab === 'pending') {
      dispatch(getPendingReport());
    } else if (activeTab === 'employee') {
      dispatch(getEmployeeReport());
    }
  }, [dispatch, activeTab]);

  const handleExportCSV = async () => {
    try {
      setIsExportingCSV(true);
      await dispatch(exportReportCSV(activeTab));
      toast.success('CSV Report exported successfully!');
    } catch (err: any) {
      toast.error('Failed to export CSV report');
    } finally {
      setIsExportingCSV(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      setIsExportingExcel(true);
      await dispatch(exportReportExcel(activeTab));
      toast.success('Excel Report exported successfully!');
    } catch (err: any) {
      toast.error('Failed to export Excel report');
    } finally {
      setIsExportingExcel(false);
    }
  };

  // 1. Column templates for Completed & Pending lists
  const taskColumns: Column<any>[] = [
    {
      header: 'Task Title',
      key: 'title',
      render: (row) => <span className="font-bold text-slate-800 dark:text-slate-100">{row.title}</span>,
    },
    {
      header: 'Priority',
      key: 'priority',
      render: (row) => {
        const colors = {
          LOW: 'bg-green-100 text-green-800 dark:bg-green-950/30 dark:text-green-450',
          MEDIUM: 'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-450',
          HIGH: 'bg-orange-100 text-orange-800 dark:bg-orange-955/20 dark:text-orange-450',
          URGENT: 'bg-red-100 text-red-800 dark:bg-red-955/20 dark:text-red-450',
        };
        return (
          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${colors[row.priority as keyof typeof colors]}`}>
            {row.priority}
          </span>
        );
      },
    },
    {
      header: 'Assignee',
      key: 'assignedUser',
      render: (row) => (
        <span className="font-semibold text-slate-700 dark:text-slate-350">
          {row.assignedUser?.name || 'Unassigned'}
        </span>
      ),
    },
    {
      header: 'Department',
      key: 'department',
      render: (row) => (
        <span className="text-slate-500 dark:text-slate-400">{row.assignedUser?.department || 'N/A'}</span>
      ),
    },
    {
      header: activeTab === 'completed' ? 'Completed Date' : 'Due Date',
      key: activeTab === 'completed' ? 'updatedAt' : 'dueDate',
      render: (row) => (
        <span className="text-xs text-slate-450">
          {new Date(activeTab === 'completed' ? row.updatedAt : row.dueDate).toLocaleDateString()}
        </span>
      ),
    },
  ];

  // 2. Column templates for Employee summaries
  const employeeColumns: Column<any>[] = [
    {
      header: 'Employee Name',
      key: 'name',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-800 dark:text-slate-100">{row.name}</span>
          <span className="text-xs text-slate-400 truncate max-w-[150px]">{row.email}</span>
        </div>
      ),
    },
    {
      header: 'Department',
      key: 'department',
    },
    {
      header: 'Designation',
      key: 'designation',
    },
    {
      header: 'Tasks Allocated',
      key: 'total',
      render: (row) => (
        <span className="font-bold text-slate-700 dark:text-slate-300">{row.stats.total}</span>
      ),
    },
    {
      header: 'Completed',
      key: 'completed',
      render: (row) => (
        <span className="font-bold text-emerald-600 dark:text-emerald-450">{row.stats.completed}</span>
      ),
    },
    {
      header: 'Pending',
      key: 'pending',
      render: (row) => (
        <span className="font-bold text-yellow-600 dark:text-yellow-450">{row.stats.pending}</span>
      ),
    },
    {
      header: 'Overdue',
      key: 'overdue',
      render: (row) => (
        <span className="font-bold text-red-600 dark:text-red-450">{row.stats.overdue}</span>
      ),
    },
  ];

  const tabs = [
    { id: 'completed', name: 'Completed Tasks', icon: CheckCircleIcon },
    { id: 'pending', name: 'Pending & Overdue', icon: ClockIcon },
    { id: 'employee', name: 'Employee-wise Summary', icon: UserGroupIcon },
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            Operational Reports
          </h1>
          <p className="text-sm text-slate-500">
            Generate and export structured reports on task completion metrics and workload distribution.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<DocumentArrowDownIcon className="w-4.5 h-4.5" />}
            onClick={handleExportCSV}
            isLoading={isExportingCSV}
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<DocumentArrowDownIcon className="w-4.5 h-4.5" />}
            onClick={handleExportExcel}
            isLoading={isExportingExcel}
          >
            Export Excel
          </Button>
        </div>
      </div>

      {/* Tabs list navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1.5 overflow-x-auto pb-px">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center gap-2.5 px-5 py-3 text-sm font-semibold border-b-2 transition-all flex-shrink-0 cursor-pointer
                ${
                  isActive
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400 dark:border-primary-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }
              `}
            >
              <tab.icon className="w-4.5 h-4.5" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Details Box */}
      {error && <Alert type="error" message={error} />}

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeTab === 'completed' && (
          <Table
            columns={taskColumns}
            data={completedTasks}
            isLoading={isLoading}
            emptyStateMessage="No completed tasks found."
          />
        )}

        {activeTab === 'pending' && (
          <Table
            columns={taskColumns}
            data={pendingTasks}
            isLoading={isLoading}
            emptyStateMessage="No pending tasks found."
          />
        )}

        {activeTab === 'employee' && (
          <Table
            columns={employeeColumns}
            data={employeeWiseTasks}
            isLoading={isLoading}
            emptyStateMessage="No employee records allocated."
          />
        )}
      </motion.div>
    </div>
  );
};
export default Reports;
