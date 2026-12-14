const Notification = require('../models/Notification');

const createNotification = async ({ user, title, message, type = 'system', link = '' }) => {
  try {
    if (!user) return null;
    return await Notification.create({
      user,
      title,
      message,
      type,
      link,
    });
  } catch (err) {
    console.error('Notification error:', err.message);
    return null;
  }
};

module.exports = { createNotification };
