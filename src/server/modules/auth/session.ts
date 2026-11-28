import { eq, and, gt } from "drizzle-orm";
import { SESSION_COOKIE, SESSION_DAYS } from "@shared/constants";
import type { Db } from "../../db/client";
import { admins, sessions } from "../../db/schema";
import type { AdminSessionDto } from "@shared/dto";

function bufferToHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function createSessionId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return bufferToHex(bytes.buffer);
}

export function sessionExpiryDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + SESSION_DAYS);
  return date.toISOString();
}

export async function createSession(db: Db, adminId: string): Promise<string> {
  const id = createSessionId();
  await db.insert(sessions).values({
    id,
    adminId,
    expiresAt: sessionExpiryDate(),
  });
  return id;
}

export async function destroySession(db: Db, sessionId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}

export async function getAdminFromSession(
  db: Db,
  sessionId: string | undefined,
): Promise<AdminSessionDto | null> {
  if (!sessionId) return null;

  const now = new Date().toISOString();
  const rows = await db
    .select({
      id: admins.id,
      email: admins.email,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .innerJoin(admins, eq(sessions.adminId, admins.id))
    .where(and(eq(sessions.id, sessionId), gt(sessions.expiresAt, now)))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  return { id: row.id, email: row.email };
}

export function getSessionIdFromCookie(
  cookieHeader: string | null,
): string | undefined {
  if (!cookieHeader) return undefined;
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  return match?.slice(SESSION_COOKIE.length + 1);
}

export function buildSessionCookie(sessionId: string, secure: boolean): string {
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const parts = [
    `${SESSION_COOKIE}=${sessionId}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(secure: boolean): string {
  const parts = [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export { SESSION_COOKIE };
