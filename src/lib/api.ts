import type { ApiResponse } from "./types";

// An error from our API, with the HTTP status and (for 400s) a message per form field
export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[] | undefined>;

  constructor(message: string, status: number, errors?: Record<string, string[] | undefined>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

type Options = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
};

// One place for every API call.
// The path is relative ("/api/..."), so it goes to our own domain and next.config.ts
// forwards it to Express. The browser sends the httpOnly cookie automatically:
// our JavaScript never sees or stores the token.
export async function api<T>(path: string, { method = "GET", body }: Options = {}) {
  // A file upload (FormData) is sent as-is: the browser sets the multipart Content-Type
  // with the right boundary itself. Everything else is sent as JSON.
  const isForm = body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    method,
    headers: body !== undefined && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  let json: ApiResponse<T> & { errors?: Record<string, string[]> };
  try {
    json = await res.json();
  } catch {
    throw new ApiError("Server is not responding. Please try again.", res.status);
  }

  if (!res.ok || !json.success) {
    throw new ApiError(json.message ?? "Something went wrong", res.status, json.errors);
  }
  return json;
}
