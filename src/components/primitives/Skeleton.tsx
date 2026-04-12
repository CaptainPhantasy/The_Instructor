import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: string | number;
  height?: string | number;
}

export function Skeleton({ variant = 'text', width, height, className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse bg-muted', {
        'h-4 rounded': variant === 'text',
        'rounded-full': variant === 'circular',
        'rounded-none': variant === 'rectangular',
        'rounded-lg': variant === 'rounded',
      }, className)}
      style={{ width, height }}
      {...props}
    />
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6 space-y-4">
      <div className="flex items-start justify-between">
        <Skeleton variant="circular" width={48} height={48} />
        <Skeleton variant="rounded" width={64} height={20} />
      </div>
      <Skeleton variant="text" className="h-6 w-3/4" />
      <Skeleton variant="rounded" className="h-2 w-full" />
      <Skeleton variant="rounded" className="h-8 w-full" />
    </div>
  );
}
