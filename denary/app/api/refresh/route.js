import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (!refreshToken) {
    return NextResponse.json(
      { success: false, message: "No refresh token" },
      { status: 401 },
    );
  }

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
  const url = `${baseUrl}/api/auth/refresh`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${refreshToken}`,
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, message: "Refresh failed" },
        { status: 401 },
      );
    }

    const data = await response.json();
    const { accessToken, refreshToken: newRefreshToken } = data;

    // Update the cookies with the new tokens
    if (accessToken) {
      cookieStore.set("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 5 * 60, // 5 minutes
      });
    }

    if (newRefreshToken) {
      cookieStore.set("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/api/refresh",
        maxAge: 15 * 24 * 60 * 60, // 15 days
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Refresh error:", error);
    return NextResponse.json(
      { success: false, message: "Refresh error" },
      { status: 500 },
    );
  }
}
