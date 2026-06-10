"use client";

import { useState } from "react";
import { useUserStore } from "@/store/userStore";
import {
  Eye,
  EyeOff,
  Lock,
  Clock,
  AlertTriangle,
  ArrowRightCircle,
} from "lucide-react";
import Link from "next/link";

export default function AccountsPage() {
  const accounts = useUserStore((state) => state.accounts || []);
  const requests = useUserStore((state) => state.requests || []);
  const loading = useUserStore((state) => state.isLoading);
  const [revealedAccounts, setRevealedAccounts] = useState(new Set());

  const toggleReveal = (id) => {
    setRevealedAccounts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    })
      .format(value || 0)
      .replace("NGN", "₦");
  };

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase() || "pending";
    if (s === "pending") {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-yellow-500/10 text-[#ca8a04] border border-yellow-500/20">
          Pending
        </span>
      );
    }
    if (s === "approved" || s === "active" || s === "completed") {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#1D9E75]/10 text-[#1D9E75] border border-[#1D9E75]/20">
          Approved
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/5 text-[#555] border border-white/10">
        Disabled
      </span>
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto relative z-10 text-white font-sans">
      {/* HEADER SECTION */}
      <div className="mb-10">
        <h1 className="text-[32px] font-bold text-white tracking-tight font-display">
          Accounts
        </h1>
        <p className="text-[#888888] text-[15px] font-sans mt-2 max-w-xl leading-relaxed">
          Manage your active accounts, view balances, and review operational
          limits.
        </p>
      </div>

      {/* PENDING REQUESTS PANEL */}
      {Array.isArray(requests) &&
        requests.some((r) => r.status === "pending") && (
          <div className="mb-10">
            <p className="text-[#888888] text-[11px] font-semibold uppercase tracking-[0.08em] font-sans mb-3">
              Pending Requests
            </p>
            <div className="space-y-3">
              {requests
                .filter((r) => r.status === "pending")
                .map((r) => {
                  const type = r.accountType || r.account_type || "Savings";
                  const date = r.createdAt
                    ? new Date(r.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "N/A";
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-4 bg-[#111111] border border-white/5 rounded-[16px] animate-fade-in"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-[8px] bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-[14px] font-semibold text-white capitalize leading-none font-sans">
                            {type} Account Request
                          </h4>
                          <p className="text-[#555555] text-[12px] font-sans mt-1.5 leading-none">
                            Submitted {date} · Awaiting administrator review
                          </p>
                        </div>
                      </div>
                      {getStatusBadge("pending")}
                    </div>
                  );
                })}
            </div>
          </div>
        )}

      {/* ACCOUNTS LIST STACK (Grid cards) */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1D9E75] border-t-transparent" />
        </div>
      ) : accounts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((acc) => {
            const last4 = acc.accountNumber?.slice(-4) || "0000";
            const maskedNum = revealedAccounts.has(acc.id)
              ? acc.accountNumber
              : `•••• •••• ${last4}`;

            return (
              <div
                key={acc.id}
                className="bg-[#111111] border border-white/5 rounded-[20px] p-6 flex flex-col justify-between hover:border-white/10 transition-colors duration-300 min-h-[220px]"
              >
                {/* Top Row: Pill & Status */}
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 bg-white/5 border border-white/5 px-2.5 py-1 rounded-[6px] capitalize">
                    {acc.type}
                  </span>
                  {getStatusBadge(acc.status)}
                </div>

                {/* Second Row: Masked Number & Lock icon */}
                <div className="flex items-center gap-2 text-zinc-500 text-[13px] font-sans mb-4">
                  <Lock className="w-3.5 h-3.5" />
                  <span className="font-mono tracking-wider">{maskedNum}</span>
                  <button
                    onClick={() => toggleReveal(acc.id)}
                    className="text-zinc-500 hover:text-white transition-colors"
                    type="button"
                  >
                    {revealedAccounts.has(acc.id) ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Middle Row: Balance Display */}
                <div className="mb-6">
                  <p className="text-[11px] font-semibold text-[#888888] tracking-[0.08em] uppercase mb-1">
                    Available balance
                  </p>
                  <h2 className="text-[32px] font-bold text-white tracking-tight font-display leading-none">
                    {formatCurrency(acc.balance)}
                  </h2>
                </div>

                {/* Bottom Row: View Details Link */}
                <div className="border-t border-white/5 pt-4 flex justify-end">
                  <Link
                    href={`/accounts/${acc.id}`}
                    className="text-[13px] font-medium text-[#1D9E75] hover:text-[#0F6E56] transition-colors flex items-center gap-1 group"
                  >
                    View details
                    <ArrowRightCircle className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-[#111111] border border-white/5 rounded-[16px] py-16 px-4 flex flex-col items-center justify-center text-center">
          <AlertTriangle className="w-12 h-12 text-[#333333] mb-4" />
          <h4 className="text-[15px] font-medium text-[#555555] font-sans leading-none">
            No bank accounts yet
          </h4>
          <p className="text-[13px] text-[#333333] font-sans mt-2 leading-none">
            Request a savings or current account to unlock banking.
          </p>
        </div>
      )}

      {/* REQUEST NEW ACCOUNT SECTION */}
      <div className="mt-12 bg-[#111111] border border-white/5 rounded-[16px] p-6 max-w-xl flex items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-white font-sans">
            Want another account?
          </h3>
          <p className="text-[#555555] text-[13px] font-sans mt-1">
            Choose a complementary Savings or Current account.
          </p>
        </div>
        <Link
          href="/request"
          className="bg-[#1a1a1a] border border-white/12 hover:bg-[#222222] text-white font-medium text-[13px] rounded-[12px] px-5 py-3 transition-all duration-200 active:scale-[0.98]"
        >
          Request account
        </Link>
      </div>
    </div>
  );
}
