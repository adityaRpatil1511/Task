import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', variant = 'rect' }) => {
  const baseStyle = 'bg-slate-200 dark:bg-slate-800 animate-pulse';

  const variants = {
    text: 'h-4 w-full rounded',
    rect: 'h-12 w-full rounded-xl',
    circle: 'h-10 w-10 rounded-full',
  };

  return <div className={`${baseStyle} ${variants[variant]} ${className}`} />;
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 w-full p-1 fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-white dark:bg-slate-900 flex flex-col gap-2.5">
            <Skeleton variant="text" className="w-1/3 h-3" />
            <Skeleton variant="rect" className="w-2/3 h-8" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-white dark:bg-slate-900 flex flex-col gap-4">
          <Skeleton variant="text" className="w-1/4 h-4" />
          <Skeleton variant="rect" className="h-56" />
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-white dark:bg-slate-900 flex flex-col gap-4">
          <Skeleton variant="text" className="w-1/3 h-4" />
          <Skeleton variant="rect" className="h-56" />
        </div>
      </div>
    </div>
  );
};
