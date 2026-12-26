import { Download, BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell,
} from 'recharts';
import { Badge, Avatar } from '../components/Badge';

const PRIORITY_COLORS = {
  Low: '#94a3b8',
  Medium: '#0ea5e9',
  High: '#f97316',
  Critical: '#f43f5e',
};

export default function ReportsPage({ summary }) {
  if (!summary) return null;

  const priorityData = Object.entries(summary.priorityCounts || {}).map(([name, count]) => ({
    name,
    count,
    color: PRIORITY_COLORS[name] || '#6366f1',
  }));

  const teamChartData = (summary.teamProductivity || []).map((u) => ({
    name: u.name.split(' ')[0],
    Completed: u.completedTasks,
    Assigned: u.assignedTasks,
    Hours: Number(u.hoursLogged.toFixed(1)),
  }));

  const exportCsv = () => {
    const rows = [
      ['Project', 'Status', 'Priority', 'Completed Tasks', 'Total Tasks', 'Progress %', 'Hours Logged'],
      ...summary.projectProgress.map((p) => [
        `"${p.name}"`,
        p.status,
        p.priority,
        p.completedTasks,
        p.totalTasks,
        p.progress,
        p.hoursLogged,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flowforge-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Reports & Analytics</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Project status, task priority distribution, team performance, and time utilization.
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Download className="h-4 w-4" /> Export CSV Report
        </button>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold mb-1">Task Priority Breakdown</h3>
          <p className="text-xs text-slate-500 mb-4">Volume of tasks by urgency level</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" name="Tasks" radius={[8, 8, 0, 0]}>
                  {priorityData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold mb-1">Team Output & Hours Logged</h3>
          <p className="text-xs text-slate-500 mb-4">Tasks completed vs hours logged per member</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Assigned" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Completed" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Hours" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Project Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-indigo-500" />
          Project Delivery & Time Utilization
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">Project</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Tasks</th>
                <th className="py-3 px-4">Completion</th>
                <th className="py-3 pl-4 text-right">Hours Logged</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {summary.projectProgress.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 pr-4 font-semibold">{p.name}</td>
                  <td className="py-3 px-4">
                    <Badge value={p.status} />
                  </td>
                  <td className="py-3 px-4">
                    <Badge value={p.priority} />
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {p.completedTasks} / {p.totalTasks}
                  </td>
                  <td className="py-3 px-4 w-44">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${p.progress}%` }} />
                      </div>
                      <span className="text-xs font-bold">{p.progress}%</span>
                    </div>
                  </td>
                  <td className="py-3 pl-4 text-right font-bold">{p.hoursLogged}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Team Cards */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold mb-4">Team Performance Summary</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summary.teamProductivity.map((u) => (
            <div key={u.userId} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <Avatar user={u} />
                <div>
                  <p className="font-bold text-sm">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.role}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                <div>
                  <p className="text-xs text-slate-500">Assigned</p>
                  <p className="text-sm font-extrabold">{u.assignedTasks}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Done</p>
                  <p className="text-sm font-extrabold text-emerald-600">{u.completedTasks}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Hours</p>
                  <p className="text-sm font-extrabold text-indigo-600">{u.hoursLogged.toFixed(1)}h</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
