/**
 * A wrapper around fetch that automatically prepends the API URL.
 * It relies on HttpOnly cookies, so it sends requests with credentials.
 * Handles automatic token refresh via the Next.js /api/refresh endpoint on 403 responses.
 *
 * @param {string} endpoint The endpoint path (e.g. '/auth/register')
 * @param {RequestInit} options Fetch options
 * @returns {Promise<Response>} The fetch response
 */
export async function apiFetch(endpoint, options = {}) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
  const url = `${baseUrl}/api${endpoint}`;

  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  const fetchOptions = {
    ...options,
    credentials: "include", // Essential for sending the HttpOnly accessToken cookie
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  let response = await fetch(url, fetchOptions);

  const isAuthRoute =
    endpoint.includes("/auth/login") ||
    endpoint.includes("/auth/register") ||
    endpoint.includes("/auth/refresh");

  if (response.status === 401 && !isAuthRoute) {
    try {
      // Call Next.js refresh endpoint. Browser automatically sends the path-restricted refreshToken cookie.
      // Next.js refresh endpoint will update both HttpOnly cookies automatically.
      const refreshResponse = await fetch("/api/refresh", {
        method: "POST",
      });

      if (refreshResponse.ok) {
        // Retry original request (browser will automatically send the new accessToken cookie)
        response = await fetch(url, fetchOptions);
      } else {
        console.error("Refresh endpoint returned non-OK status");
      }
    } catch (err) {
      console.error("Auto-refresh failed:", err);
    }
  }

  return response;
}
