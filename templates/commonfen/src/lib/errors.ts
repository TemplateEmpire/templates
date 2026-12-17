export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 500,
    public readonly details?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  // Generic 404 by default — exposing the IDs the caller queried makes this
  // a free enumeration oracle on user-owned or permission-scoped resources.
  // Pass `{ exposeId: true }` only for clearly public resources where the ID
  // is already known to the caller (e.g. /docs/<slug>).
  constructor(resource: string, id: string, opts: { exposeId?: boolean } = {}) {
    const message = opts.exposeId
      ? `${resource} with ID ${id} not found`
      : `${resource} not found`;
    super('NOT_FOUND', message, 404);
  }
}

export class ValidationError extends AppError {
  constructor(details: Array<{ field: string; message: string }>) {
    super('VALIDATION_ERROR', 'Input validation failed', 400, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super('UNAUTHORIZED', message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super('FORBIDDEN', message, 403);
  }
}

export class RateLimitError extends AppError {
  public readonly retryAfter: number;
  constructor(retryAfter: number) {
    super('RATE_LIMITED', `Too many requests. Retry after ${retryAfter}s`, 429);
    this.retryAfter = retryAfter;
  }
}

/**
 * 402 Payment Required — used here for free-tier API key / webhook quota
 * limits. Despite the name, no Stripe / billing path ships in this template;
 * the status code communicates "this account is at its included quota" so a
 * future paid tier can wire it up to a real plan without changing the
 * public error contract.
 */
export class PaymentRequiredError extends AppError {
  constructor(code: string, message: string) {
    super(code, message, 402);
  }
}

export class ConflictError extends AppError {
  constructor(code: string, message: string) {
    super(code, message, 409);
  }
}

export class AccountLockedError extends AppError {
  public readonly retryAfter: number;
  constructor(retryAfter: number) {
    super(
      'ACCOUNT_LOCKED',
      `Account temporarily locked due to too many failed login attempts. Try again in ${retryAfter}s.`,
      423,
    );
    this.retryAfter = retryAfter;
  }
}
