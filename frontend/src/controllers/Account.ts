const base = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:5000' : '');
export const authHeader = () => ({Authorization: `Bearer ${sessionStorage.getItem('cardiocare-token') || ''}`});
export async function api(path: string, method='GET', data?: unknown) {
  const r = await fetch(`${base}/api/${path}`, {method, headers: {...authHeader(), 'Content-Type':'application/json'}, ...(data === undefined ? {} : {body:JSON.stringify(data)})});
  const body = await r.json();
  if (!r.ok) throw new Error(body.error || 'Request failed');
  return body;
}
