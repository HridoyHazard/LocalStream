import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  statValue?: string | number;
  statLabel?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * Page opener. The title is set as a theatrical title card; the count sits on
 * the title's baseline so it reads as part of the name ("Movies 1,284 films").
 */
export default function PageHeader({
  eyebrow,
  title,
  description,
  statValue,
  statLabel,
  children,
  className,
}: PageHeaderProps) {
  return (
    <section className={cn('border-b border-fg/[0.08] bg-bg', className)}>
      <div className="container-page py-8 sm:py-11">
        <p className="eyebrow">{eyebrow}</p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <h1 className="hero-title text-fg">
            {title}
          </h1>
          {statValue !== undefined && (
            <p className="text-[0.82rem] font-semibold tabular-nums text-muted">
              <span className="text-fg/80">{statValue}</span> {(statLabel ?? 'Titles indexed').toLowerCase()}
            </p>
          )}
        </div>
        <p className="mt-4 max-w-[60ch] text-pretty text-[0.88rem] leading-relaxed text-muted">{description}</p>
        {children && <div className="mt-5">{children}</div>}
      </div>
    </section>
  );
}
