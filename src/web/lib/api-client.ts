import type { ApiErrorBody, PropertyStatus } from "@shared/dto";

export class ApiClientError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & ApiErrorBody;
  if (!res.ok) {
    throw new ApiClientError(
      data.error || `Erro HTTP ${res.status}`,
      res.status,
      data.details,
    );
  }
  return data;
}

export const apiClient = {
  async get<T>(url: string): Promise<T> {
    const res = await fetch(url, { method: "GET" });
    return parseJson<T>(res);
  },

  async postJson<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return parseJson<T>(res);
  },

  async putJson<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return parseJson<T>(res);
  },

  async patchJson<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return parseJson<T>(res);
  },

  async deleteJson<T>(
    url: string,
    body: unknown,
    headers?: HeadersInit,
  ): Promise<T> {
    const res = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify(body),
    });
    return parseJson<T>(res);
  },

  async postForm<T>(url: string, form: FormData): Promise<T> {
    const res = await fetch(url, { method: "POST", body: form });
    return parseJson<T>(res);
  },
};

export async function savePropertyStatus(
  propertyId: string,
  status: PropertyStatus,
  csrfToken: string,
): Promise<PropertyStatus> {
  const saved = await apiClient.patchJson<{ status: PropertyStatus }>(
    `/api/admin/properties/${propertyId}/status`,
    { status, csrfToken },
  );
  return saved.status;
}
