import React from 'react';
import { cn } from '@/lib/utils';

interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: 1 | 2 | 3 | 4 | 6 | 8 | 12;
  align?: 'start' | 'center' | 'end' | 'stretch';
}
export function Stack({ gap = 4, align = 'stretch', className, children, ...props }: StackProps) {
  const gaps: Record<number, string> = { 1: '0.25rem', 2: '0.5rem', 3: '0.75rem', 4: '1rem', 6: '1.5rem', 8: '2rem', 12: '3rem' };
  return (
    <div className={cn('flex flex-col', className)} style={{ gap: gaps[gap], alignItems: align }} {...props}>
      {children}
    </div>
  );
}

interface ClusterProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: 1 | 2 | 3 | 4 | 6 | 8;
  justify?: 'start' | 'center' | 'end' | 'between';
}
export function Cluster({ gap = 3, justify = 'start', className, children, ...props }: ClusterProps) {
  const gaps: Record<number, string> = { 1: '0.25rem', 2: '0.5rem', 3: '0.75rem', 4: '1rem', 6: '1.5rem', 8: '2rem' };
  const justifyMap = { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between' };
  return (
    <div className={cn('flex flex-wrap', className)} style={{ gap: gaps[gap], justifyContent: justifyMap[justify] }} {...props}>
      {children}
    </div>
  );
}

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}
export function Container({ size = 'lg', className, children, ...props }: ContainerProps) {
  const maxWidths = { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' };
  return (
    <div className={cn('mx-auto px-4 sm:px-6 lg:px-8', className)} style={{ maxWidth: maxWidths[size] }} {...props}>
      {children}
    </div>
  );
}

export function Section({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn('py-8 md:py-12', className)} {...props}>
      {children}
    </section>
  );
}
