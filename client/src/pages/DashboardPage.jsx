import {
  FolderKanban,
  CheckCircle2,
  Clock,
  ListTodo,
  Flag,
  ArrowUpRight,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { Badge, Avatar } from '../components/Badge';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = {
  Created: '#94a3b8',
  Assigned: '#0ea5e9',
  'In Progress': '#f59e0b',
  Review: '#a855f7',
  Completed: '#10b981',
  Cancelled: '#f43f5e',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95">
      {label && <p className="font-bold text-slate-900 dark:text-white mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-slate-600 dark:text-slate-300">{entry.name}:</span>
          <span className="font-bold text-slate-900 dark:text-white">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function DashboardPage({ summary, onNavigate }) {
  const { user } = useAuth();

  if (!summary) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        ))}
      </div>
    );
  }

  const {
    kpis,
    statusCounts,
    velocitySeries = [],
    projectProgress = [],
    teamProductivity = [],
    upcomingMilestones = [],
  } = summary;

  const completionRate = kpis.totalTasks
    ? Math.round((kpis.completedTasks / kpis.totalTasks) * 100)
    : 0;

  const donutData = Object.entries(statusCounts)
    .filter(([, count]) => count > 0)
    .map(([name, value]) => ({ name, value, color: STATUS_COLORS[name] || '#6366f1' }));

  const cards = [
    {
      label: 'Active Projects',
      value: kpis.activeProjects,
      delta: `${kpis.totalProjects} total`,
      icon: FolderKanban,
      accent: 'from-indigo-500 to-violet-500',
      spark: [2, 3, 3, 4, 3, kpis.activeProjects],
      stroke: '#6366f1',
    },
    {
      label: 'Pending Tasks',
      value: kpis.pendingTasks,
      delta: `${kpis.totalTasks} total`,
      icon: ListTodo,
      accent: 'from-amber-500 to-orange-500',
      spark: [6, 5, 7, 5, 4, kpis.pendingTasks],
      stroke: '#f59e0b',
    },
    {
      label: 'Completion Rate',
      value: `${completionRate}%`,
      delta: `${kpis.completedTasks} done`,
      icon: CheckCircle2,
      accent: 'from-emerald-500 to-teal-500',
      spark: [20, 35, 42, 55, 68, completionRate],
      stroke: '#10b981',
    },
    {
      label: 'Hours Logged',
      value: `${kpis.totalLoggedHours}h`,
      delta: `${kpis.totalTeams} teams`,
      icon: Clock,
      accent: 'from-sky-500 to-cyan-500',
      spark: [4, 7, 9, 12, 14, kpis.totalLoggedHours],
      stroke: '#0ea5e9',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 p-6 text-white shadow-lg shadow-indigo-500/15 dark:border-indigo-900/60">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Workspace Command Center</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name?.split(' ')[0]}
            </h2>
            <p className="mt-1 text-sm text-indigo-100 max-w-xl">
              You have {kpis.activeProjects} active projects and {kpis.pendingTasks} tasks in motion.
              Press <kbd className="rounded bg-white/20 px-1.5 py-0.5 text-xs font-mono">Ctrl+K</kbd> anytime to quick-jump.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50 transition-colors"
            >
              <span>Kanban Board</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/25 transition-colors"
            >
              <span>Analytics</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Bento Row with Sparklines */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          const sparkData = c.spark.map((v, i) => ({ i, v }));
          return (
            <div
              key={c.label}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {c.label}
                </span>
                <div className={`rounded-xl bg-gradient-to-br ${c.accent} p-2 text-white shadow-sm`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <div>
                  <p className="text-3xl font-extrabold tracking-tight">{c.value}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="h-3 w-3" />
                    {c.delta}
                  </p>
                </div>
                <div className="h-12 w-24">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sparkData}>
                      <Area
                        type="monotone"
                        dataKey="v"
                        stroke={c.stroke}
                        strokeWidth={2}
                        fill={c.stroke}
                        fillOpacity={0.14}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Primary Charts Row: Velocity AreaChart + Task Lifecycle Donut */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold">Sprint Velocity & Burnup Trend</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Completed vs active workload and daily hours logged
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={velocitySeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.18} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed Tasks"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#gradCompleted)"
                />
                <Area
                  type="monotone"
                  dataKey="active"
                  name="Active Tasks"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  fill="url(#gradActive)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold">Task Lifecycle Breakdown</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
            Distribution across all 6 workflow states
          </p>
          <div className="relative h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold">{kpis.totalTasks}</span>
              <span className="text-[11px] font-medium text-slate-500">Total Tasks</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {donutData.map((d) => (
              <span key={d.name} className="inline-flex items-center gap-1.5 text-[11px] font-medium">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name} ({d.value})
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Charts Row: Project Tasks BarChart + Milestones & Team */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold">Project Task Completion</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Completed vs pending tasks per project</p>
            </div>
            <button
              onClick={() => onNavigate('projects')}
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Manage Projects
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectProgress} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.18} />
                <XAxis dataKey="shortName" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="completedTasks" name="Completed" stackId="a" fill="#10b981" radius={[0, 0, 6, 6]} />
                <Bar dataKey="pendingTasks" name="Pending" stackId="a" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Flag className="h-4 w-4 text-indigo-500" />
                Upcoming Milestones & Team Load
              </h3>
              <button
                onClick={() => onNavigate('milestones')}
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                View all
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 mb-4">
              {upcomingMilestones.slice(0, 3).map((m) => (
                <div key={m._id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{m.title}</p>
                    <p className="text-xs text-slate-500 truncate">{m.project?.name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge value={m.status} />
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(m.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Team Workload</p>
            {teamProductivity.map((member) => (
              <div
                key={member.userId}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar user={member} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{member.name}</p>
                    <p className="text-[10px] text-slate-500">{member.role}</p>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <span className="font-bold">{member.completedTasks}/{member.assignedTasks}</span>
                  <span className="text-slate-400 ml-2">{member.hoursLogged.toFixed(1)}h</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
