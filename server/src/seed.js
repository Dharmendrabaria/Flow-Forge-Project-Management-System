import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Team from './models/Team.js';
import Project from './models/Project.js';
import Task from './models/Task.js';
import Milestone from './models/Milestone.js';
import Comment from './models/Comment.js';
import Notification from './models/Notification.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/flowforge';

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    Team.deleteMany({}),
    Project.deleteMany({}),
    Task.deleteMany({}),
    Milestone.deleteMany({}),
    Comment.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const users = await User.create([
    {
      name: 'Dhaval Patel',
      email: 'admin@flowforge.io',
      password: 'password123',
      role: 'Admin',
      title: 'System Administrator',
      avatarColor: '#6366f1',
    },
    {
      name: 'Aarav Mehta',
      email: 'pm@flowforge.io',
      password: 'password123',
      role: 'Project Manager',
      title: 'Lead Project Manager',
      avatarColor: '#0ea5e9',
    },
    {
      name: 'Priya Sharma',
      email: 'priya@flowforge.io',
      password: 'password123',
      role: 'Team Member',
      title: 'Full-Stack Developer',
      avatarColor: '#10b981',
    },
    {
      name: 'Rohan Verma',
      email: 'rohan@flowforge.io',
      password: 'password123',
      role: 'Team Member',
      title: 'UI/UX Engineer',
      avatarColor: '#f59e0b',
    },
    {
      name: 'Sneha Nair',
      email: 'client@flowforge.io',
      password: 'password123',
      role: 'Client',
      title: 'Enterprise Stakeholder',
      avatarColor: '#ec4899',
    },
  ]);

  const [admin, pm, priya, rohan, client] = users;

  const teams = await Team.create([
    {
      teamName: 'Core Platform Engineering',
      description: 'Builds scalable APIs, auth, and database architecture.',
      lead: pm._id,
      members: [pm._id, priya._id, rohan._id],
    },
    {
      teamName: 'Product Experience & QA',
      description: 'Handles responsive UI/UX, accessibility, and automated testing.',
      lead: rohan._id,
      members: [rohan._id, priya._id],
    },
  ]);

  const now = new Date();
  const day = (offset) => new Date(now.getTime() + offset * 86400000);

  const projects = await Project.create([
    {
      name: 'FlowForge v2.0 Cloud Portal',
      description: 'Next-generation project workspace with real-time Kanban, time tracking, and analytics.',
      startDate: day(-20),
      endDate: day(25),
      priority: 'High',
      status: 'Active',
      createdBy: pm._id,
      team: teams[0]._id,
    },
    {
      name: 'Enterprise Client Dashboard',
      description: 'Dedicated stakeholder visibility portal with milestone tracking and report exports.',
      startDate: day(-10),
      endDate: day(18),
      priority: 'Critical',
      status: 'Active',
      createdBy: pm._id,
      team: teams[1]._id,
    },
    {
      name: 'Mobile Responsive Design System',
      description: 'Unified Tailwind component library and WCAG-compliant dark/light tokens.',
      startDate: day(-35),
      endDate: day(-2),
      priority: 'Medium',
      status: 'Completed',
      createdBy: admin._id,
      team: teams[1]._id,
    },
  ]);

  const [p1, p2, p3] = projects;

  const tasks = await Task.create([
    {
      title: 'Implement JWT & RBAC Middleware',
      description: 'Secure all Express endpoints with role-based access for Admin, PM, Member, and Client.',
      status: 'Completed',
      priority: 'Critical',
      dueDate: day(-3),
      project: p1._id,
      assignedTo: priya._id,
      createdBy: pm._id,
      timeLogs: [{ user: priya._id, hours: 6.5, note: 'Implemented middleware and unit checks' }],
    },
    {
      title: 'Design Responsive Kanban & Task Drawer',
      description: 'Create interactive status transitions and slide-over task detail drawer.',
      status: 'In Progress',
      priority: 'High',
      dueDate: day(4),
      project: p1._id,
      assignedTo: rohan._id,
      createdBy: pm._id,
      timeLogs: [{ user: rohan._id, hours: 4.0, note: 'Built Kanban columns and mobile view' }],
    },
    {
      title: 'Build Document Upload & Storage API',
      description: 'Support project attachments using Multer with file metadata in MongoDB.',
      status: 'Review',
      priority: 'Medium',
      dueDate: day(6),
      project: p1._id,
      assignedTo: priya._id,
      createdBy: pm._id,
      timeLogs: [{ user: priya._id, hours: 3.5, note: 'Configured Multer and download links' }],
    },
    {
      title: 'Stakeholder Progress Charts',
      description: 'Visualize project completion percentages and team hours.',
      status: 'Assigned',
      priority: 'High',
      dueDate: day(8),
      project: p2._id,
      assignedTo: rohan._id,
      createdBy: pm._id,
    },
    {
      title: 'Automated Notification Triggers',
      description: 'Notify assignees when tasks are assigned or commented on.',
      status: 'Created',
      priority: 'Medium',
      dueDate: day(12),
      project: p2._id,
      assignedTo: null,
      createdBy: pm._id,
    },
    {
      title: 'Audit Mobile Breakpoints',
      description: 'Verify 375px, 768px, and 1280px layouts across all pages.',
      status: 'Completed',
      priority: 'Low',
      dueDate: day(-5),
      project: p3._id,
      assignedTo: rohan._id,
      createdBy: admin._id,
      timeLogs: [{ user: rohan._id, hours: 2.5, note: 'Verified mobile drawer and grid stacking' }],
    },
  ]);

  await Milestone.create([
    {
      title: 'M1: Core Auth & Data Models',
      description: 'Complete MongoDB schemas and JWT authentication.',
      dueDate: day(-1),
      status: 'Completed',
      project: p1._id,
    },
    {
      title: 'M2: Interactive Workspace Beta',
      description: 'Complete Kanban board, time tracking, and file sharing.',
      dueDate: day(10),
      status: 'In Progress',
      project: p1._id,
    },
    {
      title: 'M3: Client UAT Sign-off',
      description: 'Stakeholder review of reporting and milestone tracking.',
      dueDate: day(15),
      status: 'Pending',
      project: p2._id,
    },
  ]);

  await Comment.create([
    {
      content: 'RBAC rules are verified against all 4 roles from the SRS.',
      user: priya._id,
      task: tasks[0]._id,
      project: p1._id,
    },
    {
      content: 'Looking great! Please ensure mobile swipe/scroll works smoothly on the Kanban columns.',
      user: pm._id,
      task: tasks[1]._id,
      project: p1._id,
    },
    {
      content: 'Excited to see the milestone progress charts in the client view.',
      user: client._id,
      task: tasks[3]._id,
      project: p2._id,
    },
  ]);

  await Notification.create([
    {
      user: priya._id,
      message: 'You were assigned task: "Build Document Upload & Storage API"',
      type: 'task_assigned',
      isRead: false,
      relatedId: String(tasks[2]._id),
    },
    {
      user: rohan._id,
      message: 'Aarav Mehta commented on "Design Responsive Kanban & Task Drawer"',
      type: 'comment',
      isRead: false,
      relatedId: String(tasks[1]._id),
    },
    {
      user: pm._id,
      message: 'Task "Implement JWT & RBAC Middleware" moved to Completed',
      type: 'task_updated',
      isRead: true,
      relatedId: String(tasks[0]._id),
    },
  ]);

  console.log('Seeded FlowForge database successfully!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
