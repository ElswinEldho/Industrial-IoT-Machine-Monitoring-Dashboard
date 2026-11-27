import { ValidationError } from '../errors/AppError.js';

/**
 * Zod request validation middleware.
 * Validates req.body, req.query, and/or req.params against provided schemas.
 */
export function validateRequest({ body, query, params } = {}) {
  return (req, _res, next) => {
    try {
      if (body) {
        req.body = body.parse(req.body);
      }
      if (query) {
        req.query = query.parse(req.query);
      }
      if (params) {
        req.params = params.parse(req.params);
      }
      next();
    } catch (err) {
      if (err?.errors) {
        const details = err.errors.map((e) => ({
          path: e.path.join('.'),
          message: e.message,
        }));
        return next(new ValidationError('Request validation failed', details));
      }
      return next(err);
    }
  };
}
