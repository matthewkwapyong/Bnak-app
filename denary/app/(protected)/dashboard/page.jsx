"use client";

import { useState } from "react";
import { useUserStore } from "@/store/userStore";
import { AccountOnboarding } from "@/components/dashboard/account-onboarding";
import { PendingApproval } from "@/components/dashboard/pending-approval";
import { apiFetch } from "@/lib/api";
import {
  Send,
  ArrowDownLeft,
  Clock,
  MoreHorizontal,
  Eye,
  EyeOff,
  Wallet,
  Check,
  Copy,
  Receipt,
  X,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const user = useUserStore((state) => state.user);
  const accounts = useUserStore((state) => state.accounts || []);
  const requests = useUserStore((state) => state.requests || []);
  const transactions = useUserStore((state) => state.transactions || []);

  const [activeAccountIndex, setActiveAccountIndex] = useState(0);
  const [hideBalance, setHideBalance] = useState(false);

  // Custom dialog state for "Receive money"
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // More dropdown action toggler
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  // If no accounts and no requests, show Onboarding
  if (accounts.length === 0 && requests.length === 0) {
    return <AccountOnboarding />;
  }

  // If no accounts but there is a pending request, show Pending Approval
  if (accounts.length === 0 && requests.length > 0) {
    return <PendingApproval />;
  }

  const activeAccount = accounts[activeAccountIndex] || accounts[0];
  const last4 = activeAccount?.accountNumber?.slice(-4) || "7890";

  // Formats integers and decimals separately to render decimals smaller (32px vs 48px)
  const renderBalance = (balance) => {
    if (hideBalance) {
      return (
        <div className="text-[32px] md:text-[48px] font-bold text-white font-display tracking-widest leading-none my-1">
          ••••••
        </div>
      );
    }

    const value = balance || 0;
    const formatted = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

    const parts = formatted.split(".");
    const integerPart = parts[0];
    const decimalPart = parts[1];

    return (
      <div className="flex items-baseline gap-0.5 my-1">
        <span className="text-[32px] md:text-[48px] font-bold text-white font-display leading-none">
          ₦ {integerPart}
        </span>
        <span className="text-[20px] md:text-[32px] font-bold text-zinc-500 font-display leading-none">
          .{decimalPart}
        </span>
      </div>
    );
  };

  // Filter transactions for active account and take last 5
  const activeTransactions = transactions
    .filter((t) => t.accountId === activeAccount?.id || !t.accountId)
    .slice(0, 5);

  const handleCopyAccount = () => {
    if (activeAccount?.accountNumber) {
      navigator.clipboard.writeText(activeAccount.accountNumber);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    }
  };

  // Avatar generator color based on initials
  const getInitialsBg = (name) => {
    const n = name.toUpperCase();
    if (n.startsWith("A"))
      return "bg-[#1D9E75]/20 text-[#1D9E75] border-[#1D9E75]/20";
    if (n.startsWith("E"))
      return "bg-blue-500/20 text-blue-400 border-blue-500/20";
    return "bg-amber-500/20 text-amber-400 border-amber-500/20";
  };

  return (
    <div className="relative z-10 text-white font-sans">
      {/* GREETING PANEL */}
      <div className="mb-8">
        <h2 className="text-[24px] font-bold text-white font-display tracking-tight leading-none">
          Good morning, {user?.first_name || user?.name || "Matthew"}.
        </h2>
        <p className="text-[#555555] text-[14px] font-sans mt-2 leading-none">
          Here's your financial overview.
        </p>
      </div>

      {/* BALANCE CARD (SPECIAL TREATMENT) */}
      <div className="relative bg-[#111111] border border-white/10 rounded-[20px] p-6 md:p-8 overflow-hidden select-none w-full max-w-xl transition-all duration-300">
        {/* Topographic Lines Background absolute SVG */}
        <div className="absolute inset-0 opacity-[0.06] text-[#1D9E75] pointer-events-none z-0">
          <svg
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.3"
            className="w-full h-full object-cover"
          >
            <path d="M 0 10 Q 25 15 50 10 T 100 10" />
            <path d="M 0 30 Q 30 20 60 30 T 100 30" />
            <path d="M 0 50 Q 20 40 40 50 T 100 50" />
            <path d="M 0 70 Q 40 60 70 70 T 100 70" />
            <path d="M 0 90 Q 15 85 50 90 T 100 90" />
          </svg>
        </div>

        {/* Card Content (z-index ensures visibility on top of topographic texture) */}
        <div className="relative z-10 flex flex-col justify-between h-full">
          {/* Top row */}
          <div className="flex justify-between items-center mb-2">
            <span className="text-[#888888] text-[11px] font-semibold uppercase tracking-[0.08em] font-sans">
              Available balance
            </span>
            <button
              onClick={() => setHideBalance((prev) => !prev)}
              className="text-zinc-500 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/5"
              type="button"
            >
              {hideBalance ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Amount Display */}
          {renderBalance(activeAccount?.balance)}

          {/* Bottom row */}
          <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 bg-white/5 border border-white/5 px-2.5 py-1 rounded-[6px] capitalize">
              {activeAccount?.type || "Savings"}
            </span>
            <span className="text-[#555555] text-[13px] font-mono tracking-wider">
              •••• •••• {last4}
            </span>
          </div>
        </div>
      </div>

      {/* MULTIPLE ACCOUNTS TABS (SWITCHER) */}
      {accounts.length > 1 && (
        <div className="flex items-center gap-2 mt-4">
          {accounts.map((acc, index) => (
            <button
              key={acc.id}
              onClick={() => setActiveAccountIndex(index)}
              type="button"
              className={`px-4 py-2 text-[13px] font-medium rounded-full border transition-all duration-200 uppercase tracking-wider ${
                activeAccountIndex === index
                  ? "bg-[#1D9E75]/10 border-[#1D9E75]/30 text-[#1D9E75]"
                  : "bg-[#1a1a1a] border-white/5 text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {acc.type}
            </button>
          ))}
        </div>
      )}

      {/* QUICK ACTIONS ROW (4 Items) */}
      <div className="mt-8 max-w-xl">
        <div className="flex items-center gap-2 select-none relative">
          {/* Send */}
          <Link
            href="/transfer"
            className="flex-1 flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-full h-20 rounded-[12px] bg-[#1a1a1a] border border-white/5 flex items-center justify-center transition-all duration-200 group-hover:bg-[#222222] group-hover:border-white/10 group-active:scale-95">
              <Send className="w-5 h-5 text-white" />
            </div>
            <span className="text-[12px] text-[#888888] group-hover:text-white transition-colors font-sans">
              Send
            </span>
          </Link>

          {/* Receive */}
          <button
            onClick={() => setShowReceiveModal(true)}
            type="button"
            className="flex-1 flex flex-col items-center gap-2 group cursor-pointer bg-transparent border-0"
          >
            <div className="w-full h-20 rounded-[12px] bg-[#1a1a1a] border border-white/5 flex items-center justify-center transition-all duration-200 group-hover:bg-[#222222] group-hover:border-white/10 group-active:scale-95">
              <ArrowDownLeft className="w-5 h-5 text-white" />
            </div>
            <span className="text-[12px] text-[#888888] group-hover:text-white transition-colors font-sans">
              Receive
            </span>
          </button>

          {/* History */}
          <Link
            href="/history"
            className="flex-1 flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-full h-20 rounded-[12px] bg-[#1a1a1a] border border-white/5 flex items-center justify-center transition-all duration-200 group-hover:bg-[#222222] group-hover:border-white/10 group-active:scale-95">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <span className="text-[12px] text-[#888888] group-hover:text-white transition-colors font-sans">
              History
            </span>
          </Link>

          {/* More */}
          <div className="flex-1 flex flex-col items-center gap-2 group relative">
            <button
              onClick={() => setShowMoreMenu((prev) => !prev)}
              type="button"
              className="w-11 h-11 rounded-[12px] bg-[#1a1a1a] border border-white/5 flex items-center justify-center transition-all duration-200 group-hover:bg-[#222222] group-hover:border-white/10 group-active:scale-95 bg-transparent border-0 cursor-pointer"
            >
              <MoreHorizontal className="w-5 h-5 text-white" />
            </button>
            <span className="text-[12px] text-[#888888] group-hover:text-white transition-colors font-sans">
              More
            </span>

            {/* Dropdown overlay */}
            {showMoreMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMoreMenu(false)}
                ></div>
                <div className="absolute bottom-[64px] right-0 z-50 w-44 bg-[#1a1a1a] border border-white/10 rounded-[12px] p-2 flex flex-col shadow-2xl animate-fade-in">
                  <Link
                    href="/statements"
                    className="w-full text-left text-zinc-300 hover:text-white hover:bg-white/5 px-3.5 py-2 text-[13px] rounded-[8px] font-sans transition-colors block"
                    onClick={() => setShowMoreMenu(false)}
                  >
                    Statements
                  </Link>
                  <Link
                    href="/request"
                    className="w-full text-left text-zinc-300 hover:text-white hover:bg-white/5 px-3.5 py-2 text-[13px] rounded-[8px] font-sans transition-colors block"
                    onClick={() => setShowMoreMenu(false)}
                  >
                    Request Account
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* RECENT TRANSACTIONS BOARD */}
      <div className="mt-12 max-w-xl pb-16">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[16px] font-semibold text-white font-sans">
            Recent transactions
          </h3>
          <Link
            href="/history"
            className="text-[13px] font-medium text-[#1D9E75] hover:text-[#0F6E56] transition-colors"
          >
            See all →
          </Link>
        </div>

        {/* Transactions list */}
        {activeTransactions.length > 0 ? (
          <div className="bg-[#111111] border border-white/5 rounded-[16px] overflow-hidden flex flex-col">
            {activeTransactions.map((txn, index) => {
              const description =
                txn.description || txn.DESCRIPTION || "Transaction Detail";
              const timestamp =
                txn.timestamp || txn.TIMESTAMP || new Date().toISOString();
              const date = new Date(timestamp).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });
              const amount = txn.amount || txn.AMOUNT || 0;
              const isDeposit =
                txn.type === "deposit" ||
                txn.TYPE === "deposit" ||
                txn.type === "incoming" ||
                txn.TYPE === "incoming" ||
                amount > 0;

              const initials = description.slice(0, 2).toUpperCase();

              return (
                <div key={txn.id || index} className="flex flex-col">
                  <div className="flex items-center justify-between p-4 hover:bg-white/[0.01] transition-colors">
                    <div className="flex items-center gap-3">
                      {/* Initials Circle */}
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-display text-[12px] font-bold border shrink-0 ${getInitialsBg(description)}`}
                      >
                        {initials}
                      </div>

                      {/* Name and Date */}
                      <div className="flex flex-col text-left">
                        <span className="text-[14px] font-medium text-white font-sans leading-none">
                          {description}
                        </span>
                        <span className="text-[12px] text-[#555555] font-sans mt-1.5 leading-none">
                          {date}
                        </span>
                      </div>
                    </div>

                    {/* Amount */}
                    <div
                      className={`text-[14px] font-semibold font-sans tracking-tight ${
                        isDeposit ? "text-[#1D9E75]" : "text-white"
                      }`}
                    >
                      {isDeposit
                        ? `+₦${amount.toLocaleString()}`
                        : `₦${amount.toLocaleString()}`}
                    </div>
                  </div>

                  {/* Divider */}
                  {index < activeTransactions.length - 1 && (
                    <div className="h-[0.5px] bg-white/[0.05] mx-4" />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-[#111111] border border-white/5 rounded-[16px] py-16 px-4 flex flex-col items-center justify-center text-center">
            <Receipt className="w-12 h-12 text-[#333333] mb-4" />
            <h4 className="text-[15px] font-medium text-[#555555] font-sans leading-none">
              No transactions yet
            </h4>
            <p className="text-[13px] text-[#333333] font-sans mt-2 leading-none">
              Your activity will appear here
            </p>
          </div>
        )}
      </div>

      {/* RECEIVE MONEY MODAL DIALOG */}
      {showReceiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="relative w-full max-w-sm bg-[#111111] border border-white/10 rounded-[20px] p-[28px] animate-scale-up text-white flex flex-col">
            {/* Close button */}
            <button
              onClick={() => setShowReceiveModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
              type="button"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-[18px] font-bold text-white font-display tracking-tight mb-2">
              Receive money
            </h3>
            <p className="text-[#888888] text-[13px] font-sans leading-relaxed mb-6">
              Use the details below to transfer money into your account.
            </p>

            {/* Account Info Details */}
            <div className="flex flex-col gap-4 bg-[#1a1a1a] border border-white/5 rounded-[12px] p-4 text-left">
              <div>
                <p className="text-[#555555] text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Bank Name
                </p>
                <p className="text-[14px] font-medium text-white font-sans">
                  Denary Bank
                </p>
              </div>

              <div>
                <p className="text-[#555555] text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Account Name
                </p>
                <p className="text-[14px] font-medium text-white font-sans">
                  {user?.first_name
                    ? `${user.first_name} ${user.last_name || ""}`
                    : user?.name || "John Doe"}
                </p>
              </div>

              <div>
                <p className="text-[#555555] text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Account Number
                </p>
                <div className="flex justify-between items-center">
                  <p className="text-[15px] font-bold text-[#1D9E75] font-mono tracking-wider">
                    {activeAccount?.accountNumber || "0123456789"}
                  </p>

                  {/* Copy copy clipboard */}
                  <button
                    onClick={handleCopyAccount}
                    className="text-zinc-500 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/5"
                    type="button"
                  >
                    {copiedText ? (
                      <Check className="w-4 h-4 text-[#1D9E75]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowReceiveModal(false)}
              className="bg-[#1D9E75] hover:bg-[#0F6E56] text-white font-medium text-[15px] rounded-[12px] py-3.5 mt-6 transition-all duration-200 active:scale-[0.98]"
              type="button"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
