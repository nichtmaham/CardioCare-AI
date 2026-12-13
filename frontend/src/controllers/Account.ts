
import {
  apiUrl,
  jsonHeaders
} from '../services/apiConfig';

// Preserve existing imports that may use authHeader from Account.
export { authHeader } from '../services/apiConfig';

/**
 * Sends account-related API requests to Flask.
 */
export async function api(
  path: string,
  method: string = 'GET',
  data?: unknown
): Promise<any> {
  const response = await fetch(apiUrl(path), {
    method,
    headers: jsonHeaders(),
    ...(data === undefined
      ? {}
      : { body: JSON.stringify(data) })
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error || 'Request failed');
  }

  return body;
}
