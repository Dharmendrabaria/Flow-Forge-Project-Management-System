import { useEffect, useState } from 'react';
import {
  Plus,
  LayoutGrid,
  List,
  Clock,
  MessageSquare,
  Calendar,
  X,
  Send,
  Trash2,
  Play,
  Square,
} from 'lucide-react';
import { Badge, Avatar } from '../components/Badge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/client';

const TASK_STATUSES = ['Created', 'Assigned', 'In Progress', 'Review', 'Completed', 'Cancelled'];

export default function TasksPage({
  tasks,
  projects,
  users,
  searchQuery,
  selectedProjectId,
  setSelectedProjectId,
  onRefresh,
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canCreate = ['Admin', 'Project Manager'].includes(user?.role);
  const canModify = user?.role !== 'Client';

  const [viewMode, setViewMode] = useState('kanban');
  const [createOpen, setCreateOpen] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [timeForm, setTimeForm] = useState({ hours: '1.5', note: '' });
  const [dragTaskId, setDragTaskId] = useState(null);

  // Live focus stopwatch
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  const [form, setForm] = useState({
    title: '',
    description: '',
    project: '',
    assignedTo: '',
    priority: 'Medium',
    dueDate: '',
  });

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (activeTask) {
      api.get(`/comments?task=${activeTask._id}`).then((res) => setComments(res.data));
      const updated = tasks.find((t) => t._id === activeTask._id);
      if (updated) setActiveTask(updated);
    }
  }, [activeTask?._id, tasks]);

  const filtered = tasks.filter((t) => {
    const matchProj = !selectedProjectId || t.project?._id === selectedProjectId;
    const q = searchQuery.toLowerCase();
    const matchQuery =
      !q ||
      t.title.toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q) ||
      (t.assignedTo?.name || '').toLowerCase().includes(q);
    return matchProj && matchQuery;
  });

  const openCreate = () => {
    setForm({
      title: '',
      description: '',
      project: selectedProjectId || projects[0]?._id || '',
      assignedTo: '',
      priority: 'Medium',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    });
    setCreateOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', form);
      showToast('Task created');
      setCreateOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create task', 'error');
    }
  };

  const handleUpdateTaskField = async (taskId, patch) => {
    try {
      await api.put(`/tasks/${taskId}`, patch);
      showToast('Task updated');
      onRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleLogTime = async (e) => {
    e.preventDefault();
    if (!activeTask) return;
    try {
      await api.post(`/tasks/${activeTask._id}/time`, timeForm);
      setTimeForm({ hours: '1.0', note: '' });
      showToast('Time logged');
      onRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to log time', 'error');
    }
  };

  const handleStopAndSaveTimer = async () => {
    setTimerRunning(false);
    if (!activeTask || timerSeconds === 0) return;
    const hours = Math.max(0.25, Number((timerSeconds / 3600).toFixed(2)));
    try {
      await api.post(`/tasks/${activeTask._id}/time`, {
        hours,
        note: `Focus timer session (${Math.floor(timerSeconds / 60)}m ${timerSeconds % 60}s)`,
      });
      setTimerSeconds(0);
      showToast(`Saved ${hours}h from focus timer`);
      onRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save timer', 'error');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) {
      showToast('Please enter a comment before submitting', 'error');
      return;
    }
    if (!activeTask) return;
    try {
      const res = await api.post('/comments', { content: commentText.trim(), task: activeTask._id });
      setComments((prev) => [res.data, ...prev]);
      setCommentText('');
      showToast('Comment posted');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to post comment', 'error');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      showToast('Comment deleted');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete comment', 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setActiveTask(null);
      showToast('Task deleted');
      onRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const formatTimer = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Tasks & Kanban</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Drag tasks across lifecycle stages, run focus timers, log hours, and collaborate.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            <button
              onClick={() => setViewMode('kanban')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1 ${
                viewMode === 'kanban' ? 'bg-indigo-600 text-white' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Board
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1 ${
                viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-500'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>

          {canCreate && (
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" /> New Task
            </button>
          )}
        </div>
      </div>

      {/* Kanban Board */}
      {viewMode === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
          {TASK_STATUSES.map((status) => {
            const colTasks = filtered.filter((t) => t.status === status);
            return (
              <div
                key={status}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragTaskId && canModify) handleUpdateTaskField(dragTaskId, { status });
                  setDragTaskId(null);
                }}
                className="w-72 shrink-0 snap-start rounded-2xl border border-slate-200 bg-slate-100/70 p-3 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between px-1 pb-3">
                  <Badge value={status} />
                  <span className="text-xs font-bold text-slate-500">{colTasks.length}</span>
                </div>
                <div className="space-y-3 min-h-[120px]">
                  {colTasks.map((t) => {
                    const totalHours = (t.timeLogs || []).reduce((s, l) => s + l.hours, 0);
                    return (
                      <div
                        key={t._id}
                        draggable={canModify}
                        onDragStart={() => setDragTaskId(t._id)}
                        onClick={() => setActiveTask(t)}
                        className="cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 truncate">
                            {t.project?.name}
                          </span>
                          <Badge value={t.priority} />
                        </div>
                        <h4 className="text-sm font-bold leading-snug">{t.title}</h4>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(t.dueDate).toLocaleDateString()}
                          </span>
                          <div className="flex items-center gap-2">
                            {totalHours > 0 && (
                              <span className="inline-flex items-center gap-0.5 font-semibold">
                                <Clock className="h-3 w-3" />
                                {totalHours}h
                              </span>
                            )}
                            {t.assignedTo && <Avatar user={t.assignedTo} size="sm" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Responsive Table View */
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Assignee</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((t) => (
                <tr
                  key={t._id}
                  onClick={() => setActiveTask(t)}
                  className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3 font-semibold">{t.title}</td>
                  <td className="px-4 py-3 text-slate-500">{t.project?.name}</td>
                  <td className="px-4 py-3">
                    {t.assignedTo ? (
                      <div className="flex items-center gap-2">
                        <Avatar user={t.assignedTo} size="sm" />
                        <span className="text-xs">{t.assignedTo.name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={t.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={t.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(t.dueDate).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-over Task Detail Drawer */}
      {activeTask && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {activeTask.project?.name}
                </p>
                <h3 className="text-lg font-extrabold mt-0.5">{activeTask.title}</h3>
              </div>
              <div className="flex items-center gap-1">
                {canCreate && (
                  <button
                    onClick={() => handleDeleteTask(activeTask._id)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title="Delete Task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={() => setActiveTask(null)}
                  className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-5">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {activeTask.description || 'No description provided.'}
              </p>

              {/* Inline Assignee & Priority Controls for PM/Admin */}
              {canCreate && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Assignee
                    </label>
                    <select
                      value={activeTask.assignedTo?._id || ''}
                      onChange={(e) => handleUpdateTaskField(activeTask._id, { assignedTo: e.target.value || null })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="">Unassigned</option>
                      {users
                        .filter((u) => u.role !== 'Client')
                        .map((u) => (
                          <option key={u._id} value={u._id}>
                            {u.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Priority
                    </label>
                    <select
                      value={activeTask.priority}
                      onChange={(e) => handleUpdateTaskField(activeTask._id, { priority: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Critical</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Status transition controls */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Task State Transition
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TASK_STATUSES.map((st) => (
                    <button
                      key={st}
                      disabled={!canModify}
                      onClick={() => handleUpdateTaskField(activeTask._id, { status: st })}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                        activeTask.status === st
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      } disabled:opacity-60`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Logging + Live Focus Timer */}
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <Clock className="h-4 w-4 text-indigo-500" />
                    Time Tracking (
                    {(activeTask.timeLogs || []).reduce((s, l) => s + l.hours, 0).toFixed(1)}h)
                  </h4>
                  {canModify && (
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {formatTimer(timerSeconds)}
                      </span>
                      {!timerRunning ? (
                        <button
                          type="button"
                          onClick={() => setTimerRunning(true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                        >
                          <Play className="h-3 w-3" /> Start
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStopAndSaveTimer}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                        >
                          <Square className="h-3 w-3" /> Stop & Save
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {canModify && (
                  <form onSubmit={handleLogTime} className="flex flex-col sm:flex-row gap-2 mb-3">
                    <input
                      type="number"
                      step="0.25"
                      min="0.25"
                      max="24"
                      required
                      value={timeForm.hours}
                      onChange={(e) => setTimeForm({ ...timeForm, hours: e.target.value })}
                      className="w-full sm:w-24 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                      placeholder="Hours"
                    />
                    <input
                      type="text"
                      value={timeForm.note}
                      onChange={(e) => setTimeForm({ ...timeForm, note: e.target.value })}
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                      placeholder="Work note..."
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Log
                    </button>
                  </form>
                )}
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {(activeTask.timeLogs || []).length === 0 ? (
                    <p className="text-xs text-slate-400">No time logged yet.</p>
                  ) : (
                    activeTask.timeLogs.map((log, i) => (
                      <div key={log._id || i} className="flex justify-between text-xs bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-lg">
                        <span className="truncate pr-2">
                          <strong>{log.user?.name || 'Member'}:</strong> {log.note || 'Work session'}
                        </span>
                        <span className="font-bold shrink-0">{log.hours}h</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Comments */}
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <h4 className="text-sm font-bold flex items-center gap-2 mb-3">
                  <MessageSquare className="h-4 w-4 text-indigo-500" />
                  Comments ({comments.length})
                </h4>
                <form onSubmit={handleAddComment} className="flex gap-2 mb-3">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment or feedback..."
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 p-2 text-white hover:bg-indigo-700"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
                <div className="space-y-2.5 max-h-56 overflow-y-auto">
                  {comments.map((c) => (
                    <div key={c._id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Avatar user={c.user} size="sm" />
                          <span className="text-xs font-bold">{c.user?.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400">
                            {new Date(c.createdAt).toLocaleString()}
                          </span>
                          {(c.user?._id === user?._id || user?.role === 'Admin') && (
                            <button
                              onClick={() => handleDeleteComment(c._id)}
                              className="text-slate-400 hover:text-rose-500"
                              title="Delete comment"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 pl-9">{c.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Create Task</h3>
              <button onClick={() => setCreateOpen(false)} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Task Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Project</label>
                  <select
                    required
                    value={form.project}
                    onChange={(e) => setForm({ ...form, project: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Assign To</label>
                  <select
                    value={form.assignedTo}
                    onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="">Unassigned</option>
                    {users
                      .filter((u) => u.role !== 'Client')
                      .map((u) => (
                        <option key={u._id} value={u._id}>
                          {u.name} ({u.role})
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
