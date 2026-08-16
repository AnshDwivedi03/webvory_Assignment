const { ActivityLog, User } = require('../models');

class ActivityLogRepository {
  /**
   * Find all activity logs for a task.
   */
  async findByTaskId(taskId) {
    return ActivityLog.findAll({
      where: { task_id: taskId },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatar_url'] }],
      order: [['created_at', 'DESC']],
    });
  }

  /**
   * Create a new activity log entry.
   */
  async create(data) {
    return ActivityLog.create(data);
  }

  /**
   * Bulk create multiple activity log entries.
   */
  async bulkCreate(entries) {
    return ActivityLog.bulkCreate(entries);
  }
}

module.exports = new ActivityLogRepository();
