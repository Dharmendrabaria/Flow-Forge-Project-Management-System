import express from 'express';
import Milestone from '../models/Milestone.js';
import Project from '../models/Project.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const filter = req.query.project ? { project: req.query.project } : {};
    const milestones = await Milestone.find(filter)
      .populate('project', 'name status startDate endDate')
      .sort({ dueDate: 1 });
    res.json(milestones);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const { title, description, dueDate, status, project } = req.body;
    if (!title || !dueDate || !project) {
      return res.status(400).json({ message: 'Title, project, and due date are required' });
    }
    const parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid milestone due date' });
    }
    const proj = await Project.findById(project);
    if (!proj) {
      return res.status(404).json({ message: 'Project not found' });
    }
    if (parsedDate < new Date(proj.startDate)) {
      return res.status(400).json({
        message: `Milestone due date cannot be earlier than project start date (${new Date(proj.startDate).toLocaleDateString()})`,
      });
    }

    const milestone = await Milestone.create({
      title,
      description,
      dueDate: parsedDate,
      status: status || 'Pending',
      project,
    });
    const populated = await Milestone.findById(milestone._id).populate('project', 'name status');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    if (req.body.dueDate) {
      const parsedDate = new Date(req.body.dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: 'Invalid milestone due date' });
      }
    }
    const milestone = await Milestone.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('project', 'name status');
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });
    res.json(milestone);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const milestone = await Milestone.findByIdAndDelete(req.params.id);
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });
    res.json({ message: 'Milestone deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
