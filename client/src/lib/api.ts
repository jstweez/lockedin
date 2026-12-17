/** Calls the server and returns the JSON, or throws if the request failed. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  // 204 No Content, such as after a delete, has no body to read.
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}
