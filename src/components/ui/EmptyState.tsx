import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export default function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-fg/[0.07] bg-fg/[0.018] px-6 py-16 text-center sm:py-20',
        className,
      )}
    >
      <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-fg/10 bg-fg/[0.045] text-fg/60 ">
        <Icon className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <h3 className="relative text-lg font-bold tracking-tight text-fg">{title}</h3>
      <p className="relative mt-2 max-w-md text-sm leading-relaxed text-fg/55">{description}</p>
      {action && <div className="relative mt-6">{action}</div>}
    </div>
  );
}
