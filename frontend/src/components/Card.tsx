import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glass?: boolean;
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  glass = false,
  hoverEffect = false,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`
        rounded-xl p-5 border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 transition-all duration-200
        ${glass ? 'glass' : ''}
        ${hoverEffect ? 'hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-none hover:border-slate-300 dark:hover:border-slate-700/80 hover:-translate-y-0.5' : 'shadow-sm'}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};
