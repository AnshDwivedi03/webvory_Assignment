const { Comment, User } = require('../models');

class CommentRepository {
  /**
   * Find all comments for a task.
   */
  async findByTaskId(taskId) {
    return Comment.findAll({
      where: { task_id: taskId },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatar_url'] }],
      order: [['created_at', 'DESC']],
    });
  }

  /**
   * Create a new comment.
   */
  async create(data) {
    return Comment.create(data);
  }
}

module.exports = new CommentRepository();
