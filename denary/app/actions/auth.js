"use server";

import { cookies } from "next/headers";
import { apiFetch } from "@/lib/api";

export async function registerUser(formData) {
  console.log(formData)
  // Extract data from FormData
  const email = formData.get("email");
  const password = formData.get("password");
  const firstName = formData.get("firstName");
  const lastName = formData.get("lastName");
  const phoneNumber = formData.get("phoneNumber");
  const address = formData.get("address");
  const bvn = formData.get("bvn");
  const dob = formData.get("dob");
  const branchId = formData.get("branchId");
  console.log(formData);

  const payload = {
    email,
    password,
    firstName,
    lastName,
    phoneNumber,
    address,
    bvn,
    dob,
    branchId
  };

  try {
    const response = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    console.log(response);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData.message || "Registration failed",
      };
    }

    const data = await response.json();
    const { accessToken, refreshToken } = data;

    // Set cookies
    const cookieStore = await cookies();
    if (accessToken) {
      cookieStore.set("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60*60*10, // 10h 
      });
    }
    if (refreshToken) {
      cookieStore.set("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/api/refresh",
        maxAge: 15 * 24 * 60 * 60, // 15 days
      });
    }

    return { success: true, accessToken };
  } catch (error) {
    console.error("Registration action error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

export async function loginUser(formData) {
  const email = formData.get("email");
  const password = formData.get("password");

  const payload = {
    email,
    password,
  };

  try {
    const response = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData.message || "Invalid credentials",
      };
    }

    const data = await response.json();
    console.log(data);
    const { accessToken, refreshToken } = data.tokens;
    console.log(data);
    // Set cookies
    const cookieStore = await cookies();
    if (accessToken) {
      cookieStore.set("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 5 * 60, // 5 minutes
      });
    }
    if (refreshToken) {
      cookieStore.set("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/api/refresh",
        maxAge: 15 * 24 * 60 * 60, // 15 days
      });
    }

    return { success: true, accessToken };
  } catch (error) {
    console.error("Login action error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}
