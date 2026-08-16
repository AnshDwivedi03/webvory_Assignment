const User = require('./User');
const Task = require('./Task');
const Comment = require('./Comment');
const ActivityLog = require('./ActivityLog');

// ─── User ↔ Task Associations ──────────────────────────
// A user can be assigned many tasks
User.hasMany(Task, { foreignKey: 'assigned_to', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignee' });

// A user can create many tasks
User.hasMany(Task, { foreignKey: 'created_by', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// ─── Task ↔ Comment Associations ───────────────────────
Task.hasMany(Comment, { foreignKey: 'task_id', as: 'comments', onDelete: 'CASCADE' });
Comment.belongsTo(Task, { foreignKey: 'task_id', as: 'task' });

// ─── User ↔ Comment Associations ───────────────────────
User.hasMany(Comment, { foreignKey: 'user_id', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ─── Task ↔ ActivityLog Associations ───────────────────
Task.hasMany(ActivityLog, { foreignKey: 'task_id', as: 'activities', onDelete: 'CASCADE' });
ActivityLog.belongsTo(Task, { foreignKey: 'task_id', as: 'task' });

// ─── User ↔ ActivityLog Associations ───────────────────
User.hasMany(ActivityLog, { foreignKey: 'user_id', as: 'activities' });
ActivityLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  User,
  Task,
  Comment,
  ActivityLog,
};
