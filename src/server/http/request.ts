/** Lê body JSON ou form-urlencoded/multipart como objeto plano. */
export async function readBody(
  request: Request,
): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return (await request.json()) as Record<string, unknown>;
  }
  const form = await request.formData();
  return Object.fromEntries(form.entries());
}

export async function readJson(request: Request): Promise<unknown> {
  return request.json();
}
