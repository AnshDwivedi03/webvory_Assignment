/**
 * Standardized API response wrapper.
 * Ensures all API responses have a consistent shape.
 */
class ApiResponse {
  static success(res, data, message = 'Success', statusCode = 200, pagination = null) {
    const response = {
      success: true,
      message,
      data,
    };
    if (pagination) {
      response.pagination = pagination;
    }
    return res.status(statusCode).json(response);
  }

  static created(res, data, message = 'Created successfully') {
    return ApiResponse.success(res, data, message, 201);
  }

  static noContent(res) {
    return res.status(204).send();
  }

  static error(res, statusCode, message, errors = []) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors: errors.length > 0 ? errors : undefined,
    });
  }
}

module.exports = ApiResponse;
