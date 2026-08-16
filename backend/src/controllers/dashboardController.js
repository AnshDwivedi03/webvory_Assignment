const dashboardService = require('../services/dashboardService');
const ApiResponse = require('../utils/ApiResponse');

class DashboardController {
  async getStats(req, res, next) {
    try {
      const stats = await dashboardService.getStats(req.user.id);
      return ApiResponse.success(res, stats, 'Dashboard stats retrieved');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
