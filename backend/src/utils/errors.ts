export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code = 'APP_ERROR',
    public details?: unknown
  ) {
    super(message);
  }
}

export const notFound = (message = 'Resource not found.') => new AppError(404, message, 'NOT_FOUND');
export const forbidden = (message = 'You are not allowed to perform this action.') =>
  new AppError(403, message, 'FORBIDDEN');
export const unauthorized = (message = 'Authentication required.') =>
  new AppError(401, message, 'UNAUTHORIZED');
