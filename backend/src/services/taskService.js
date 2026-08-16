const taskRepository = require('../repositories/taskRepository');
const commentRepository = require('../repositories/commentRepository');
const activityLogRepository = require('../repositories/activityLogRepository');
const ApiError = require('../utils/ApiError');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

class TaskService {
  /**
   * Get all tasks with filters, sorting, and pagination.
   */
  async getAllTasks(query) {
    const { page, limit, offset } = getPagination(query);
    const where = taskRepository.buildWhereClause(query);

    const sortBy = query.sort_by || 'created_at';
    const sortOrder = query.sort_order || 'DESC';
    const order = [[sortBy, sortOrder.toUpperCase()]];

    const { tasks, total } = await taskRepository.findAll({ where, order, limit, offset });
    const pagination = getPaginationMeta(page, limit, total);

    return { tasks, pagination };
  }

  /**
   * Get a single task by ID with comments and activity.
   */
  async getTaskById(id) {
    const task = await taskRepository.findById(id);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }
    return task;
  }

  /**
   * Create a new task.
   */
  async createTask(data, userId) {
    const task = await taskRepository.create({
      ...data,
      created_by: userId,
    });

    // Log activity
    await activityLogRepository.create({
      task_id: task.id,
      user_id: userId,
      action: 'task_created',
      new_value: task.title,
    });

    return taskRepository.findById(task.id);
  }

  /**
   * Update a task.
   */
  async updateTask(id, data, userId) {
    const existingTask = await taskRepository.findById(id);
    if (!existingTask) {
      throw ApiError.notFound('Task not found');
    }

    // Track changes for activity log
    const activities = [];

    if (data.status && data.status !== existingTask.status) {
      activities.push({
        task_id: id,
        user_id: userId,
        action: 'status_changed',
        old_value: existingTask.status,
        new_value: data.status,
      });
    }

    if (data.priority && data.priority !== existingTask.priority) {
      activities.push({
        task_id: id,
        user_id: userId,
        action: 'priority_changed',
        old_value: existingTask.priority,
        new_value: data.priority,
      });
    }

    if (data.assigned_to && data.assigned_to !== existingTask.assigned_to) {
      activities.push({
        task_id: id,
        user_id: userId,
        action: 'assigned',
        old_value: existingTask.assigned_to,
        new_value: data.assigned_to,
      });
    }

    if (data.title && data.title !== existingTask.title) {
      activities.push({
        task_id: id,
        user_id: userId,
        action: 'title_changed',
        old_value: existingTask.title,
        new_value: data.title,
      });
    }

    // Update the task
    const updatedTask = await taskRepository.update(id, data);

    // Log activities
    if (activities.length > 0) {
      await activityLogRepository.bulkCreate(activities);
    }

    return taskRepository.findById(id);
  }

  /**
   * Delete a task.
   */
  async deleteTask(id) {
    const deleted = await taskRepository.delete(id);
    if (!deleted) {
      throw ApiError.notFound('Task not found');
    }
    return true;
  }

  /**
   * Add a comment to a task.
   */
  async addComment(taskId, userId, commentText) {
    // Verify task exists
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    const comment = await commentRepository.create({
      task_id: taskId,
      user_id: userId,
      comment: commentText,
    });

    // Log activity
    await activityLogRepository.create({
      task_id: taskId,
      user_id: userId,
      action: 'comment_added',
      new_value: commentText.substring(0, 100),
    });

    return comment;
  }
}

module.exports = new TaskService();
