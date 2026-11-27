import { HttpStatus, ErrorCode } from '../constants/httpStatusCodes.js';

export class AppError extends Error {
  constructor(
    message,
    statusCode = HttpStatus.INTERNAL_SERVER_ERROR,
    code = ErrorCode.INTERNAL_ERROR,
    details = null,
    isOperational = true
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation failed', details = null) {
    super(message, HttpStatus.BAD_REQUEST, ErrorCode.VALIDATION_ERROR, details);
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource', id = null) {
    const message = id ? `${resource} with identifier '${id}' was not found.` : `${resource} was not found.`;
    super(message, HttpStatus.NOT_FOUND, ErrorCode.NOT_FOUND, { resource, id });
  }
}

export class ConflictError extends AppError {
  constructor(message = 'A resource with these details already exists.', details = null) {
    super(message, HttpStatus.CONFLICT, ErrorCode.CONFLICT, details);
  }
}
