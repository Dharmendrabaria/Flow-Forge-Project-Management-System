import express from 'express';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Milestone from '../models/Milestone.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('createdBy', 'name email role avatarColor')
      .populate({
        path: 'team',
        populate: { path: 'members', select: 'name email role avatarColor title' },
      })
      .sort({ createdAt: -1 });

    const tasks = await Task.find({}, 'project status');
    const enriched = projects.map((p) => {
      const pTasks = tasks.filter((t) => String(t.project) === String(p._id) && t.status !== 'Cancelled');
      const completed = pTasks.filter((t) => t.status === 'Completed').length;
      const progress = pTasks.length > 0 ? Math.round((completed / pTasks.length) * 100) : 0;
      return {
        ...p.toObject(),
        taskStats: { total: pTasks.length, completed, progress },
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const { name, description, startDate, endDate, priority, status, team } = req.body;
    if (!name || !startDate || !endDate) {
      return res.status(400).json({ message: 'Project name, start date, and end date are required' });
    }
    const project = await Project.create({
      name,
      description,
      startDate,
      endDate,
      priority: priority || 'Medium',
      status: status || 'Active',
      team: team || null,
      createdBy: req.user._id,
    });
    const populated = await Project.findById(project._id)
      .populate('createdBy', 'name email role avatarColor')
      .populate('team');
    res.status(201).json({ ...populated.toObject(), taskStats: { total: 0, completed: 0, progress: 0 } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const { name, description, startDate, endDate, priority, status, team } = req.body;
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { name, description, startDate, endDate, priority, status, team: team || null },
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'name email role avatarColor')
      .populate('team');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    await Task.deleteMany({ project: project._id });
    await Milestone.deleteMany({ project: project._id });
    res.json({ message: 'Project and related items deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
