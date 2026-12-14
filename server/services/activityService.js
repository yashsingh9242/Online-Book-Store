const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({
  user = null,
  role = 'system',
  action,
  entityType = '',
  entityId = '',
  description,
  ipAddress = '',
  metadata = {},
}) => {
  try {
    await ActivityLog.create({
      user: user?._id || user || null,
      role: user?.role || role,
      action,
      entityType,
      entityId: entityId ? String(entityId) : '',
      description,
      ipAddress,
      metadata,
    });
  } catch (err) {
    console.error('ActivityLog error:', err.message);
  }
};

module.exports = { logActivity };
