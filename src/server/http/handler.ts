import type { APIContext, APIRoute } from "astro";
import {
  AppError,
  RateLimitError,
  UnauthorizedError,
} from "./errors";
import { jsonError } from "./responses";

type HandlerOptions = {
  /** Exige `context.locals.admin` autenticado. */
  requireAuth?: boolean;
};

type RouteHandler = (context: APIContext) => Promise<Response> | Response;

export function createHandler(
  handler: RouteHandler,
  options: HandlerOptions = {},
): APIRoute {
  return async (context) => {
    try {
      if (options.requireAuth && !context.locals.admin) {
        throw new UnauthorizedError();
      }
      return await handler(context);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

export function toErrorResponse(error: unknown): Response {
  if (error instanceof RateLimitError) {
    return jsonError(error.message, error.status, error.details, {
      "Retry-After": String(error.retryAfterSec),
    });
  }
  if (error instanceof AppError) {
    return jsonError(error.message, error.status, error.details);
  }
  console.error(error);
  return jsonError("Erro interno", 500);
}
