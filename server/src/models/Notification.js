import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, maxlength: 500 },
    type: {
      type: String,
      enum: ['task_assigned', 'task_updated', 'project_update', 'milestone', 'comment', 'deadline'],
      default: 'project_update',
      required: true,
    },
    isRead: { type: Boolean, default: false },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    relatedId: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);
