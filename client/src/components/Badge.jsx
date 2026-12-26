const STATUS_STYLES = {
  // Project & Milestone statuses
  Planning: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Active: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  'On Hold': 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  Pending: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Delayed: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
  // Task lifecycle statuses (from SE6 State Transition Diagram)
  Created: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Assigned: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  'In Progress': 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  Review: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  Completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  Cancelled: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
  // Priority
  Low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  Medium: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  High: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
  Critical: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
};

export function Badge({ value }) {
  const cls = STATUS_STYLES[value] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {value}
    </span>
  );
}

export function Avatar({ user, size = 'md' }) {
  const initials = (user?.name || '?')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const sizes = {
    sm: 'h-7 w-7 text-xs',
    md: 'h-9 w-9 text-xs',
    lg: 'h-11 w-11 text-sm',
  };

  return (
    <div
      title={user?.name}
      style={{ backgroundColor: user?.avatarColor || '#6366f1' }}
      className={`${sizes[size]} inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900`}
    >
      {initials}
    </div>
  );
}
