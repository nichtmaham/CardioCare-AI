
/**
 * CardioCare AI - Shared API Configuration
 *
 * Single responsibility:
 * Manage backend API URLs and authentication headers.
 */

const API_BASE_URL: string = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? 'http://127.0.0.1:5000'
    : '')
).replace(/\/+$/, '');

/**
 * Returns a complete Flask API endpoint URL.
 */
export function apiUrl(path: string): string {
  const cleanPath = path.replace(/^\/+/, '');

  return `${API_BASE_URL}/api/${cleanPath}`;
}

/**
 * Returns the authorization header using the current
 * CardioCare AI session token.
 */
export function authHeader(): Record<string, string> {
  const token =
    sessionStorage.getItem('cardiocare-token') || '';

  return {
    Authorization: `Bearer ${token}`
  };
}

/**
 * Returns standard headers for JSON API requests.
 */
export function jsonHeaders(): Record<string, string> {
  return {
    ...authHeader(),
    'Content-Type': 'application/json'
  };
}
