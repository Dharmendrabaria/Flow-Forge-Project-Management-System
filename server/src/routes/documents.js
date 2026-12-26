import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import Document from '../models/Document.js';
import { authenticate } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const filter = {};
    if (req.query.project) filter.project = req.query.project;
    if (req.query.task) filter.task = req.query.task;

    const docs = await Document.find(filter)
      .populate('project', 'name')
      .populate('task', 'title')
      .populate('uploadedBy', 'name role avatarColor')
      .sort({ createdAt: -1 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (req.user.role === 'Client') {
      return res.status(403).json({ message: 'Clients cannot upload documents' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const { project, task } = req.body;
    if (!project) {
      return res.status(400).json({ message: 'Project is required' });
    }

    const doc = await Document.create({
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileType: req.file.mimetype || path.extname(req.file.originalname),
      fileSize: req.file.size,
      filePath: `/uploads/${req.file.filename}`,
      project,
      task: task || null,
      uploadedBy: req.user._id,
    });

    const populated = await Document.findById(doc._id)
      .populate('project', 'name')
      .populate('task', 'title')
      .populate('uploadedBy', 'name role avatarColor');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    if (
      String(doc.uploadedBy) !== String(req.user._id) &&
      !['Admin', 'Project Manager'].includes(req.user.role)
    ) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const diskPath = path.join(uploadsDir, doc.fileName);
    if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);
    await doc.deleteOne();
    res.json({ message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
