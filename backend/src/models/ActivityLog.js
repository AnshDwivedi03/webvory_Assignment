const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ActivityLog = sequelize.define('ActivityLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  task_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'tasks',
      key: 'id',
    },
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  action: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: 'e.g., status_changed, priority_changed, assigned, comment_added, task_created, task_updated',
  },
  old_value: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  new_value: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
}, {
  tableName: 'activity_logs',
  timestamps: true,
  underscored: true,
  updatedAt: false,
});

module.exports = ActivityLog;
