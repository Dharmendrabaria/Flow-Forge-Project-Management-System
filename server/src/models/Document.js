import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true, maxlength: 255 },
    originalName: { type: String, required: true, maxlength: 255 },
    fileType: { type: String, required: true, maxlength: 100 },
    fileSize: { type: Number, required: true },
    filePath: { type: String, required: true, maxlength: 500 },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Document', documentSchema);
