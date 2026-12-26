import { useState } from 'react';
import { Plus, Users, Trash2, Pencil, X, UserMinus, UserPlus } from 'lucide-react';
import { Avatar } from '../components/Badge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/client';

export default function TeamsPage({ teams, users, onRefresh }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canManage = ['Admin', 'Project Manager'].includes(user?.role);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ teamName: '', description: '', lead: '', members: [] });

  const openCreate = () => {
    setEditingId(null);
    setForm({ teamName: '', description: '', lead: '', members: [] });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditingId(t._id);
    setForm({
      teamName: t.teamName,
      description: t.description || '',
      lead: t.lead?._id || '',
      members: (t.members || []).map((m) => m._id),
    });
    setModalOpen(true);
  };

  const toggleMember = (uid) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.includes(uid)
        ? prev.members.filter((id) => id !== uid)
        : [...prev.members, uid],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/teams/${editingId}`, form);
        showToast('Team updated');
      } else {
        await api.post('/teams', form);
        showToast('Team created');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save team', 'error');
    }
  };

  const handleRemoveMember = async (team, memberId) => {
    try {
      const updatedMembers = (team.members || [])
        .map((m) => m._id)
        .filter((id) => id !== memberId);
      await api.put(`/teams/${team._id}`, {
        teamName: team.teamName,
        description: team.description,
        lead: team.lead?._id || null,
        members: updatedMembers,
      });
      showToast('Member removed from team');
      onRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove member', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this team?')) return;
    try {
      await api.delete(`/teams/${id}`);
      showToast('Team deleted');
      onRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Teams</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Organize cross-functional members, add or remove contributors, and assign team leads.
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" /> New Team
          </button>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {teams.map((t) => (
          <div
            key={t._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">{t.teamName}</h3>
                  <p className="text-xs text-slate-500">{t.members?.length || 0} members</p>
                </div>
              </div>
              {canManage && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(t)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                    title="Edit Team / Manage Members"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(t._id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    title="Delete Team"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              {t.description || 'No description.'}
            </p>
            {t.lead && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                <Avatar user={t.lead} size="sm" />
                <div>
                  <p className="text-xs font-bold">{t.lead.name}</p>
                  <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">Team Lead</p>
                </div>
              </div>
            )}
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Members</p>
                {canManage && (
                  <button
                    onClick={() => openEdit(t)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    <UserPlus className="h-3 w-3" /> Manage
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {(t.members || []).map((m) => (
                  <span
                    key={m._id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 py-1 pl-1 pr-2.5 text-xs font-medium dark:border-slate-700"
                  >
                    <Avatar user={m} size="sm" />
                    <span>{m.name}</span>
                    {canManage && (
                      <button
                        onClick={() => handleRemoveMember(t, m._id)}
                        className="ml-0.5 text-slate-400 hover:text-rose-500"
                        title={`Remove ${m.name}`}
                      >
                        <UserMinus className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">{editingId ? 'Edit Team & Members' : 'Create Team'}</h3>
              <button onClick={() => setModalOpen(false)} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Team Name</label>
                <input
                  required
                  value={form.teamName}
                  onChange={(e) => setForm({ ...form, teamName: e.target.value })}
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
              <div>
                <label className="block text-xs font-semibold mb-1">Team Lead</label>
                <select
                  value={form.lead}
                  onChange={(e) => setForm({ ...form, lead: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="">Select Lead</option>
                  {users
                    .filter((u) => u.role !== 'Client')
                    .map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Team Members</label>
                <div className="max-h-36 overflow-y-auto space-y-1.5 rounded-xl border border-slate-200 p-2.5 dark:border-slate-700">
                  {users
                    .filter((u) => u.role !== 'Client')
                    .map((u) => (
                      <label key={u._id} className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.members.includes(u._id)}
                          onChange={() => toggleMember(u._id)}
                        />
                        <span>{u.name}</span>
                        <span className="text-slate-400">({u.role})</span>
                      </label>
                    ))}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold dark:border-slate-700">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                  {editingId ? 'Save Changes' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
