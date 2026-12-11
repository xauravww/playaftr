import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import { ArrowLeft, Check, CircleAlert, Plus, Search } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const PAGE_SIZE = 12;
export const panelClass = 'min-w-0 rounded-xl border border-(--ink-black)/20 bg-white';

export type ConfirmAction = (confirmation: {
  title: string;
  message: string;
  label: string;
  run: () => void;
}) => void;

export function ActionButton({ className = '', ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      className={`min-h-11! min-w-11 font-(family-name:--font-space)! font-bold normal-case! tracking-normal! motion-reduce:transition-none ${className}`}
      {...props}
    />
  );
}

export function SectionHeader({
  title, description, action, actionId, onAction,
}: {
  title: string;
  description?: string;
  action?: string;
  actionId?: string;
  onAction?: () => void;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 tabIndex={-1} className="scroll-mt-40 font-dela text-3xl leading-tight sm:text-4xl lg:scroll-mt-20">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-(--ink-black)/75 sm:text-base">{description}</p>}
      </div>
      {action && (
        <ActionButton id={actionId} onClick={onAction} className="max-sm:w-full">
          <Plus size={18} aria-hidden="true" /> {action}
        </ActionButton>
      )}
    </header>
  );
}

export function EditorHeader({ title, description, backLabel, onBack, busy }: {
  title: string;
  description?: string;
  backLabel: string;
  onBack: () => void;
  busy?: boolean;
}) {
  const backRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
    backRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);

  return (
    <div className="space-y-3">
      <ActionButton ref={backRef} variant="ghost" size="sm" onClick={onBack} disabled={busy} className="-ml-2 scroll-mt-40 px-2! lg:scroll-mt-20">
        <ArrowLeft size={17} aria-hidden="true" /> {backLabel}
      </ActionButton>
      <SectionHeader title={title} description={description} />
    </div>
  );
}

export function AdminInput(props: ComponentProps<typeof Input>) {
  return <Input {...props} labelClassName="block mb-1.5 text-sm font-semibold" className={`font-(family-name:--font-space)! text-base! font-medium! ${props.className ?? ''}`} />;
}

export function SearchField({ label, placeholder, value, onChange }: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative min-w-0">
      <AdminInput
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="pl-10! [&::-webkit-search-cancel-button]:hidden"
      />
      <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-(--ink-black)/70" aria-hidden="true" />
    </div>
  );
}

export function StatusBadge({ tone = 'neutral', children }: {
  tone?: 'neutral' | 'ready' | 'live' | 'warning' | 'muted';
  children: ReactNode;
}) {
  const tones = {
    neutral: 'bg-(--bg-paper)! border-(--ink-black)/25!',
    ready: 'bg-(--status-ready-bg)! border-(--status-ready-border)!',
    live: 'bg-(--acid-lime)! border-(--ink-black)!',
    warning: 'bg-(--status-warn-bg)! border-(--status-warn-border)!',
    muted: 'bg-(--status-muted-bg)! border-(--ink-black)/20! text-(--ink-black)/75!',
  };

  return (
    <Badge variant="outline" className={`w-fit max-w-full border! px-2.5! py-1! font-(family-name:--font-space)! text-xs! font-bold normal-case! shadow-none! ${tones[tone]}`}>
      <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />{children}
    </Badge>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="px-5 py-10 text-center sm:py-12">
      <h3 className="text-lg font-bold">{title}</h3>
      {children && <p className="mx-auto mt-1 max-w-sm text-sm text-(--ink-black)/75">{children}</p>}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

export function Feedback({ error, children }: { error?: boolean; children: ReactNode }) {
  const Icon = error ? CircleAlert : Check;
  return (
    <div role={error ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold ${error ? 'border-(--status-danger-border) bg-(--status-danger-bg) text-(--status-danger-ink)' : 'border-(--status-ready-border) bg-(--status-ready-bg) text-(--status-ready-ink)'}`}>
      <Icon size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function ListFooter({ shown, total, onMore }: { shown: number; total: number; onMore: () => void }) {
  if (!total) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-(--ink-black)/15 px-4 py-2.5 sm:px-5">
      <p role="status" className="text-sm tabular-nums text-(--ink-black)/75">Showing {Math.min(shown, total)} of {total}</p>
      {shown < total && <ActionButton variant="secondary" size="sm" onClick={onMore}>Show more</ActionButton>}
    </div>
  );
}

export function validateRequired(label: string) {
  return (value: string) => value.trim() ? null : `Enter ${label}.`;
}

export function validatePrice(value: string) {
  return value.trim() && Number.isFinite(Number(value)) && Number(value) >= 0 ? null : 'Enter a price of ₹0 or more.';
}

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
export const formatRupees = (amount: number) => rupees.format(amount);
