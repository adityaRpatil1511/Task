import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { EnvelopeIcon, LockClosedIcon, UserIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const registerSchema = z.zod({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/\d/, 'Password must contain at least one number'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  role: z.enum(['ADMIN', 'EMPLOYEE']),
  department: z.string().optional(),
  designation: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RegisterForm = z.infer<typeof registerSchema>;

export const Register: React.FC = () => {
  const { register: registerAction } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register: formRegister,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'EMPLOYEE',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: RegisterForm) => {
    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      await registerAction(data);
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
      toast.error('Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const roleOptions = [
    { value: 'EMPLOYEE', label: 'Employee' },
    { value: 'ADMIN', label: 'Administrator' },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Create account</h2>
        <p className="text-sm text-slate-500">Join the Employee Task Management System.</p>
      </div>

      {errorMsg && <Alert type="error" message={errorMsg} />}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
        <Input
          label="Full Name"
          id="name"
          placeholder="John Doe"
          leftIcon={<UserIcon className="w-5 h-5" />}
          error={errors.name?.message}
          disabled={isSubmitting}
          {...formRegister('name')}
        />

        <Input
          label="Email Address"
          id="email"
          type="email"
          placeholder="name@company.com"
          leftIcon={<EnvelopeIcon className="w-5 h-5" />}
          error={errors.email?.message}
          disabled={isSubmitting}
          {...formRegister('email')}
        />

        <Select
          label="Select Account Role"
          id="role"
          options={roleOptions}
          error={errors.role?.message}
          disabled={isSubmitting}
          {...formRegister('role')}
        />

        {selectedRole === 'EMPLOYEE' && (
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Department"
              id="department"
              placeholder="e.g. Engineering"
              error={errors.department?.message}
              disabled={isSubmitting}
              {...formRegister('department')}
            />
            <Input
              label="Designation"
              id="designation"
              placeholder="e.g. Developer"
              error={errors.designation?.message}
              disabled={isSubmitting}
              {...formRegister('designation')}
            />
          </div>
        )}

        <Input
          label="Password"
          id="password"
          type="password"
          placeholder="••••••••"
          leftIcon={<LockClosedIcon className="w-5 h-5" />}
          error={errors.password?.message}
          disabled={isSubmitting}
          {...formRegister('password')}
        />

        <Input
          label="Confirm Password"
          id="confirmPassword"
          type="password"
          placeholder="••••••••"
          leftIcon={<LockClosedIcon className="w-5 h-5" />}
          error={errors.confirmPassword?.message}
          disabled={isSubmitting}
          {...formRegister('confirmPassword')}
        />

        <Button variant="primary" type="submit" isLoading={isSubmitting} className="w-full mt-2">
          Register
        </Button>
      </form>

      <div className="text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-primary-600 dark:text-primary-400 hover:underline"
        >
          Sign in here
        </Link>
      </div>
    </div>
  );
};
import * as zNamespace from 'zod';
const z = zNamespace;
