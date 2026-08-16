const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required()
    .messages({ 'any.required': 'Name is required' }),
  email: Joi.string().email().required()
    .messages({ 'string.email': 'Must be a valid email address' }),
  password: Joi.string().min(6).max(128).required()
    .messages({ 'string.min': 'Password must be at least 6 characters' }),
  role: Joi.string().valid('admin', 'manager', 'member').default('member'),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

module.exports = { registerSchema, loginSchema };
