"use client";

import { useState } from "react";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import {
  Wallet,
  Briefcase,
  Loader2,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Sparkles,
  Info,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RequestAccountPage() {
  const router = useRouter();
  const addRequest = useUserStore((state) => state.addRequest);

  const [loadingType, setLoadingType] = useState(null);
  const [error, setError] = useState(null);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestedType, setRequestedType] = useState("");

  const handleRequest = async (type) => {
    setLoadingType(type);
    setError(null);
    try {
      const response = await apiFetch("/account-requests", {
        method: "POST",
        body: JSON.stringify({ accountType: type }),
      });

      const json = await response.json();

      if (response.ok && json.success) {
        addRequest(json.data);
        setRequestedType(type);
        setRequestSuccess(true);
      } else {
        setError(json.message || "Failed to request account opening.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again later.");
    } finally {
      setLoadingType(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Back button */}
      <div>
        <Link
          href="/accounts"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#555555] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-[#1D9E75]" />
          Back to Accounts
        </Link>
      </div>

      {requestSuccess ? (
        /* SUCCESS TIMELINE PANEL */
        <div className="bg-[#111111] border border-white/5 rounded-[16px] p-8 md:p-12 text-center max-w-2xl mx-auto space-y-8 animate-fadeIn">
          <div className="relative mx-auto w-20 h-20 mb-4">
            {/* Ambient ping */}
            <div className="absolute inset-0 rounded-full bg-yellow-500/10 animate-ping duration-1000" />
            <div className="relative h-20 w-20 bg-yellow-500/5 border border-yellow-500/20 rounded-full flex items-center justify-center">
              <Clock className="h-9 w-9 text-yellow-500" />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-[28px] font-bold text-white tracking-tight font-display capitalize">
              {requestedType} Account Submitted
            </h2>
            <p className="text-[13px] text-[#888888] max-w-md mx-auto leading-relaxed">
              Your request to open a complementary {requestedType} account has
              been logged. Denary reviews compliance requests instantly.
            </p>
          </div>

          {/* Compliance Review Timeline */}
          <div className="max-w-md mx-auto bg-white/[0.02] border border-white/5 rounded-[12px] p-6 text-left space-y-5">
            <div className="flex items-start gap-4">
              <div className="h-6 w-6 rounded-full bg-[#1D9E75]/20 border border-[#1D9E75]/40 flex items-center justify-center text-[10px] font-bold text-[#1D9E75] shrink-0 mt-0.5">
                ✓
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-white">
                  Application Received
                </p>
                <p className="text-[10px] text-[#555555]">
                  Your client profile signatures have been stamped.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="h-6 w-6 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center shrink-0 mt-0.5">
                <Loader2 className="h-3 w-3 animate-spin text-yellow-500" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-white">
                  Verification Awaiting Approval
                </p>
                <p className="text-[10px] text-[#888888]">
                  A compliance administrator is reviewing your asset
                  allocations.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 opacity-40">
              <div className="h-6 w-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs text-[#555] shrink-0 mt-0.5 font-bold">
                3
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-white">
                  Account Activation
                </p>
                <p className="text-[10px] text-[#555555]">
                  A designated standard ledger and IBAN number will be issued.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-4 max-w-sm mx-auto pt-4">
            <button
              onClick={() => router.push("/accounts")}
              className="flex-1 h-12 bg-white hover:bg-white/90 text-[#0a0a0a] font-semibold rounded-[12px] transition-all text-xs"
            >
              Monitor Account Status
            </button>
          </div>
        </div>
      ) : (
        /* DUAL CARDS CHOOSE SELECTION */
        <div className="space-y-8">
          <div>
            <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
              Request New Account
            </h1>
            <p className="text-[13px] text-[#888888] mt-1">
              Add a complementary banking layer to segregate your savings or
              manage your daily business expenditures.
            </p>
          </div>

          {error && (
            <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-[12px] text-xs text-red-200/90 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Savings Card */}
            <div className="bg-[#111111] border border-white/5 rounded-[20px] p-8 flex flex-col justify-between hover:border-[#1D9E75]/25 transition-all duration-300 relative group overflow-hidden">
              <div className="absolute right-0 top-0 h-32 w-32 bg-[#1D9E75]/5 rounded-full blur-[40px] pointer-events-none group-hover:bg-[#1D9E75]/10 transition-all" />

              <div>
                <div className="h-12 w-12 rounded-[12px] bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center mb-6">
                  <Wallet className="h-6 w-6 text-[#1D9E75]" />
                </div>

                <h3 className="text-[20px] font-bold text-white font-display mb-2">
                  High-Yield Savings
                </h3>
                <p className="text-xs text-[#888888] leading-relaxed mb-6">
                  Grow your wealth passively. Safely pool savings and watch them
                  compound monthly.
                </p>

                <ul className="space-y-3.5 mb-8 text-xs text-[#888888] font-sans">
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                    <span>5.0% APY compounded interest yield</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                    <span>₦0 minimum opening deposit required</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                    <span>Automated smart goals allocation modules</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleRequest("savings")}
                disabled={loadingType !== null}
                className="w-full h-12 bg-white hover:bg-white/90 disabled:bg-white/5 disabled:text-[#555] text-[#0a0a0a] font-semibold rounded-[12px] transition-all text-xs flex items-center justify-center gap-2"
              >
                {loadingType === "savings" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Open Savings Account"
                )}
              </button>
            </div>

            {/* Current Card */}
            <div className="bg-[#111111] border border-white/5 rounded-[20px] p-8 flex flex-col justify-between hover:border-[#1D9E75]/25 transition-all duration-300 relative group overflow-hidden">
              <div className="absolute right-0 top-0 h-32 w-32 bg-[#1D9E75]/5 rounded-full blur-[40px] pointer-events-none group-hover:bg-[#1D9E75]/10 transition-all" />

              <div>
                <div className="h-12 w-12 rounded-[12px] bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center mb-6">
                  <Briefcase className="h-6 w-6 text-[#1D9E75]" />
                </div>

                <h3 className="text-[20px] font-bold text-white font-display mb-2">
                  Transactional Current
                </h3>
                <p className="text-xs text-[#888888] leading-relaxed mb-6">
                  Engineered for seamless daily expenditures, corporate cash
                  flow, and transfers.
                </p>

                <ul className="space-y-3.5 mb-8 text-xs text-[#888888] font-sans">
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                    <span>Unlimited transaction frequency limits</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                    <span>Access to Overdraft buffers up to ₦100,000</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                    <span>Free corporate statement ledger exports</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleRequest("current")}
                disabled={loadingType !== null}
                className="w-full h-12 bg-white hover:bg-white/90 disabled:bg-white/5 disabled:text-[#555] text-[#0a0a0a] font-semibold rounded-[12px] transition-all text-xs flex items-center justify-center gap-2"
              >
                {loadingType === "current" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Open Current Account"
                )}
              </button>
            </div>
          </div>

          {/* Bottom Security Info */}
          <div className="bg-[#111111]/30 border border-white/5 rounded-[16px] p-6 flex items-start gap-4">
            <Info className="h-5 w-5 text-[#1D9E75] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-[#888888] leading-relaxed">
              <p className="font-semibold text-white">
                Compliance Check & Documentation
              </p>
              <p>
                Under Nigerian banking regulations, creating complementary
                savings or transactional accounts does not trigger BVN
                re-verifications. Your existing verification profile is securely
                paired. Requests are typical authorized in less than 5 minutes.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
