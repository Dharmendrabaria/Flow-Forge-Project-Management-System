import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import CommandPalette from './components/CommandPalette';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import TasksPage from './pages/TasksPage';
import MilestonesPage from './pages/MilestonesPage';
import TeamsPage from './pages/TeamsPage';
import DocumentsPage from './pages/DocumentsPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';
import ProfilePage from './pages/ProfilePage';
import api from './api/client';

function Workspace() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('flowforge_theme') === 'dark');

  const [summary, setSummary] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('flowforge_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const fetchAll = useCallback(async () => {
    if (!user) return;
    try {
      const [sumRes, projRes, taskRes, mileRes, teamRes, userRes, docRes, notifRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/projects'),
        api.get('/tasks'),
        api.get('/milestones'),
        api.get('/teams'),
        api.get('/users'),
        api.get('/documents'),
        api.get('/notifications'),
      ]);
      setSummary(sumRes.data);
      setProjects(projRes.data);
      setTasks(taskRes.data);
      setMilestones(mileRes.data);
      setTeams(teamRes.data);
      setUsers(userRes.data);
      setDocuments(docRes.data);
      setNotifications(notifRes.data);
    } catch (err) {
      console.error('Failed to load workspace data:', err);
    }
  }, [user]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleMarkRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
  };

  const handleMarkAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onOpenMenu={() => setMobileOpen(true)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          notifications={notifications}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onOpenProfile={() => setActiveTab('settings')}
          onOpenCommandPalette={() => setCmdOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardPage summary={summary} onNavigate={setActiveTab} />
          )}
          {activeTab === 'projects' && (
            <ProjectsPage
              projects={projects}
              teams={teams}
              searchQuery={searchQuery}
              onRefresh={fetchAll}
              onOpenProjectTasks={(projectId) => {
                setSelectedProjectId(projectId);
                setActiveTab('tasks');
              }}
            />
          )}
          {activeTab === 'tasks' && (
            <TasksPage
              tasks={tasks}
              projects={projects}
              users={users}
              searchQuery={searchQuery}
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={setSelectedProjectId}
              onRefresh={fetchAll}
            />
          )}
          {activeTab === 'milestones' && (
            <MilestonesPage
              milestones={milestones}
              projects={projects}
              searchQuery={searchQuery}
              onRefresh={fetchAll}
            />
          )}
          {activeTab === 'teams' && (
            <TeamsPage teams={teams} users={users} onRefresh={fetchAll} />
          )}
          {activeTab === 'documents' && (
            <DocumentsPage documents={documents} projects={projects} onRefresh={fetchAll} />
          )}
          {activeTab === 'reports' && <ReportsPage summary={summary} />}
          {activeTab === 'users' && user.role === 'Admin' && (
            <UsersPage users={users} onRefresh={fetchAll} />
          )}
          {activeTab === 'settings' && <ProfilePage />}
        </main>
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        projects={projects}
        tasks={tasks}
        onNavigate={setActiveTab}
        onSelectProject={(projectId) => {
          setSelectedProjectId(projectId);
          setActiveTab('tasks');
        }}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Workspace />
      </AuthProvider>
    </ToastProvider>
  );
}
