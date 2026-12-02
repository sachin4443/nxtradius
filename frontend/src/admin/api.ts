export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;
  constructor(status: number, message: string, data: Record<string, unknown> = {}) { super(message); this.status = status; this.data = data; }
}

/** JSON fetch for the admin API (cookie auth, same origin). */
export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init;
  const res = await fetch(`/api/admin${path}`, {
    credentials: 'same-origin',
    ...rest,
    headers: { ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(rest.headers ?? {}) },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { message?: string }).message ?? `Request failed (${res.status})`, data as Record<string, unknown>);
  return data as T;
}

export interface Enquiry {
  id: number; createdAt: string; name: string; company: string; email: string; mobile: string; product: string; productName: string;
  enquiryType: string; message: string; page: string; ipAddress: string; status: string; adminNote: string; emailSent: boolean; updatedAt?: string;
}

export const statuses = ['New', 'Contacted', 'Qualified', 'Closed', 'Spam'];
export const statusColor: Record<string, string> = { New: 'blue', Contacted: 'violet', Qualified: 'orange', Closed: 'green', Spam: 'gray' };
