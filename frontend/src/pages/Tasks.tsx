import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../app/store';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  deleteAttachment,
  clearTaskDetail,
} from '../services/taskService';
import { getActiveEmployees } from '../services/employeeService';
import { Table, Column } from '../components/Table';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Modal } from '../components/Modal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { Alert } from '../components/Alert';
import { PRIORITIES, STATUSES } from '../constants';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  PlusIcon,
  TrashIcon,
  PencilIcon,
  DocumentArrowDownIcon,
  PaperClipIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const taskFormSchema = z.zod({
  title: z.string().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters'),
  description: z.string().min(1, 'Description is required'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  startDate: z.string().min(1, 'Start Date is required'),
  dueDate: z.string().min(1, 'Due Date is required'),
  assignedUserId: z.string().optional(),
}).refine(
  (data) => {
    const start = new Date(data.startDate);
    const due = new Date(data.dueDate);
    return due >= start;
  },
  {
    message: 'Due Date cannot be earlier than Start Date',
    path: ['dueDate'],
  }
);

type TaskFormInput = z.infer<typeof taskFormSchema>;

export const Tasks: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { tasks, taskDetail, isLoading, error, pagination } = useSelector(
    (state: RootState) => state.task
  );
  const { activeEmployees } = useSelector((state: RootState) => state.employee);

  // Filters State
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Modals UI state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // React Hook Form for task creation & update (Admin)
  const {
    register: registerForm,
    handleSubmit,
    setValue,
    reset,
    formState: { errors: formErrors },
  } = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      priority: 'MEDIUM',
    },
  });

  // Load Task List
  const fetchTaskList = useMemo(() => {
    return () => {
      dispatch(
        getTasks({
          search,
          status,
          priority,
          assignedUserId,
          page,
          limit: 8,
          sortBy,
          sortOrder,
        })
      );
    };
  }, [dispatch, search, status, priority, assignedUserId, page, sortBy, sortOrder]);

  useEffect(() => {
    fetchTaskList();
  }, [fetchTaskList]);

  // Load Employee lists for assignment dropdowns
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      dispatch(getActiveEmployees());
    }
  }, [dispatch, user]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleSort = (columnKey: string) => {
    const isAsc = sortBy === columnKey && sortOrder === 'asc';
    setSortBy(columnKey);
    setSortOrder(isAsc ? 'desc' : 'asc');
    setPage(1);
  };

  // Form Submission handles (Admin Create)
  const handleCreateTask = async (data: TaskFormInput) => {
    try {
      setIsSaving(true);
      setSubmitError(null);

      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('priority', data.priority);
      formData.append('startDate', data.startDate);
      formData.append('dueDate', data.dueDate);
      if (data.assignedUserId) {
        formData.append('assignedUserId', data.assignedUserId);
      }

      if (selectedFiles) {
        for (let i = 0; i < selectedFiles.length; i++) {
          formData.append('attachments', selectedFiles[i]);
        }
      }

      await dispatch(createTask(formData));
      toast.success('Task created successfully!');
      setIsCreateOpen(false);
      reset();
      setSelectedFiles(null);
      fetchTaskList();
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to create task');
      toast.error('Failed to create task');
    } finally {
      setIsSaving(false);
    }
  };

  // Edit Submission (Admin full edit / Employee status toggle only)
  const [employeeStatus, setEmployeeStatus] = useState('PENDING');
  const handleEditTask = async (data: TaskFormInput) => {
    if (!selectedTaskId) return;
    try {
      setIsSaving(true);
      setSubmitError(null);

      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('priority', data.priority);
      formData.append('startDate', data.startDate);
      formData.append('dueDate', data.dueDate);
      if (data.assignedUserId) {
        formData.append('assignedUserId', data.assignedUserId);
      }

      if (selectedFiles) {
        for (let i = 0; i < selectedFiles.length; i++) {
          formData.append('attachments', selectedFiles[i]);
        }
      }

      await dispatch(updateTask(selectedTaskId, formData));
      toast.success('Task updated successfully!');
      setIsEditOpen(false);
      setSelectedTaskId(null);
      setSelectedFiles(null);
      fetchTaskList();
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to update task');
      toast.error('Failed to update task');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEmployeeStatusUpdate = async () => {
    if (!selectedTaskId) return;
    try {
      setIsSaving(true);

      const formData = new FormData();
      formData.append('status', employeeStatus);

      if (selectedFiles) {
        for (let i = 0; i < selectedFiles.length; i++) {
          formData.append('attachments', selectedFiles[i]);
        }
      }

      await dispatch(updateTask(selectedTaskId, formData));
      toast.success('Status and attachments updated!');
      setIsEditOpen(false);
      setSelectedTaskId(null);
      setSelectedFiles(null);
      fetchTaskList();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update task');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Action
  const handleDeleteConfirm = async () => {
    if (!selectedTaskId) return;
    try {
      setIsSaving(true);
      await dispatch(deleteTask(selectedTaskId));
      toast.success('Task deleted successfully!');
      setIsDeleteOpen(false);
      setSelectedTaskId(null);
      fetchTaskList();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete task');
    } finally {
      setIsSaving(false);
    }
  };

  // Attachment delete inside task detail or edit views
  const handleAttachmentDelete = async (attachmentId: string) => {
    if (!taskDetail) return;
    if (confirm('Are you sure you want to remove this file attachment?')) {
      try {
        await dispatch(deleteAttachment(taskDetail.id, attachmentId));
        toast.success('Attachment deleted successfully!');
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete attachment');
      }
    }
  };

  const openCreateModal = () => {
    reset({
      title: '',
      description: '',
      priority: 'MEDIUM',
      startDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assignedUserId: '',
    });
    setSelectedFiles(null);
    setSubmitError(null);
    setIsCreateOpen(true);
  };

  const openEditModal = async (taskId: string) => {
    setSelectedTaskId(taskId);
    setSubmitError(null);
    setSelectedFiles(null);
    const task = await dispatch(getTaskById(taskId));

    if (user?.role === 'ADMIN') {
      setValue('title', task.title);
      setValue('description', task.description);
      setValue('priority', task.priority);
      setValue('startDate', new Date(task.startDate).toISOString().split('T')[0]);
      setValue('dueDate', new Date(task.dueDate).toISOString().split('T')[0]);
      setValue('assignedUserId', task.assignedUserId || '');
    } else {
      setEmployeeStatus(task.status);
    }
    setIsEditOpen(true);
  };

  const openViewModal = async (taskId: string) => {
    await dispatch(getTaskById(taskId));
    setIsViewOpen(true);
  };

  const closeViewModal = () => {
    setIsViewOpen(false);
    dispatch(clearTaskDetail());
  };

  const openDeleteModal = (taskId: string) => {
    setSelectedTaskId(taskId);
    setIsDeleteOpen(true);
  };

  // Build columns list for table
  const columns: Column<any>[] = [
    {
      header: 'Title & Description',
      key: 'title',
      sortable: true,
      render: (row) => (
        <div className="flex flex-col gap-1 max-w-xs sm:max-w-sm md:max-w-md overflow-hidden">
          <span className="font-bold text-slate-800 dark:text-slate-100 truncate">{row.title}</span>
          <span className="text-xs text-slate-400 truncate leading-relaxed">{row.description}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      sortable: true,
      render: (row) => {
        const matchingStatus = STATUSES.find((s) => s.value === row.status);
        return (
          <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${matchingStatus?.color || 'bg-slate-100 text-slate-800'}`}>
            {matchingStatus?.label || row.status}
          </span>
        );
      },
    },
    {
      header: 'Priority',
      key: 'priority',
      sortable: true,
      render: (row) => {
        const matchingPriority = PRIORITIES.find((p) => p.value === row.priority);
        return (
          <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${matchingPriority?.color || 'bg-slate-100 text-slate-800'}`}>
            {matchingPriority?.label || row.priority}
          </span>
        );
      },
    },
    {
      header: 'Due Date',
      key: 'dueDate',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {new Date(row.dueDate).toLocaleDateString()}
        </span>
      ),
    },
  ];

  if (user?.role === 'ADMIN') {
    columns.splice(3, 0, {
      header: 'Assignee',
      key: 'assignedUser',
      render: (row) => (
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          {row.assignedUser?.name || 'Unassigned'}
        </span>
      ),
    });
  }

  columns.push({
    header: 'Actions',
    key: 'actions',
    render: (row) => (
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => openViewModal(row.id)}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
          title="View Details"
        >
          <EyeIcon className="w-4 h-4" />
        </button>
        {/* Guard: Employees can edit, admins can edit. But if task completed, NO editing allowed! */}
        <button
          onClick={() => openEditModal(row.id)}
          disabled={row.status === 'COMPLETED'}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
          title={row.status === 'COMPLETED' ? 'Completed task cannot be edited' : 'Edit Task'}
        >
          <PencilIcon className="w-4 h-4" />
        </button>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => openDeleteModal(row.id)}
            className="p-1.5 rounded-lg border border-red-200 dark:border-red-950 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            title="Delete Task"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        )}
      </div>
    ),
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            Tasks Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            {user?.role === 'ADMIN'
              ? 'Oversee, dispatch, and manage tasks across your teams.'
              : 'Review and manage your assigned tasks and update status progress.'}
          </p>
        </div>

        {user?.role === 'ADMIN' && (
          <Button
            variant="primary"
            leftIcon={<PlusIcon className="w-4.5 h-4.5" />}
            onClick={openCreateModal}
          >
            Create Task
          </Button>
        )}
      </div>

      {/* Filter Options Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm">
        {/* Search */}
        <Input
          placeholder="Search by title/desc..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          leftIcon={<MagnifyingGlassIcon className="w-4 h-4" />}
        />

        {/* Status Filter */}
        <Select
          options={[
            { value: '', label: 'All Statuses' },
            ...STATUSES.map((s) => ({ value: s.value, label: s.label })),
          ]}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        />

        {/* Priority Filter */}
        <Select
          options={[
            { value: '', label: 'All Priorities' },
            ...PRIORITIES.map((p) => ({ value: p.value, label: p.label })),
          ]}
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setPage(1);
          }}
        />

        {/* Assignee Filter (Admin only) */}
        {user?.role === 'ADMIN' ? (
          <Select
            options={[
              { value: '', label: 'All Employees' },
              ...activeEmployees.map((emp) => ({ value: emp.id, label: emp.name })),
            ]}
            value={assignedUserId}
            onChange={(e) => {
              setAssignedUserId(e.target.value);
              setPage(1);
            }}
          />
        ) : (
          <div className="hidden lg:block text-slate-400 text-xs px-2 flex items-center h-full">
            Filtered by self assignment
          </div>
        )}
      </div>

      {/* Table Data */}
      {error && <Alert type="error" message={error} />}

      <Table
        columns={columns}
        data={tasks}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={handlePageChange}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyStateMessage="No tasks found matching current filters."
      />

      {/* ========================================== */}
      {/* 1. CREATE TASK MODAL (ADMIN ONLY)          */}
      {/* ========================================== */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Task" size="lg">
        {submitError && <Alert type="error" message={submitError} className="mb-4" />}
        <form onSubmit={handleSubmit(handleCreateTask)} className="flex flex-col gap-4">
          <Input
            label="Task Title"
            id="title"
            placeholder="e.g. Implement API Gateway"
            error={formErrors.title?.message}
            {...registerForm('title')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Description
            </label>
            <textarea
              className="w-full rounded-lg border border-slate-300 dark:border-slate-800 px-4 py-2.5 text-sm bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 min-h-[100px] outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Provide a detailed write-up of deliverables, requirements, and links."
              {...registerForm('description')}
            />
            {formErrors.description && (
              <p className="text-xs text-red-500">{formErrors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Priority Scale"
              id="priority"
              options={PRIORITIES.map((p) => ({ value: p.value, label: p.label }))}
              error={formErrors.priority?.message}
              {...registerForm('priority')}
            />

            <Select
              label="Assign Employee"
              id="assignedUserId"
              options={[
                { value: '', label: 'Select Assignee (Optional)' },
                ...activeEmployees.map((emp) => ({ value: emp.id, label: emp.name })),
              ]}
              error={formErrors.assignedUserId?.message}
              {...registerForm('assignedUserId')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Start Date"
              id="startDate"
              type="date"
              error={formErrors.startDate?.message}
              {...registerForm('startDate')}
            />

            <Input
              label="Due Date"
              id="dueDate"
              type="date"
              error={formErrors.dueDate?.message}
              {...registerForm('dueDate')}
            />
          </div>

          {/* Attachment upload */}
          <div className="flex flex-col gap-1.5 border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-950/20">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <PaperClipIcon className="w-4 h-4" /> Add File Attachments (PDF, JPG, PNG - Max 5MB)
            </label>
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setSelectedFiles(e.target.files)}
              className="text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 dark:file:bg-primary-950/30 dark:file:text-primary-400 file:cursor-pointer cursor-pointer hover:file:bg-primary-100"
            />
          </div>

          <div className="flex justify-end gap-2.5 mt-2">
            <Button variant="outline" type="button" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSaving}>
              Save Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================== */}
      {/* 2. EDIT TASK MODAL                         */}
      {/* ========================================== */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modify Task Settings" size="lg">
        {submitError && <Alert type="error" message={submitError} className="mb-4" />}
        {user?.role === 'ADMIN' ? (
          // Admin edit view (full controls)
          <form onSubmit={handleSubmit(handleEditTask)} className="flex flex-col gap-4">
            <Input
              label="Task Title"
              id="edit-title"
              error={formErrors.title?.message}
              {...registerForm('title')}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Description
              </label>
              <textarea
                className="w-full rounded-lg border border-slate-300 dark:border-slate-800 px-4 py-2.5 text-sm bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 min-h-[100px] outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="..."
                {...registerForm('description')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Priority Scale"
                id="edit-priority"
                options={PRIORITIES.map((p) => ({ value: p.value, label: p.label }))}
                error={formErrors.priority?.message}
                {...registerForm('priority')}
              />

              <Select
                label="Assign Employee"
                id="edit-assignedUserId"
                options={[
                  { value: '', label: 'Select Assignee (Optional)' },
                  ...activeEmployees.map((emp) => ({ value: emp.id, label: emp.name })),
                ]}
                error={formErrors.assignedUserId?.message}
                {...registerForm('assignedUserId')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Start Date"
                id="edit-startDate"
                type="date"
                error={formErrors.startDate?.message}
                {...registerForm('startDate')}
              />

              <Input
                label="Due Date"
                id="edit-dueDate"
                type="date"
                error={formErrors.dueDate?.message}
                {...registerForm('dueDate')}
              />
            </div>

            {/* List current attachments */}
            {taskDetail && taskDetail.attachments.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-slate-500">Current Attachments</span>
                <div className="flex flex-wrap gap-2">
                  {taskDetail.attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between gap-3 text-xs bg-slate-100 dark:bg-slate-800/80 rounded-lg p-2.5 border border-slate-200 dark:border-slate-800"
                    >
                      <span className="truncate max-w-[150px] font-semibold">{att.fileName}</span>
                      <button
                        type="button"
                        onClick={() => handleAttachmentDelete(att.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5 border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-950/20">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <PaperClipIcon className="w-4 h-4" /> Upload New Attachments
              </label>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setSelectedFiles(e.target.files)}
                className="text-xs cursor-pointer text-slate-500"
              />
            </div>

            <div className="flex justify-end gap-2.5 mt-2">
              <Button variant="outline" type="button" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" isLoading={isSaving}>
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          // Employee edit view (status update + files addition)
          <div className="flex flex-col gap-5">
            <Select
              label="Update Task Progress Status"
              id="employee-status"
              options={[
                { value: 'PENDING', label: 'Pending' },
                { value: 'IN_PROGRESS', label: 'In Progress' },
                { value: 'COMPLETED', label: 'Mark Completed' },
              ]}
              value={employeeStatus}
              onChange={(e) => setEmployeeStatus(e.target.value)}
            />

            <div className="flex flex-col gap-1.5 border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-950/20">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <PaperClipIcon className="w-4 h-4" /> Add File Attachments
              </label>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setSelectedFiles(e.target.files)}
                className="text-xs cursor-pointer text-slate-500"
              />
            </div>

            <div className="flex justify-end gap-2.5">
              <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleEmployeeStatusUpdate} isLoading={isSaving}>
                Update Progress
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ========================================== */}
      {/* 3. VIEW TASK DETAILS MODAL                 */}
      {/* ========================================== */}
      <Modal isOpen={isViewOpen} onClose={closeViewModal} title="Task Detailed Review" size="lg">
        {taskDetail && (
          <div className="flex flex-col gap-5 text-sm text-slate-700 dark:text-slate-350">
            {/* Title Block */}
            <div className="flex flex-col gap-1 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-base font-black text-slate-900 dark:text-slate-100">
                {taskDetail.title}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${PRIORITIES.find((p) => p.value === taskDetail.priority)?.color}`}>
                  Priority: {taskDetail.priority}
                </span>
                <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${STATUSES.find((s) => s.value === taskDetail.status)?.color}`}>
                  Status: {taskDetail.status}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-450 uppercase tracking-wider">
                Description
              </span>
              <p className="leading-relaxed whitespace-pre-line">{taskDetail.description}</p>
            </div>

            {/* Meta dates and assignees */}
            <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-100 dark:border-slate-800 py-3 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase font-bold text-slate-450">Timeline</span>
                <span>
                  <strong>Start:</strong> {new Date(taskDetail.startDate).toLocaleDateString()}
                </span>
                <span>
                  <strong>Due:</strong> {new Date(taskDetail.dueDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase font-bold text-slate-450">Assignee</span>
                <span className="font-bold">{taskDetail.assignedUser?.name || 'Unassigned'}</span>
                <span className="text-slate-400">{taskDetail.assignedUser?.email || ''}</span>
              </div>
            </div>

            {/* Attachments list */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-slate-450 uppercase tracking-wider">
                File Attachments ({taskDetail.attachments.length})
              </span>
              {taskDetail.attachments.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No files attached to this task</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {taskDetail.attachments.map((att) => {
                    const downloadUrl = `http://localhost:5000/${att.filePath.replace(/\\/g, '/')}`;
                    return (
                      <div
                        key={att.id}
                        className="flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs"
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <PaperClipIcon className="w-4 h-4 text-slate-450 flex-shrink-0" />
                          <span className="font-semibold truncate max-w-[140px]">{att.fileName}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/30 rounded-lg"
                            title="Download Attachment"
                          >
                            <DocumentArrowDownIcon className="w-4.5 h-4.5" />
                          </a>
                          {taskDetail.status !== 'COMPLETED' && (
                            <button
                              onClick={() => handleAttachmentDelete(att.id)}
                              className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg"
                              title="Delete Attachment"
                            >
                              <XMarkIcon className="w-4.5 h-4.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end mt-2">
              <Button variant="outline" onClick={closeViewModal}>
                Close View
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ========================================== */}
      {/* 4. DELETE CONFIRMATION DIALOG             */}
      {/* ========================================== */}
      <ConfirmationDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Task Confirmation"
        message="Are you sure you want to permanently delete this task? This action will clean up associated data records and cannot be undone."
        isLoading={isSaving}
      />
    </div>
  );
};
export default Tasks;
