import express from 'express';
import Comment from '../models/Comment.js';
import Task from '../models/Task.js';
import { authenticate } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const filter = {};
    if (req.query.task) filter.task = req.query.task;
    if (req.query.project) filter.project = req.query.project;

    const comments = await Comment.find(filter)
      .populate('user', 'name email role avatarColor title')
      .populate('task', 'title')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { content, task: taskId } = req.body;
    if (!content || !taskId) {
      return res.status(400).json({ message: 'Comment content and task are required' });
    }
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const comment = await Comment.create({
      content,
      user: req.user._id,
      task: task._id,
      project: task.project,
    });

    if (task.assignedTo && String(task.assignedTo) !== String(req.user._id)) {
      await createNotification({
        userId: task.assignedTo,
        message: `${req.user.name} commented on "${task.title}"`,
        type: 'comment',
        relatedId: task._id,
      });
    }

    const populated = await Comment.findById(comment._id)
      .populate('user', 'name email role avatarColor title')
      .populate('task', 'title');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (String(comment.user) !== String(req.user._id) && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }
    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
