"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "@/app/actions/auth";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const result = await loginUser(formData);
    setLoading(false);

    if (!result.success) {
      setError(result.error || "Invalid email or password.");
    } else {
      router.push("/dashboard");
    }
  }
da
  return (
    <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6 relative">
      <div className="w-full max-w-[440px] relative z-10">
        {/* Centered Premium Dark Card */}
        <div className="bg-[#111111] border border-white/5 rounded-[20px] p-[40px] flex flex-col">
          {/* Logo Brand top */}
          <div className="text-center mb-8">
            <Link
              href="/"
              className="text-[20px] font-bold text-white tracking-tight font-display"
            >
              Denary
            </Link>
            <h2 className="text-[26px] font-bold text-white tracking-tight font-display mt-4">
              Welcome back
            </h2>
            <p className="text-[#555555] text-[14px] font-sans mt-2">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="text-[#1D9E75] hover:text-[#0F6E56] font-medium transition-colors"
              >
                Register
              </Link>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="flex flex-col gap-5">
            {/* Wrong credentials error alert card */}
            {error && (
              <div className="bg-[#dc2626]/8 border border-[#dc2626]/15 rounded-[10px] p-3.5 flex items-start gap-3 animate-fade-in">
                <span className="w-5 h-5 rounded-full bg-[#ef4444]/10 text-[#ef4444] flex items-center justify-center text-[12px] font-bold shrink-0 border border-[#ef4444]/20">
                  !
                </span>
                <span className="text-[#ef4444] text-[13px] font-sans leading-normal">
                  Invalid email or password.
                </span>
              </div>
            )}

            {/* Email Address field */}
            <div className="flex flex-col">
              <label
                htmlFor="email"
                className="text-[#888888] text-[13px] font-sans mb-1.5"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="hello@example.com"
                required
                className={`bg-[#1a1a1a] rounded-[12px] px-4 py-3.5 text-[15px] text-white placeholder-[#555555] focus:outline-none transition-all duration-200 border ${
                  error
                    ? "border-[#ef4444]/40 focus:border-[#ef4444]"
                    : "border-white/10 focus:border-[#1D9E75]/50"
                }`}
              />
            </div>

            {/* Password field */}
            <div className="flex flex-col relative">
              <div className="flex justify-between items-center mb-1.5">
                <label
                  htmlFor="password"
                  className="text-[#888888] text-[13px] font-sans"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[13px] font-medium text-[#1D9E75] hover:text-[#0F6E56] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative w-full">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  className={`w-full bg-[#1a1a1a] rounded-[12px] pl-4 pr-12 py-3.5 text-[15px] text-white placeholder-[#555555] focus:outline-none transition-all duration-200 border ${
                    error
                      ? "border-[#ef4444]/40 focus:border-[#ef4444]"
                      : "border-white/10 focus:border-[#1D9E75]/50"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="bg-[#1D9E75] hover:bg-[#0F6E56] text-white font-medium text-[15px] rounded-[12px] py-3.5 mt-2 transition-all duration-200 active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Log in"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
