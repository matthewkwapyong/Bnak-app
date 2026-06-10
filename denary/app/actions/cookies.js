"use server";

import { cookies } from "next/headers";

/**
 * Server action to securely set the refreshToken in an HttpOnly cookie.
 * @param {string} token - The refresh token
 */
export async function setRefreshCookie(token) {
  const cookieStore = await cookies();
  cookieStore.set("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}
