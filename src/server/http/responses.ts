export function jsonOk<T>(data: T, status = 200, headers?: HeadersInit): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

export function jsonError(
  message: string,
  status: number,
  details?: unknown,
  headers?: HeadersInit,
): Response {
  return new Response(JSON.stringify({ error: message, details }), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

export function redirect(location: string, headers?: HeadersInit): Response {
  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      ...headers,
    },
  });
}
