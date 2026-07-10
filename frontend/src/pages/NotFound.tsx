import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { QuestionMarkCircleIcon } from '@heroicons/react/24/outline';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <div className="text-center flex flex-col items-center gap-6 max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl shadow-xl fade-in">
        <QuestionMarkCircleIcon className="w-20 h-20 text-primary-500 animate-pulse" />
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-black text-slate-800 dark:text-slate-100">404</h1>
          <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200">Page Not Found</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            The page you are looking for does not exist or has been moved to another path.
          </p>
        </div>
        <Link to="/" className="w-full">
          <Button variant="primary" className="w-full">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};
