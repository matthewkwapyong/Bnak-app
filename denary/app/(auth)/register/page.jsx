"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/app/actions/auth";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);

  // Calculates password strength in 4 segments
  const getPasswordStrength = (pass) => {
    if (!pass)
      return {
        score: 0,
        label: "",
        color: "bg-transparent text-transparent",
        hex: "",
      };
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[a-zA-Z]/.test(pass)) score += 1;
    if (/[^a-zA-Z0-9]/.test(pass)) score += 1;

    if (score === 1)
      return {
        score: 1,
        label: "Weak",
        color: "bg-red-500",
        textClass: "text-red-500",
      };
    if (score === 2)
      return {
        score: 2,
        label: "Fair",
        color: "bg-orange-500",
        textClass: "text-orange-500",
      };
    if (score === 3)
      return {
        score: 3,
        label: "Good",
        color: "bg-yellow-500",
        textClass: "text-yellow-500",
      };
    if (score === 4)
      return {
        score: 4,
        label: "Strong",
        color: "bg-[#1D9E75]",
        textClass: "text-[#1D9E75]",
      };

    return {
      score: 1,
      label: "Weak",
      color: "bg-red-500",
      textClass: "text-red-500",
    };
  };

  const strength = getPasswordStrength(password);

  async function onSubmit(event) {
    event.preventDefault();

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agreed) {
      setError("You must agree to the Terms and Privacy Policy.");
      return;
    }

    setLoading(true);
    setError("");

    const origFormData = new FormData(event.currentTarget);
    const fullName = origFormData.get("fullName") || "";

    // Parse Full Name into First & Last Name for backend compatibility
    const parts = fullName.trim().split(" ");
    const firstName = parts[0] || "User";
    const lastName = parts.slice(1).join(" ") || "Doe";

    // Set up form data payload representing backend requirements
    const payloadFormData = new FormData();
    payloadFormData.set("email", origFormData.get("email"));
    payloadFormData.set("password", password);
    payloadFormData.set("firstName", firstName);
    payloadFormData.set("lastName", lastName);

    // Default mock data to enable rapid 2-minute unauthenticated onboarding
    payloadFormData.set("phoneNumber", "+2348000000000");
    payloadFormData.set("address", "Lagos, Nigeria");
    payloadFormData.set("bvn", "12345678901");
    payloadFormData.set("dob", "1995-01-01");

    const result = await registerUser(payloadFormData);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6 relative">
      <div className="w-full max-w-[440px] my-12 relative z-10">
        {/* Centered Premium Dark Card */}
        <div className="bg-[#111111] border border-white/5 rounded-[20px] p-[40px] flex flex-col">
          {/* Logo Brand top */}
          <div className="text-center mb-6">
            <Link
              href="/"
              className="text-[20px] font-bold text-white tracking-tight font-display"
            >
              Denary
            </Link>
            <h2 className="text-[26px] font-bold text-white tracking-tight font-display mt-4">
              Create your account
            </h2>
            <p className="text-[#555555] text-[14px] font-sans mt-2">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-[#1D9E75] hover:text-[#0F6E56] font-medium transition-colors"
              >
                Log in
              </Link>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            {/* Error Alert Display */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-[12px] p-3 text-red-500 text-[13px] font-sans flex items-start gap-2 animate-fade-in">
                <span className="font-bold">!</span>
                <span>{error}</span>
              </div>
            )}

            {/* Full Name field */}
            <div className="flex flex-col">
              <label
                htmlFor="fullName"
                className="text-[#888888] text-[13px] font-sans mb-1.5"
              >
                Full name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="John Doe"
                required
                className="bg-[#1a1a1a] border border-white/10 rounded-[12px] px-4 py-3.5 text-[15px] text-white placeholder-[#555555] focus:border-[#1D9E75]/50 focus:outline-none transition-colors"
              />
            </div>

            {/* Email field */}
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
                className="bg-[#1a1a1a] border border-white/10 rounded-[12px] px-4 py-3.5 text-[15px] text-white placeholder-[#555555] focus:border-[#1D9E75]/50 focus:outline-none transition-colors"
              />
            </div>

            {/* Password field */}
            <div className="flex flex-col relative">
              <label
                htmlFor="password"
                className="text-[#888888] text-[13px] font-sans mb-1.5"
              >
                Password
              </label>
              <div className="relative w-full">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#1a1a1a] border border-white/10 rounded-[12px] pl-4 pr-12 py-3.5 text-[15px] text-white placeholder-[#555555] focus:border-[#1D9E75]/50 focus:outline-none transition-colors"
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

              {/* Password strength segments indicator */}
              {password && (
                <div className="mt-2">
                  <div className="grid grid-cols-4 gap-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-colors duration-300 ${strength.score >= 1 ? strength.color : "bg-white/10"}`}
                    />
                    <div
                      className={`h-1.5 rounded-full transition-colors duration-300 ${strength.score >= 2 ? strength.color : "bg-white/10"}`}
                    />
                    <div
                      className={`h-1.5 rounded-full transition-colors duration-300 ${strength.score >= 3 ? strength.color : "bg-white/10"}`}
                    />
                    <div
                      className={`h-1.5 rounded-full transition-colors duration-300 ${strength.score >= 4 ? strength.color : "bg-white/10"}`}
                    />
                  </div>
                  <span
                    className={`text-[12px] font-sans font-medium mt-1.5 block ${strength.textClass}`}
                  >
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password field */}
            <div className="flex flex-col">
              <label
                htmlFor="confirmPassword"
                className="text-[#888888] text-[13px] font-sans mb-1.5"
              >
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="bg-[#1a1a1a] border border-white/10 rounded-[12px] px-4 py-3.5 text-[15px] text-white placeholder-[#555555] focus:border-[#1D9E75]/50 focus:outline-none transition-colors"
              />
            </div>

            {/* Terms checkbox line */}
            <div className="flex items-start gap-2.5 mt-2">
              <input
                id="agree"
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 h-4 w-4 bg-[#1a1a1a] border-white/10 text-[#1D9E75] rounded focus:ring-[#1D9E75]/50"
              />
              <label
                htmlFor="agree"
                className="text-[#888888] text-[13px] font-sans leading-normal"
              >
                I agree to the{" "}
                <Link href="/terms" className="text-[#1D9E75] hover:underline">
                  Terms
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="text-[#1D9E75] hover:underline"
                >
                  Privacy Policy
                </Link>
              </label>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="bg-[#1D9E75] hover:bg-[#0F6E56] text-white font-medium text-[15px] rounded-[12px] py-3.5 mt-4 transition-all duration-200 active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {loading ? "Create account..." : "Create account"}
            </button>

            {/* Divider line */}
            <div className="flex items-center gap-4 my-3">
              <div className="flex-1 h-[0.5px] bg-white/10"></div>
              <span className="text-zinc-600 text-[13px] font-sans">or</span>
              <div className="flex-1 h-[0.5px] bg-white/10"></div>
            </div>

            {/* Google OAuth Button placeholder */}
            <button
              type="button"
              className="w-full bg-[#1a1a1a] border border-white/10 rounded-[12px] py-3.5 text-[15px] text-white hover:bg-[#222222] font-sans transition-all duration-200 flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              {/* Google G icon */}
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Continue with Google
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
