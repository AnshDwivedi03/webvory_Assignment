const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { createTaskSchema, updateTaskSchema, taskQuerySchema, addCommentSchema } = require('../schemas/taskSchemas');

// All task routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     tags: [Tasks]
 *     summary: Get all tasks with filters and pagination
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pending, in_progress, completed, blocked] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [low, medium, high, urgent] }
 *       - in: query
 *         name: assignee
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: sort_by
 *         schema: { type: string, enum: [title, status, priority, due_date, created_at, updated_at] }
 *       - in: query
 *         name: sort_order
 *         schema: { type: string, enum: [asc, desc] }
 *     responses:
 *       200: { description: List of tasks with pagination }
 */
router.get('/', validate({ query: taskQuerySchema }), taskController.getAll);

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     tags: [Tasks]
 *     summary: Get task by ID with comments and activity
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Task details }
 *       404: { description: Task not found }
 */
router.get('/:id', taskController.getById);

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     tags: [Tasks]
 *     summary: Create a new task
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               status: { type: string, enum: [pending, in_progress, completed, blocked] }
 *               priority: { type: string, enum: [low, medium, high, urgent] }
 *               assigned_to: { type: string, format: uuid }
 *               due_date: { type: string, format: date }
 *     responses:
 *       201: { description: Task created }
 */
router.post('/', validate({ body: createTaskSchema }), taskController.create);

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     tags: [Tasks]
 *     summary: Update a task
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               status: { type: string }
 *               priority: { type: string }
 *               assigned_to: { type: string }
 *               due_date: { type: string }
 *     responses:
 *       200: { description: Task updated }
 *       404: { description: Task not found }
 */
router.put('/:id', validate({ body: updateTaskSchema }), taskController.update);

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     tags: [Tasks]
 *     summary: Delete a task
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Task deleted }
 *       404: { description: Task not found }
 */
router.delete('/:id', taskController.delete);

/**
 * @swagger
 * /api/tasks/{id}/comments:
 *   post:
 *     tags: [Tasks]
 *     summary: Add a comment to a task
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [comment]
 *             properties:
 *               comment: { type: string }
 *     responses:
 *       201: { description: Comment added }
 */
router.post('/:id/comments', validate({ body: addCommentSchema }), taskController.addComment);

module.exports = router;
