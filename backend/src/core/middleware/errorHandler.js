import { AppError } from '../errors/AppError.js';
import { errorResponse } from '../http/response.js';
import { logger } from '../logging/logger.js';
import { config } from '../config/index.js';
import { HttpStatus, ErrorCode } from '../constants/httpStatusCodes.js';

export function errorHandlerMiddleware(err, req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    logger.warn({ err, correlationId: req.correlationId }, 'Malformed JSON request body');
    return errorResponse(res, {
      statusCode: HttpStatus.BAD_REQUEST,
      code: ErrorCode.VALIDATION_ERROR,
      message: 'Malformed JSON in request body.',
    });
  }

  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error({ err, correlationId: req.correlationId }, 'Non-operational AppError');
    } else {
      logger.warn({ err, correlationId: req.correlationId }, err.message);
    }

    return errorResponse(res, {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      details: err.details,
    });
  }

  logger.error({ err, correlationId: req.correlationId }, 'Unhandled error');

  const isProduction = config.NODE_ENV === 'production';
  return errorResponse(res, {
    statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
    code: ErrorCode.INTERNAL_ERROR,
    message: isProduction ? 'An unexpected error occurred.' : err.message || 'An unexpected error occurred.',
  });
}
