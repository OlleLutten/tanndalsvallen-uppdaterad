export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export async function api<T>(path: string, method = "GET", data?: unknown): Promise<T> {
  const response = await fetch("/api" + path, {
    method, credentials: "same-origin", cache: "no-store",
    ...(data instanceof File ? { headers: {"Content-Type":data.type || "application/octet-stream"}, body:data }
      : data !== undefined ? { headers: {"Content-Type":"application/json"}, body: JSON.stringify(data) } : {}),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status, result.error || "Servern kunde inte nås.");
  return result as T;
}
export async function upload(file: File) { return (await api<{url:string}>("/admin/upload","POST",file)).url; }
