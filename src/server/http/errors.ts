export class AppError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status = 500, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Dados inválidos", details?: unknown) {
    super(message, 400, details);
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Não autenticado") {
    super(message, 401);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Acesso negado") {
    super(message, 403);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Não encontrado") {
    super(message, 404);
    this.name = "NotFoundError";
  }
}

export class RateLimitError extends AppError {
  readonly retryAfterSec: number;

  constructor(message = "Muitas tentativas. Tente novamente mais tarde.", retryAfterSec = 60) {
    super(message, 429);
    this.name = "RateLimitError";
    this.retryAfterSec = retryAfterSec;
  }
}
