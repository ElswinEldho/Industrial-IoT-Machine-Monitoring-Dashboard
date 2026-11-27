import { HttpStatus } from '../constants/httpStatusCodes.js';

export function successResponse(
  res,
  {
    statusCode = HttpStatus.OK,
    message = 'Operation completed successfully',
    data = null,
    meta = null,
  } = {}
) {
  const correlationId = res.getHeader?.('x-correlation-id') || res.req?.correlationId || null;
  const envelope = {
    success: true,
    message,
    data,
    correlationId,
    timestamp: new Date().toISOString(),
  };

  if (meta) {
    envelope.meta = meta;
  }

  return res.status(statusCode).json(envelope);
}

export function paginatedResponse(
  res,
  { message = 'Data retrieved successfully', data = [], pagination }
) {
  const correlationId = res.getHeader?.('x-correlation-id') || res.req?.correlationId || null;
  return res.status(HttpStatus.OK).json({
    success: true,
    message,
    data,
    pagination,
    correlationId,
    timestamp: new Date().toISOString(),
  });
}

export function errorResponse(
  res,
  {
    statusCode = HttpStatus.INTERNAL_SERVER_ERROR,
    code = 'INTERNAL_ERROR',
    message = 'An unexpected error occurred',
    details = null,
  } = {}
) {
  const correlationId = res.getHeader?.('x-correlation-id') || res.req?.correlationId || null;
  const envelope = {
    success: false,
    error: {
      code,
      message,
    },
    correlationId,
    timestamp: new Date().toISOString(),
  };

  if (details) {
    envelope.error.details = details;
  }

  return res.status(statusCode).json(envelope);
}
