import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../app/store';
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeById,
  clearEmployeeDetail,
} from '../services/employeeService';
import { Table, Column } from '../components/Table';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Modal } from '../components/Modal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { Alert } from '../components/Alert';
import { DEPARTMENTS, DESIGNATIONS } from '../constants';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  PlusIcon,
  TrashIcon,
  PencilIcon,
  MagnifyingGlassIcon,
  UserPlusIcon,
} from '@heroicons/react/24/outline';

const employeeFormSchema = z.zod({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  role: z.enum(['ADMIN', 'EMPLOYEE']),
  department: z.string().optional(),
  designation: z.string().optional(),
  password: z
    .string()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => {
        if (!val) return true; // optional for edit
        return val.length >= 8 && /[a-z]/.test(val) && /[A-Z]/.test(val) && /\d/.test(val);
      },
      {
        message:
          'Password must be at least 8 characters and include uppercase, lowercase, and numeric characters',
      }
    ),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

type EmployeeFormInput = z.infer<typeof employeeFormSchema>;

export const Employees: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { employees, isLoading, error, pagination } = useSelector(
    (state: RootState) => state.employee
  );

  // Filters State
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Modal UI state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // React Hook Form
  const {
    register: formRegister,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors: formErrors },
  } = useForm<EmployeeFormInput>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: {
      role: 'EMPLOYEE',
      status: 'ACTIVE',
    },
  });

  const selectedRole = watch('role');

  const fetchEmployeesList = useMemo(() => {
    return () => {
      dispatch(
        getEmployees({
          search,
          department,
          designation,
          status,
          page,
          limit: 8,
          sortBy,
          sortOrder,
        })
      );
    };
  }, [dispatch, search, department, designation, status, page, sortBy, sortOrder]);

  useEffect(() => {
    fetchEmployeesList();
  }, [fetchEmployeesList]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleSort = (columnKey: string) => {
    const isAsc = sortBy === columnKey && sortOrder === 'asc';
    setSortBy(columnKey);
    setSortOrder(isAsc ? 'desc' : 'asc');
    setPage(1);
  };

  // Add Employee Form handler
  const handleAddSubmit = async (data: EmployeeFormInput) => {
    try {
      setIsSaving(true);
      setSubmitError(null);
      await dispatch(createEmployee(data));
      toast.success('Employee account added successfully!');
      setIsAddOpen(false);
      reset();
      fetchEmployeesList();
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to create employee');
      toast.error('Failed to create account');
    } finally {
      setIsSaving(false);
    }
  };

  // Edit Employee Form handler
  const handleEditSubmit = async (data: EmployeeFormInput) => {
    if (!selectedEmpId) return;
    try {
      setIsSaving(true);
      setSubmitError(null);
      await dispatch(updateEmployee(selectedEmpId, data));
      toast.success('Employee settings updated successfully!');
      setIsEditOpen(false);
      setSelectedEmpId(null);
      fetchEmployeesList();
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to update employee details');
      toast.error('Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Action
  const handleDeleteConfirm = async () => {
    if (!selectedEmpId) return;
    try {
      setIsSaving(true);
      await dispatch(deleteEmployee(selectedEmpId));
      toast.success('Employee deleted successfully!');
      setIsDeleteOpen(false);
      setSelectedEmpId(null);
      fetchEmployeesList();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete employee account.');
    } finally {
      setIsSaving(false);
    }
  };

  const openAddModal = () => {
    reset({
      name: '',
      email: '',
      role: 'EMPLOYEE',
      department: '',
      designation: '',
      password: '',
      status: 'ACTIVE',
    });
    setSubmitError(null);
    setIsAddOpen(true);
  };

  const openEditModal = async (id: string) => {
    setSelectedEmpId(id);
    setSubmitError(null);
    const emp = await dispatch(getEmployeeById(id));
    setValue('name', emp.name);
    setValue('email', emp.email);
    setValue('role', emp.role as 'ADMIN' | 'EMPLOYEE');
    setValue('department', emp.department || '');
    setValue('designation', emp.designation || '');
    setValue('status', emp.status as 'ACTIVE' | 'INACTIVE');
    setValue('password', ''); // clear password input field on load
    setIsEditOpen(true);
  };

  const openDeleteModal = (id: string) => {
    setSelectedEmpId(id);
    setIsDeleteOpen(true);
  };

  // Table Columns
  const columns: Column<any>[] = [
    {
      header: 'Full Name',
      key: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-800 dark:text-slate-100">{row.name}</span>
          <span className="text-xs text-slate-400 capitalize">{row.role.toLowerCase()}</span>
        </div>
      ),
    },
    {
      header: 'Email',
      key: 'email',
      sortable: true,
    },
    {
      header: 'Department',
      key: 'department',
      sortable: true,
      render: (row) => (
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          {row.department || 'N/A'}
        </span>
      ),
    },
    {
      header: 'Designation',
      key: 'designation',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {row.designation || 'N/A'}
        </span>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      sortable: true,
      render: (row) => {
        const isActive = row.status === 'ACTIVE';
        return (
          <span
            className={`
              px-2.5 py-1 text-xs font-semibold rounded-lg
              ${isActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-450' : 'bg-rose-100 text-rose-800 dark:bg-rose-955/20 dark:text-rose-450'}
            `}
          >
            {row.status}
          </span>
        );
      },
    },
    {
      header: 'Joined Date',
      key: 'createdAt',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-slate-450">
          {new Date(row.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => openEditModal(row.id)}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
            title="Edit settings"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteModal(row.id)}
            className="p-1.5 rounded-lg border border-red-205 text-red-600 hover:bg-red-50 dark:hover:bg-red-955/20 transition-colors"
            title="Delete Account"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            Employee Administration
          </h1>
          <p className="text-sm text-slate-500">
            Create, audit, and manage user accounts and system credentials.
          </p>
        </div>

        <Button variant="primary" leftIcon={<UserPlusIcon className="w-4.5 h-4.5" />} onClick={openAddModal}>
          Add Employee
        </Button>
      </div>

      {/* Filters Box */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm">
        <Input
          placeholder="Search by name/email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          leftIcon={<MagnifyingGlassIcon className="w-4 h-4" />}
        />

        <Select
          options={[{ value: '', label: 'All Departments' }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))]}
          value={department}
          onChange={(e) => {
            setDepartment(e.target.value);
            setPage(1);
          }}
        />

        <Select
          options={[{ value: '', label: 'All Designations' }, ...DESIGNATIONS.map((d) => ({ value: d, label: d }))]}
          value={designation}
          onChange={(e) => {
            setDesignation(e.target.value);
            setPage(1);
          }}
        />

        <Select
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'ACTIVE', label: 'Active' },
            { value: 'INACTIVE', label: 'Inactive' },
          ]}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {/* Table grid */}
      {error && <Alert type="error" message={error} />}

      <Table
        columns={columns}
        data={employees}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={handlePageChange}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyStateMessage="No employee accounts match the query criteria."
      />

      {/* ========================================== */}
      {/* 1. ADD EMPLOYEE MODAL                      */}
      {/* ========================================== */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Register New Account" size="md">
        {submitError && <Alert type="error" message={submitError} className="mb-4" />}
        <form onSubmit={handleSubmit(handleAddSubmit)} className="flex flex-col gap-4">
          <Input
            label="Full Name"
            id="add-name"
            placeholder="John Doe"
            error={formErrors.name?.message}
            {...formRegister('name')}
          />

          <Input
            label="Email Address"
            id="add-email"
            type="email"
            placeholder="john.doe@company.com"
            error={formErrors.email?.message}
            {...formRegister('email')}
          />

          <Select
            label="System Account Role"
            id="add-role"
            options={[
              { value: 'EMPLOYEE', label: 'Employee' },
              { value: 'ADMIN', label: 'Administrator' },
            ]}
            error={formErrors.role?.message}
            {...formRegister('role')}
          />

          {selectedRole === 'EMPLOYEE' && (
            <div className="grid grid-cols-2 gap-3.5">
              <Select
                label="Department"
                id="add-department"
                placeholder="Select Department"
                options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
                error={formErrors.department?.message}
                {...formRegister('department')}
              />

              <Select
                label="Designation"
                id="add-designation"
                placeholder="Select Designation"
                options={DESIGNATIONS.map((d) => ({ value: d, label: d }))}
                error={formErrors.designation?.message}
                {...formRegister('designation')}
              />
            </div>
          )}

          <Input
            label="Initial Account Password"
            id="add-password"
            type="password"
            placeholder="Min 8 chars, 1 Upper, 1 Lower, 1 Num"
            error={formErrors.password?.message}
            {...formRegister('password')}
          />

          <div className="flex justify-end gap-2.5 mt-2">
            <Button variant="outline" type="button" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSaving}>
              Register User
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================== */}
      {/* 2. EDIT EMPLOYEE MODAL                     */}
      {/* ========================================== */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Audit Employee Account" size="md">
        {submitError && <Alert type="error" message={submitError} className="mb-4" />}
        <form onSubmit={handleSubmit(handleEditSubmit)} className="flex flex-col gap-4">
          <Input
            label="Full Name"
            id="edit-name"
            error={formErrors.name?.message}
            {...formRegister('name')}
          />

          <Input
            label="Email Address"
            id="edit-email"
            type="email"
            error={formErrors.email?.message}
            {...formRegister('email')}
          />

          <Select
            label="System Account Role"
            id="edit-role"
            options={[
              { value: 'EMPLOYEE', label: 'Employee' },
              { value: 'ADMIN', label: 'Administrator' },
            ]}
            error={formErrors.role?.message}
            {...formRegister('role')}
          />

          {selectedRole === 'EMPLOYEE' && (
            <div className="grid grid-cols-2 gap-3.5">
              <Select
                label="Department"
                id="edit-department"
                options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
                error={formErrors.department?.message}
                {...formRegister('department')}
              />

              <Select
                label="Designation"
                id="edit-designation"
                options={DESIGNATIONS.map((d) => ({ value: d, label: d }))}
                error={formErrors.designation?.message}
                {...formRegister('designation')}
              />
            </div>
          )}

          <Select
            label="Operational Account Status"
            id="edit-status"
            options={[
              { value: 'ACTIVE', label: 'Active (Unlocked)' },
              { value: 'INACTIVE', label: 'Inactive (Locked/Suspended)' },
            ]}
            error={formErrors.status?.message}
            {...formRegister('status')}
          />

          <Input
            label="Reset Password (Optional)"
            id="edit-password"
            type="password"
            placeholder="Leave blank to keep existing password"
            error={formErrors.password?.message}
            {...formRegister('password')}
          />

          <div className="flex justify-end gap-2.5 mt-2">
            <Button variant="outline" type="button" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSaving}>
              Save Updates
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================== */}
      {/* 3. DELETE DIALOG                           */}
      {/* ========================================== */}
      <ConfirmationDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Account Confirmation"
        message="Are you sure you want to permanently delete this user account? All task assignments linked to this employee will remain but will be marked as unassigned. This operation cannot be reverted."
        isLoading={isSaving}
      />
    </div>
  );
};
export default Employees;
