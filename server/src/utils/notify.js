import Notification from '../models/Notification.js';

export const createNotification = async ({ userId, message, type = 'project_update', relatedId = '' }) => {
  if (!userId) return null;
  try {
    return await Notification.create({
      user: userId,
      message,
      type,
      relatedId: String(relatedId || ''),
    });
  } catch {
    return null;
  }
};
