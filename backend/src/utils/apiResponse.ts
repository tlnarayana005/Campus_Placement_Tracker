import { Response } from 'express';

interface ApiResponseOptions {
  success: boolean;
  message: string;
  data?: unknown;
  error?: unknown;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

export const apiResponse = (
  res: Response,
  statusCode: number,
  options: ApiResponseOptions
) => {
  return res.status(statusCode).json({
    success: options.success,
    message: options.message,
    ...(options.data !== undefined && { data: options.data }),
    ...(options.error !== undefined && { error: options.error }),
    ...(options.meta && { meta: options.meta }),
    timestamp: new Date().toISOString(),
  });
};

export const successResponse = (res: Response, data: unknown, message = 'Success', statusCode = 200, meta?: ApiResponseOptions['meta']) => {
  return apiResponse(res, statusCode, { success: true, message, data, meta });
};

export const errorResponse = (res: Response, message: string, statusCode = 500, error?: unknown) => {
  return apiResponse(res, statusCode, { success: false, message, error });
};
