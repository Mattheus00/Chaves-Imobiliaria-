import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "../../db/client";
import { admins } from "../../db/schema";
import {
  ForbiddenError,
  RateLimitError,
  UnauthorizedError,
  ValidationError,
} from "../../http/errors";
import { verifyPassword } from "./password";
import {
  buildSessionCookie,
  clearSessionCookie,
  createSession,
  destroySession,
  getSessionIdFromCookie,
} from "./session";
import { verifyCsrfToken } from "./csrf";
import { checkRateLimit, clientIp } from "./rate-limit";

export const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(8).max(200),
  csrfToken: z.string().min(10),
});

export type LoginInput = z.infer<typeof loginSchema>;

export async function login(
  db: Db,
  input: unknown,
  opts: { csrfSecret: string; request: Request; secure: boolean },
): Promise<{ sessionCookie: string }> {
  const ip = clientIp(opts.request);
  const limit = checkRateLimit(`login:${ip}`);
  if (!limit.ok) {
    throw new RateLimitError(undefined, limit.retryAfterSec);
  }

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError("Dados inválidos", parsed.error.flatten());
  }

  const csrfOk = await verifyCsrfToken(opts.csrfSecret, parsed.data.csrfToken);
  if (!csrfOk) {
    throw new ForbiddenError("CSRF inválido");
  }

  const [admin] = await db
    .select()
    .from(admins)
    .where(eq(admins.email, parsed.data.email.toLowerCase()))
    .limit(1);

  if (!admin || !(await verifyPassword(parsed.data.password, admin.passwordHash))) {
    throw new UnauthorizedError("E-mail ou senha incorretos");
  }

  const sessionId = await createSession(db, admin.id);
  return { sessionCookie: buildSessionCookie(sessionId, opts.secure) };
}

export async function logout(
  db: Db,
  request: Request,
  secure: boolean,
): Promise<{ clearCookie: string }> {
  const sessionId = getSessionIdFromCookie(request.headers.get("cookie"));
  if (sessionId) {
    await destroySession(db, sessionId);
  }
  return { clearCookie: clearSessionCookie(secure) };
}

export async function assertCsrf(
  secret: string,
  token: string | null | undefined,
): Promise<void> {
  const ok = await verifyCsrfToken(secret, token);
  if (!ok) throw new ForbiddenError("CSRF inválido");
}
