"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/app/actions/auth";
import Link from "next/link";
import { Eye, EyeOff, MapPin, ArrowLeft } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Controlled form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [bvn, setBvn] = useState("");
  const [dob, setDob] = useState("");
  const [branchId, setBranchId] = useState("");

  const [branches, setBranches] = useState([]);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [branchesError, setBranchesError] = useState(false);

  async function fetchBranches() {
    setBranchesLoading(true);
    setBranchesError(false);
    try {
      const res = await fetch("http://localhost:5001/api/branches");
      const json = await res.json();
      if (json.success) {
        setBranches(json.data);
      } else {
        setBranchesError(true);
      }
    } catch (err) {
      console.log(err);
      setBranchesError(true);
    } finally {
      setBranchesLoading(false);
    }
  }

  useEffect(() => {
    fetchBranches();
  }, []);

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

  const handleNextStep = () => {
    if (!fullName || !email || !password || !confirmPassword) {
      setError("Please fill out all fields.");
      return;
    }
    // simple email regex
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setStep(2);
  };

  // Calculate max date (18 years ago from today)
  const eighteenYearsAgo = new Date();
  eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18);
  const maxDobDate = eighteenYearsAgo.toISOString().split("T")[0];

  async function onSubmit(event) {
    event.preventDefault();

    if (!bvn || !dob || !branchId) {
      setError("Please fill out all fields.");
      return;
    }
    
    if (bvn.length !== 11 || !/^\d{11}$/.test(bvn)) {
      setError("BVN must be exactly 11 digits.");
      return;
    }

    setLoading(true);
    setError("");

    // Parse Full Name into First & Last Name for backend compatibility
    const parts = fullName.trim().split(" ");
    const firstName = parts[0] || "User";
    const lastName = parts.slice(1).join(" ") || "Doe";

    // Set up form data payload representing backend requirements
    const payloadFormData = new FormData();
    payloadFormData.set("email", email);
    payloadFormData.set("password", password);
    payloadFormData.set("firstName", firstName);
    payloadFormData.set("lastName", lastName);
    payloadFormData.set("branchId", branchId);
    payloadFormData.set("bvn", bvn);
    payloadFormData.set("dob", dob);

    // Default mock data for phone and address for now
    payloadFormData.set("phoneNumber", "+2348000000000");
    payloadFormData.set("address", "Lagos, Nigeria");

    const result = await registerUser(payloadFormData);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
    } else {
      router.push("/dashboard");
    }
  }

  const selectedBranchData = branches.find(
    (b) => (b.ID || b.id) === branchId
  );

  return (
    <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6 relative">
      <div className="w-full max-w-[440px] my-12 relative z-10">
        {/* Centered Premium Dark Card */}
        <div className="bg-[#111111] border border-white/5 rounded-[20px] p-[40px] flex flex-col">
          {/* Header & Navigation */}
          <div className="mb-6 relative">
            {step === 2 && (
              <button 
                type="button" 
                onClick={() => setStep(1)}
                className="absolute -left-2 top-0.5 p-1 text-zinc-500 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="text-center">
              <Link
                href="/"
                className="text-[20px] font-bold text-white tracking-tight font-display inline-block"
              >
                Denary
              </Link>
              <h2 className="text-[26px] font-bold text-white tracking-tight font-display mt-4">
                {step === 1 ? "Create your account" : "Complete your profile"}
              </h2>
              <p className="text-[#555555] text-[14px] font-sans mt-2">
                Step {step} of 2
              </p>
            </div>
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

            {/* STEP 1 */}
            <div className={step === 1 ? "flex flex-col gap-4" : "hidden"}>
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
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hello@example.com"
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
                  className="bg-[#1a1a1a] border border-white/10 rounded-[12px] px-4 py-3.5 text-[15px] text-white placeholder-[#555555] focus:border-[#1D9E75]/50 focus:outline-none transition-colors"
                />
              </div>

              <button
                type="button"
                onClick={handleNextStep}
                className="bg-[#1D9E75] hover:bg-[#0F6E56] text-white font-medium text-[15px] rounded-[12px] py-3.5 mt-2 transition-all duration-200 active:scale-[0.98]"
              >
                Next step
              </button>
              
              <p className="text-center text-[#555555] text-[14px] font-sans mt-2">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-[#1D9E75] hover:text-[#0F6E56] font-medium transition-colors"
                >
                  Log in
                </Link>
              </p>
            </div>

            {/* STEP 2 */}
            <div className={step === 2 ? "flex flex-col gap-4" : "hidden"}>
              {/* BVN and DOB row */}
              <div className="grid grid-cols-2 gap-4">
                {/* BVN field */}
                <div className="flex flex-col">
                  <label
                    htmlFor="bvn"
                    className="text-[#888888] text-[13px] font-sans mb-1.5"
                  >
                    Bank Verification Number
                  </label>
                  <input
                    id="bvn"
                    name="bvn"
                    type="text"
                    value={bvn}
                    onChange={(e) => setBvn(e.target.value)}
                    placeholder="11-digit BVN"
                    maxLength={11}
                    className="bg-[#1a1a1a] border border-white/10 rounded-[12px] px-4 py-3.5 text-[15px] text-white placeholder-[#555555] focus:border-[#1D9E75]/50 focus:outline-none transition-colors"
                  />
                </div>

                {/* DOB field */}
                <div className="flex flex-col">
                  <label
                    htmlFor="dob"
                    className="text-[#888888] text-[13px] font-sans mb-1.5"
                  >
                    Date of Birth
                  </label>
                  <input
                    id="dob"
                    name="dob"
                    type="date"
                    value={dob}
                    max={maxDobDate}
                    onChange={(e) => setDob(e.target.value)}
                    className="bg-[#1a1a1a] border border-white/10 rounded-[12px] px-4 py-3.5 text-[15px] text-white placeholder-[#555555] focus:border-[#1D9E75]/50 focus:outline-none transition-colors w-full dark:[color-scheme:dark]"
                  />
                </div>
              </div>

              {/* Branch Selector */}
              <div className="flex flex-col">
                <label
                  htmlFor="branch"
                  className="text-[#888888] text-[13px] font-sans mb-1.5"
                >
                  Select your nearest branch
                </label>
                {branchesLoading ? (
                  <div className="bg-[#1a1a1a] border border-white/10 rounded-[12px] px-4 py-3.5 flex items-center justify-between">
                    <span className="text-[#555555] text-[15px] animate-pulse">Loading branches...</span>
                  </div>
                ) : branchesError ? (
                  <div className="bg-[#1a1a1a] border border-red-500/20 rounded-[12px] px-4 py-3.5 flex items-center justify-between">
                    <span className="text-[#ef4444] text-[13px]">Could not load branches.</span>
                    <button 
                      type="button" 
                      onClick={fetchBranches}
                      className="text-[#ef4444] hover:text-red-400 text-[12px] font-bold underline transition-colors"
                    >
                      Retry
                    </button>
                  </div>
                ) : (
                  <>
                    <Select value={branchId} onValueChange={setBranchId}>
                      <SelectTrigger className="w-full bg-[#1a1a1a] border border-white/10 rounded-[12px] px-4 py-[14px] text-[15px] h-auto min-h-[50px] text-white hover:bg-[#1a1a1a] focus:border-[#1D9E75]/50 focus:ring-0 focus:outline-none focus:bg-[#1a1a1a] transition-colors">
                        <SelectValue placeholder="Choose a branch...">
                          {selectedBranchData ? (selectedBranchData.NAME || selectedBranchData.name) : ""}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="bg-[#111111] border border-white/10 text-white rounded-[12px] shadow-xl overflow-hidden p-1 z-[100]">
                        {branches.map((b) => {
                          const bId = b.ID || b.id;
                          const bName = b.NAME || b.name;
                          return (
                            <SelectItem 
                              key={bId} 
                              value={bId} 
                              className="text-[14px] font-sans focus:bg-white/[0.05] focus:text-white cursor-pointer py-2.5 px-3 rounded-[8px] transition-colors"
                            >
                              {bName}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                    {/* Selected Branch Info Card */}
                    {selectedBranchData && (
                      <div className="mt-2 bg-[#1D9E75]/[0.08] border border-[#1D9E75]/[0.15] rounded-[10px] p-[10px] px-[14px] flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#1D9E75] mt-0.5 shrink-0" />
                        <div>
                          <div className="text-[13px] font-medium text-white mb-0.5">
                            {selectedBranchData.NAME || selectedBranchData.name}
                          </div>
                          <div className="text-[#888888] text-[12px] leading-[1.4]">
                            Your account request will be reviewed by staff at this branch. Address: {selectedBranchData.ADDRESS || selectedBranchData.address}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="bg-[#1D9E75] hover:bg-[#0F6E56] text-white font-medium text-[15px] rounded-[12px] py-3.5 mt-2 transition-all duration-200 active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
