/**
 * API Client - wrapper around fetch with BEARER authentication support
 */

import { ApiRequest, ApiResponse } from '../types/index.js';

/**
 * Execute an API request using native fetch
 * No external HTTP library dependencies
 */
export async function executeRequest(request: ApiRequest): Promise<ApiResponse> {
  const {
    method,
    url,
    headers,
    body,
  } = request;

  const fetchOptions: RequestInit = {
    method,
    headers,
  };

  // Add body for POST/PUT/PATCH requests
  if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
    fetchOptions.body = body;
  }

  let response: Response;
  try {
    response = await fetch(url, fetchOptions);
  } catch (error) {
    throw new Error(`Network error: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Read response body
  let responseData: any;
  const contentType = response.headers.get('content-type');

  try {
    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }
  } catch {
    responseData = null;
  }

  // Convert response headers to object
  const responseHeaders: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    responseHeaders[key] = value;
  });

  return {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
    data: responseData,
  };
}

/**
 * Validate API response
 */
export function isSuccessResponse(response: ApiResponse): boolean {
  return response.status >= 200 && response.status < 300;
}

/**
 * Extract error message from response
 */
export function getErrorMessage(response: ApiResponse): string {
  if (typeof response.data === 'string') {
    return response.data;
  }

  if (response.data?.message) {
    return response.data.message;
  }

  if (response.data?.error) {
    return response.data.error;
  }

  return `HTTP ${response.status}: ${response.statusText}`;
}
