import express from 'express';
import Task from '../models/Task.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const filter = {};
    if (req.query.project) filter.project = req.query.project;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;

    const tasks = await Task.find(filter)
      .populate('project', 'name status priority')
      .populate('assignedTo', 'name email role avatarColor title')
      .populate('createdBy', 'name email role')
      .populate('timeLogs.user', 'name avatarColor')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const { title, description, priority, dueDate, project, assignedTo, status } = req.body;
    if (!title || !dueDate || !project) {
      return res.status(400).json({ message: 'Task title, project, and due date are required' });
    }
    const initialStatus = status || (assignedTo ? 'Assigned' : 'Created');
    const task = await Task.create({
      title,
      description,
      priority: priority || 'Medium',
      dueDate,
      project,
      assignedTo: assignedTo || null,
      status: initialStatus,
      createdBy: req.user._id,
    });

    if (assignedTo) {
      await createNotification({
        userId: assignedTo,
        message: `You were assigned a new task: "${title}"`,
        type: 'task_assigned',
        relatedId: task._id,
      });
    }

    const populated = await Task.findById(task._id)
      .populate('project', 'name status priority')
      .populate('assignedTo', 'name email role avatarColor title')
      .populate('createdBy', 'name email role');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Task not found' });

    if (req.user.role === 'Client') {
      return res.status(403).json({ message: 'Clients cannot modify tasks' });
    }

    const { title, description, priority, dueDate, status, assignedTo } = req.body;

    // Team Members can update status (and notes) on tasks
    if (req.user.role === 'Team Member') {
      if (status) existing.status = status;
    } else {
      if (title !== undefined) existing.title = title;
      if (description !== undefined) existing.description = description;
      if (priority !== undefined) existing.priority = priority;
      if (dueDate !== undefined) existing.dueDate = dueDate;
      if (status !== undefined) existing.status = status;
      if (assignedTo !== undefined) {
        const prevAssignee = existing.assignedTo ? String(existing.assignedTo) : null;
        existing.assignedTo = assignedTo || null;
        if (assignedTo && String(assignedTo) !== prevAssignee) {
          if (existing.status === 'Created') existing.status = 'Assigned';
          await createNotification({
            userId: assignedTo,
            message: `You were assigned task: "${existing.title}"`,
            type: 'task_assigned',
            relatedId: existing._id,
          });
        }
      }
    }

    await existing.save();
    if (status && existing.createdBy && String(existing.createdBy) !== String(req.user._id)) {
      await createNotification({
        userId: existing.createdBy,
        message: `Task "${existing.title}" moved to ${existing.status}`,
        type: 'task_updated',
        relatedId: existing._id,
      });
    }

    const populated = await Task.findById(existing._id)
      .populate('project', 'name status priority')
      .populate('assignedTo', 'name email role avatarColor title')
      .populate('createdBy', 'name email role')
      .populate('timeLogs.user', 'name avatarColor');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/time', authenticate, async (req, res) => {
  try {
    if (req.user.role === 'Client') {
      return res.status(403).json({ message: 'Clients cannot log time' });
    }
    const { hours, note } = req.body;
    const numericHours = Number(hours);
    if (!numericHours || numericHours <= 0 || numericHours > 24) {
      return res.status(400).json({ message: 'Hours must be between 0.25 and 24' });
    }
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.timeLogs.push({ user: req.user._id, hours: numericHours, note: note || '' });
    await task.save();

    const populated = await Task.findById(task._id)
      .populate('project', 'name status priority')
      .populate('assignedTo', 'name email role avatarColor title')
      .populate('createdBy', 'name email role')
      .populate('timeLogs.user', 'name avatarColor');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
