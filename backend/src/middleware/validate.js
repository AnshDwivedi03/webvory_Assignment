const ApiError = require('../utils/ApiError');

/**
 * Joi validation middleware factory.
 * Validates request body, query, or params against a Joi schema.
 *
 * @param {Object} schema - Joi schema object with optional body, query, params keys
 * @returns Express middleware function
 *
 * Usage:
 *   validate({ body: createTaskSchema })
 *   validate({ query: taskQuerySchema })
 */
function validate(schema) {
  return (req, res, next) => {
    const errors = [];

    for (const [source, joiSchema] of Object.entries(schema)) {
      if (!req[source]) continue;

      const { error, value } = joiSchema.validate(req[source], {
        abortEarly: false,
        stripUnknown: true,
        convert: true,
      });

      if (error) {
        error.details.forEach((detail) => {
          errors.push({
            field: detail.path.join('.'),
            message: detail.message.replace(/"/g, ''),
          });
        });
      } else {
        // Replace req data with validated/sanitized data
        req[source] = value;
      }
    }

    if (errors.length > 0) {
      return next(ApiError.badRequest('Validation failed', errors));
    }

    next();
  };
}

module.exports = validate;
