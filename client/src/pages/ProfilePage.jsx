import { useState } from 'react';
import { Avatar } from '../components/Badge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    title: user?.title || '',
    avatarColor: user?.avatarColor || '#6366f1',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      showToast('Profile updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Profile Settings</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Update your personal information and workspace avatar.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-4">
          <Avatar user={{ ...user, ...form }} size="lg" />
          <div>
            <p className="font-bold">{user?.email}</p>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{user?.role}</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Full Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Job Title</label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-2">Avatar Color</label>
          <div className="flex gap-2.5">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm({ ...form, avatarColor: c })}
                style={{ backgroundColor: c }}
                className={`h-8 w-8 rounded-full transition-transform ${
                  form.avatarColor === c ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : ''
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
