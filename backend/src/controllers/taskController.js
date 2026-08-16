const taskService = require('../services/taskService');
const ApiResponse = require('../utils/ApiResponse');

class TaskController {
  async getAll(req, res, next) {
    try {
      const { tasks, pagination } = await taskService.getAllTasks(req.query);
      return ApiResponse.success(res, tasks, 'Tasks retrieved', 200, pagination);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const task = await taskService.getTaskById(req.params.id);
      return ApiResponse.success(res, task);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const task = await taskService.createTask(req.body, req.user.id);
      return ApiResponse.created(res, task, 'Task created successfully');
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const task = await taskService.updateTask(req.params.id, req.body, req.user.id);
      return ApiResponse.success(res, task, 'Task updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await taskService.deleteTask(req.params.id);
      return ApiResponse.success(res, null, 'Task deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addComment(req, res, next) {
    try {
      const comment = await taskService.addComment(
        req.params.id,
        req.user.id,
        req.body.comment
      );
      return ApiResponse.created(res, comment, 'Comment added successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TaskController();
