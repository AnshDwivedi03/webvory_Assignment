const userService = require('../services/userService');
const ApiResponse = require('../utils/ApiResponse');

class UserController {
  async getAll(req, res, next) {
    try {
      const users = await userService.getAllUsers();
      return ApiResponse.success(res, users, 'Users retrieved');
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      return ApiResponse.created(res, user, 'User created successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
