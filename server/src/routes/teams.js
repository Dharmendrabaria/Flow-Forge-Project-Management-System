import express from 'express';
import Team from '../models/Team.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const teams = await Team.find()
      .populate('lead', 'name email role avatarColor title')
      .populate('members', 'name email role avatarColor title')
      .sort({ createdAt: -1 });
    res.json(teams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const { teamName, description, lead, members } = req.body;
    if (!teamName) return res.status(400).json({ message: 'Team name is required' });
    const team = await Team.create({ teamName, description, lead: lead || null, members: members || [] });
    const populated = await Team.findById(team._id)
      .populate('lead', 'name email role avatarColor title')
      .populate('members', 'name email role avatarColor title');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const { teamName, description, lead, members } = req.body;
    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { teamName, description, lead: lead || null, members: members || [] },
      { new: true, runValidators: true }
    )
      .populate('lead', 'name email role avatarColor title')
      .populate('members', 'name email role avatarColor title');
    if (!team) return res.status(404).json({ message: 'Team not found' });
    res.json(team);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) return res.status(404).json({ message: 'Team not found' });
    res.json({ message: 'Team deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
