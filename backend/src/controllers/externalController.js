const externalService = require('../services/externalService');
const ApiResponse = require('../utils/ApiResponse');

class ExternalController {
  async getUsers(req, res, next) {
    try {
      const result = await externalService.getExternalUsers();
      return ApiResponse.success(res, result, 'External users retrieved');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ExternalController();
