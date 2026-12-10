'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronRight,
  Film,
  Home,
  LayoutGrid,
  Loader2,
  RefreshCw,
  Search,
  Tv,
  X,
} from 'lucide-react';
import type { StatsResponse } from '@/lib/media/types';
import { apiPost } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { buildNavGroups } from '@/components/layout/nav-groups';
import { useBodyScrollLock } from '@/lib/use-body-scroll-lock';
import { cn } from '@/lib/utils';

export default function MobileNav() {
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { data, loading, refresh } = useApi<StatsResponse>('/api/stats');
  const groups = useMemo(() => buildNavGroups(data), [data]);
  const online = Boolean(data) && data?.server?.reachable !== false;
  const statusPending = loading || (Boolean(data) && data?.server?.reachable == null);
  const scanning = Boolean(data?.scan?.running) || syncing;
  const stats = data?.stats;

  useBodyScrollLock(sheetOpen);

  // Settle the status label if the first stats response raced the probe.
  useEffect(() => {
    if (!data || data.server?.reachable != null) return;
    const timer = window.setTimeout(() => void refresh(), 2800);
    return () => window.clearTimeout(timer);
  }, [data, refresh]);

  useEffect(() => {
    setSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheetOpen]);

  const scanLibrary = useCallback(async () => {
    if (scanning) return;
    setSyncing(true);
    try {
      const result = await apiPost<{ started: boolean }>('/api/scan');
      setNotice(result.started ? 'Library scan started.' : 'A scan is already running.');
      await refresh();
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : 'The scan could not be started.');
    } finally {
      window.setTimeout(() => setSyncing(false), 800);
    }
  }, [refresh, scanning]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const otherActive = !isActive('/') && !isActive('/movies') && !isActive('/series');

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+12px)] z-40 mx-auto w-[calc(100%-2rem)] max-w-sm md:hidden"
      >
        <div className="flex items-center justify-around rounded-sm border border-fg/15 bg-surface/80 p-1.5  ring-1 ring-black/40  ">
          <BottomTab href="/" label="Home" icon={Home} active={isActive('/')} />
          <BottomTab href="/movies" label="Movies" icon={Film} active={isActive('/movies')} />
          <BottomTab href="/series" label="Series" icon={Tv} active={isActive('/series')} />

          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className={cn(
              'relative flex flex-col items-center justify-center rounded-sm px-3.5 py-1.5 transition-all duration-200 active:scale-90',
              sheetOpen || otherActive ? 'bg-fg/[0.12] text-fg ' : 'text-muted hover:text-fg',
            )}
            aria-expanded={sheetOpen}
            aria-label="Open all categories"
          >
            <LayoutGrid
              className={cn(
                'h-[18px] w-[18px] transition-transform',
                (sheetOpen || otherActive) && 'scale-110 text-accent',
              )}
            />
            <span
              className={cn(
                'mt-0.5 text-[10px] font-medium tracking-tight',
                (sheetOpen || otherActive) && 'font-bold text-fg',
              )}
            >
              Categories
            </span>
            {sheetOpen || otherActive ? (
              <span className="absolute bottom-1 h-1 w-1 rounded-full bg-accent " />
            ) : null}
          </button>
        </div>
      </nav>

      {sheetOpen ? (
        <div className="fixed inset-0 z-[60] flex flex-col justify-end overscroll-contain md:hidden">
          <button
            type="button"
            onClick={() => setSheetOpen(false)}
            className="fixed inset-0 touch-none bg-black/80 "
            aria-label="Close categories"
          />
          <div className="animate-sheet relative z-10 flex max-h-[85vh] flex-col rounded-t-xl border-t border-fg/15 bg-surface/95  ">
            <div className="shrink-0 border-b border-fg/10 p-4 pb-2">
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-fg/20" />
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold text-fg">
                    <LayoutGrid className="h-4 w-4 text-accent" />
                    Browse all categories
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">LocalStream media library</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-sm bg-fg/5 text-fg/85 transition hover:bg-fg/10 hover:text-fg"
                  aria-label="Close categories sheet"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-6 overflow-y-auto overscroll-contain p-4 pb-10">
              {groups.map((group) => (
                <div key={group.name} className="space-y-2.5">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent">
                    <span className="h-3 w-1 rounded-sm bg-accent" />
                    {group.name}
                  </h4>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href.split('?')[0]);
                      return (
                        <Link
                          key={`${group.name}-${item.href}-${item.label}`}
                          href={item.href}
                          onClick={() => setSheetOpen(false)}
                          className={cn(
                            'flex items-center justify-between rounded-2xl border p-3 text-left transition active:scale-[0.98]',
                            active
                              ? 'border-accent bg-accent text-fg  '
                              : 'border-fg/5 bg-surface-3 text-fg/85 hover:bg-surface-3',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span
                              className={cn(
                                'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                                active ? 'bg-fg/20 text-fg' : 'bg-fg/5 text-accent-500',
                              )}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-xs font-bold">{item.label}</span>
                              <span
                                className={cn(
                                  'mt-0.5 block truncate font-mono text-[10px]',
                                  active ? 'text-fg/80' : 'text-muted',
                                )}
                              >
                                {item.hint ? `${item.hint} titles` : 'Local library'}
                              </span>
                            </span>
                          </span>
                          <ChevronRight className={cn('h-4 w-4 shrink-0', active ? 'text-fg' : 'text-fg/55')} />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between rounded-2xl border border-fg/10 bg-black/25 p-3">
                <span className="flex items-center gap-2 text-[11px] text-muted">
                  <span className={cn('h-2 w-2 rounded-full', online ? 'bg-emerald-400' : 'bg-amber-400')} />
                  {statusPending ? 'Connecting…' : online ? 'Server online' : 'Media server offline'}
                  {stats?.titles ? <span className="text-fg/55">· {stats.titles.toLocaleString()} titles</span> : null}
                </span>
                <button
                  type="button"
                  onClick={() => void scanLibrary()}
                  disabled={scanning}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-fg/5 px-2.5 py-1.5 text-[11px] font-semibold text-fg/85 transition hover:bg-fg/10 hover:text-fg disabled:opacity-50"
                >
                  {scanning ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                  {scanning ? 'Scanning' : 'Scan'}
                </button>
              </div>

              {notice ? (
                <p className="rounded-lg border border-fg/10 bg-black/30 px-3 py-2 text-[11px] text-muted">{notice}</p>
              ) : null}

              <Link
                href="/search"
                onClick={() => setSheetOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-fg/10 bg-fg/5 px-3 py-2.5 text-xs font-semibold text-fg/85 transition hover:bg-fg/10 hover:text-fg"
              >
                <Search className="h-3.5 w-3.5" />
                Search the whole library
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function BottomTab({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof Home;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'relative flex flex-col items-center justify-center rounded-sm px-3.5 py-1.5 transition-all duration-200 active:scale-90',
        active ? 'bg-fg/[0.12] text-fg ' : 'text-muted hover:text-fg',
      )}
    >
      <Icon className={cn('h-[18px] w-[18px] transition-transform', active && 'scale-110 text-accent')} />
      <span className={cn('mt-0.5 text-[10px] font-medium tracking-tight', active && 'font-bold text-fg')}>
        {label}
      </span>
      {active ? (
        <span className="absolute bottom-1 h-1 w-1 rounded-full bg-accent " />
      ) : null}
    </Link>
  );
}
