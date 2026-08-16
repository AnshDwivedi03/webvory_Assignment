const { Op } = require('sequelize');
const { Task, User, Comment, ActivityLog } = require('../models');

class TaskRepository {
  /**
   * Find all tasks with filters, search, sorting, and pagination.
   */
  async findAll({ where = {}, order = [['created_at', 'DESC']], limit = 20, offset = 0 }) {
    const { count, rows } = await Task.findAndCountAll({
      where,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar_url'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
      ],
      order,
      limit,
      offset,
      distinct: true,
    });

    return { tasks: rows, total: count };
  }

  /**
   * Find a single task by ID with all relations.
   */
  async findById(id) {
    return Task.findByPk(id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar_url', 'role'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_url'] },
        {
          model: Comment,
          as: 'comments',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatar_url'] }],
          order: [['created_at', 'DESC']],
        },
        {
          model: ActivityLog,
          as: 'activities',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatar_url'] }],
          order: [['created_at', 'DESC']],
        },
      ],
      order: [
        [{ model: Comment, as: 'comments' }, 'created_at', 'DESC'],
        [{ model: ActivityLog, as: 'activities' }, 'created_at', 'DESC'],
      ],
    });
  }

  /**
   * Create a new task.
   */
  async create(data) {
    return Task.create(data);
  }

  /**
   * Update a task by ID.
   */
  async update(id, data) {
    const task = await Task.findByPk(id);
    if (!task) return null;
    await task.update(data);
    return task;
  }

  /**
   * Delete a task by ID.
   */
  async delete(id) {
    const task = await Task.findByPk(id);
    if (!task) return false;
    await task.destroy();
    return true;
  }

  /**
   * Count tasks by status.
   */
  async countByStatus() {
    const results = await Task.findAll({
      attributes: [
        'status',
        [Task.sequelize.fn('COUNT', Task.sequelize.col('id')), 'count'],
      ],
      group: ['status'],
      raw: true,
    });

    const counts = { pending: 0, in_progress: 0, completed: 0, blocked: 0 };
    results.forEach((r) => {
      counts[r.status] = parseInt(r.count, 10);
    });
    return counts;
  }

  /**
   * Count overdue tasks (due_date < today AND status NOT completed).
   */
  async countOverdue() {
    return Task.count({
      where: {
        due_date: { [Op.lt]: new Date().toISOString().split('T')[0] },
        status: { [Op.ne]: 'completed' },
      },
    });
  }

  /**
   * Count tasks assigned to a specific user.
   */
  async countByAssignee(userId) {
    return Task.count({
      where: { assigned_to: userId },
    });
  }

  /**
   * Build Sequelize where clause from query params.
   */
  buildWhereClause(query) {
    const where = {};

    if (query.status) {
      where.status = query.status;
    }
    if (query.priority) {
      where.priority = query.priority;
    }
    if (query.assignee) {
      where.assigned_to = query.assignee;
    }
    if (query.search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${query.search}%` } },
        { description: { [Op.iLike]: `%${query.search}%` } },
      ];
    }

    return where;
  }
}

module.exports = new TaskRepository();
