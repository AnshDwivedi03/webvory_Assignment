const taskRepository = require('../repositories/taskRepository');
const { Task } = require('../models');

class DashboardService {
  /**
   * Get dashboard statistics.
   */
  async getStats(userId) {
    const [statusCounts, overdue, myTasks, totalTasks] = await Promise.all([
      taskRepository.countByStatus(),
      taskRepository.countOverdue(),
      taskRepository.countByAssignee(userId),
      Task.count(),
    ]);

    return {
      total: totalTasks,
      pending: statusCounts.pending,
      in_progress: statusCounts.in_progress,
      completed: statusCounts.completed,
      blocked: statusCounts.blocked,
      overdue,
      my_tasks: myTasks,
    };
  }
}

module.exports = new DashboardService();
