const Joi = require('joi');

const createTaskSchema = Joi.object({
  title: Joi.string().min(2).max(255).required()
    .messages({ 'any.required': 'Task title is required' }),
  description: Joi.string().allow('', null).max(5000),
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'blocked').default('pending'),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
  assigned_to: Joi.string().uuid().allow(null),
  due_date: Joi.date().iso().allow(null),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(2).max(255),
  description: Joi.string().allow('', null).max(5000),
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'blocked'),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
  assigned_to: Joi.string().uuid().allow(null),
  due_date: Joi.date().iso().allow(null),
}).min(1).messages({ 'object.min': 'At least one field must be provided for update' });

const taskQuerySchema = Joi.object({
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'blocked'),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
  assignee: Joi.string().uuid(),
  search: Joi.string().max(100),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort_by: Joi.string().valid('title', 'status', 'priority', 'due_date', 'created_at', 'updated_at').default('created_at'),
  sort_order: Joi.string().valid('asc', 'desc').default('desc'),
});

const addCommentSchema = Joi.object({
  comment: Joi.string().min(1).max(2000).required()
    .messages({ 'any.required': 'Comment text is required' }),
});

module.exports = { createTaskSchema, updateTaskSchema, taskQuerySchema, addCommentSchema };
