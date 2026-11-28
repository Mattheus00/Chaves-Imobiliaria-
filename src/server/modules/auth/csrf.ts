function bufferToHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message),
  );
  return bufferToHex(sig);
}

export async function createCsrfToken(secret: string): Promise<string> {
  const nonce = bufferToHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  const ts = Date.now().toString(36);
  const payload = `${nonce}.${ts}`;
  const sig = await hmac(secret, payload);
  return `${payload}.${sig}`;
}

export async function verifyCsrfToken(
  secret: string,
  token: string | null | undefined,
  maxAgeMs = 1000 * 60 * 60 * 8,
): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [nonce, ts, sig] = parts;
  if (!nonce || !ts || !sig) return false;

  const expected = await hmac(secret, `${nonce}.${ts}`);
  if (expected.length !== sig.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i++) {
    mismatch |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  }
  if (mismatch !== 0) return false;

  const issued = parseInt(ts, 36);
  if (Number.isNaN(issued)) return false;
  return Date.now() - issued <= maxAgeMs;
}
