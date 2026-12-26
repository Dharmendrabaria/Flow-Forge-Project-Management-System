import { useEffect, useState } from 'react';
import {
  Search,
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Flag,
  Users,
  FileText,
  BarChart3,
  Moon,
  Sun,
  ArrowRight,
  X,
} from 'lucide-react';

export default function CommandPalette({
  open,
  onClose,
  projects,
  tasks,
  onNavigate,
  onSelectProject,
  darkMode,
  setDarkMode,
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  if (!open) return null;

  const q = query.toLowerCase();

  const navActions = [
    { id: 'dashboard', label: 'Go to Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Go to Projects', icon: FolderKanban },
    { id: 'tasks', label: 'Go to Tasks & Kanban', icon: CheckSquare },
    { id: 'milestones', label: 'Go to Milestones', icon: Flag },
    { id: 'teams', label: 'Go to Teams', icon: Users },
    { id: 'documents', label: 'Go to Documents', icon: FileText },
    { id: 'reports', label: 'Go to Reports & Analytics', icon: BarChart3 },
  ].filter((a) => a.label.toLowerCase().includes(q));

  const matchedProjects = projects
    .filter((p) => p.name.toLowerCase().includes(q))
    .slice(0, 4);

  const matchedTasks = tasks
    .filter((t) => t.title.toLowerCase().includes(q))
    .slice(0, 4);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 pt-[12vh] p-4 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search projects, tasks..."
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-3">
          {navActions.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Navigation
              </p>
              {navActions.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.id}
                    onClick={() => {
                      onNavigate(act.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 opacity-70" />
                      {act.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-40" />
                  </button>
                );
              })}
            </div>
          )}

          {matchedProjects.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Projects
              </p>
              {matchedProjects.map((p) => (
                <button
                  key={p._id}
                  onClick={() => {
                    onSelectProject(p._id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 dark:text-slate-200 dark:hover:bg-indigo-950/60"
                >
                  <span className="truncate font-medium">{p.name}</span>
                  <span className="text-[11px] text-slate-400">{p.status}</span>
                </button>
              ))}
            </div>
          )}

          {matchedTasks.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Tasks
              </p>
              {matchedTasks.map((t) => (
                <button
                  key={t._id}
                  onClick={() => {
                    onNavigate('tasks');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 dark:text-slate-200 dark:hover:bg-indigo-950/60"
                >
                  <span className="truncate">{t.title}</span>
                  <span className="text-[11px] text-indigo-500 font-semibold">{t.status}</span>
                </button>
              ))}
            </div>
          )}

          <div>
            <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Appearance
            </p>
            <button
              onClick={() => {
                setDarkMode(!darkMode);
                onClose();
              }}
              className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 dark:text-slate-200 dark:hover:bg-indigo-950/60"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              <span>Switch to {darkMode ? 'Light' : 'Dark'} Mode</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
