"use client";

import { useState } from "react";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { Wallet, Briefcase, Loader2 } from "lucide-react";

export function AccountOnboarding() {
  const [loadingType, setLoadingType] = useState(null);
  const [error, setError] = useState(null);
  const addRequest = useUserStore((state) => state.addRequest);
  const user = useUserStore((state) => state.user);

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
      } else {
        setError(json.message || "Failed to request account.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoadingType(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 relative z-10 text-white">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-[28px] md:text-[36px] font-bold text-white tracking-tight font-display mb-4">
          Welcome to Denary, {user?.first_name || user?.name || "User"}!
        </h1>
        <p className="text-[#888888] text-[15px] font-sans max-w-2xl mx-auto leading-relaxed">
          You don't have an active bank account yet. Choose an account type
          below to get started and unlock the full Denary experience.
        </p>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-[12px] text-center font-sans font-medium text-[13px]">
          {error}
        </div>
      )}

      {/* Account cards side by side */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Savings Account Card */}
        <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 flex flex-col justify-between hover:border-white/10 transition-colors duration-300">
          <div>
            <div className="h-12 w-12 rounded-[12px] bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center mb-6">
              <Wallet className="h-6 w-6 text-[#1D9E75]" />
            </div>
            <h2 className="text-[20px] font-bold text-white tracking-tight font-display mb-2">
              Savings Account
            </h2>
            <p className="text-[#888888] text-[13px] font-sans leading-relaxed mb-6">
              Perfect for building your wealth over time with competitive
              interest rates.
            </p>

            {/* Features list */}
            <ul className="space-y-3 mb-8 text-[13px] font-sans text-zinc-400">
              <li className="flex items-center gap-2.5">
                <div className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                <span>5% annual interest yield</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                <span>No monthly maintenance fees</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                <span>Instant transfers to Denary accounts</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => handleRequest("savings")}
            disabled={loadingType !== null}
            type="button"
            className="w-full bg-[#1D9E75] hover:bg-[#0F6E56] text-white font-medium text-[15px] rounded-[12px] py-3.5 transition-all duration-200 active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loadingType === "savings" ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> Requesting...
              </>
            ) : (
              "Open Savings Account"
            )}
          </button>
        </div>

        {/* Current Account Card */}
        <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 flex flex-col justify-between hover:border-white/10 transition-colors duration-300">
          <div>
            <div className="h-12 w-12 rounded-[12px] bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center mb-6">
              <Briefcase className="h-6 w-6 text-[#1D9E75]" />
            </div>
            <h2 className="text-[20px] font-bold text-white tracking-tight font-display mb-2">
              Current Account
            </h2>
            <p className="text-[#888888] text-[13px] font-sans leading-relaxed mb-6">
              Designed for your daily transactions, businesses, and frequent
              transfers.
            </p>

            {/* Features list */}
            <ul className="space-y-3 mb-8 text-[13px] font-sans text-zinc-400">
              <li className="flex items-center gap-2.5">
                <div className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                <span>Unlimited daily transactions</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                <span>Overdraft facilities available</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="h-1.5 w-1.5 rounded-full bg-[#1D9E75]" />
                <span>Free monthly statement exports</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => handleRequest("current")}
            disabled={loadingType !== null}
            type="button"
            className="w-full bg-[#1a1a1a] border border-white/12 hover:bg-[#222222] text-white font-medium text-[15px] rounded-[12px] py-3.5 transition-all duration-200 active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loadingType === "current" ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> Requesting...
              </>
            ) : (
              "Open Current Account"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
