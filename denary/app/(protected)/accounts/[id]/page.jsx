"use client";

import { useState, useEffect, use } from "react";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Receipt,
  Calendar,
  ArrowLeftCircle,
  ArrowRightCircle,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function AccountDetailPage() {
  const params = useParams();
  const id = params.id;

  const user = useUserStore((state) => state.user);
  const accounts = useUserStore((state) => state.accounts || []);
  const activeAccount = accounts.find((a) => String(a.id) === String(id));

  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [hideBalance, setHideBalance] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Date filters
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    if (!id) return;
    async function fetchAccountHistory() {
      setLoading(true);
      try {
        const response = await apiFetch(`/transaction/${id}/history?limit=100`);
        const json = await response.json();
        if (response.ok && json.success) {
          setHistory(json.data.transactions || []);
        }
      } catch (err) {
        console.error("Error loading transactions:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAccountHistory();
  }, [id]);

  const last4 = activeAccount?.accountNumber?.slice(-4) || "0000";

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

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase() || "pending";
    if (s === "pending") {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-yellow-500/10 text-[#ca8a04] border border-yellow-500/20">
          Pending
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#1D9E75]/10 text-[#1D9E75] border border-[#1D9E75]/20">
        Active
      </span>
    );
  };

  // Avatar colors
  const getInitialsBg = (name) => {
    const n = name.toUpperCase();
    if (n.startsWith("A"))
      return "bg-[#1D9E75]/20 text-[#1D9E75] border-[#1D9E75]/20";
    if (n.startsWith("E"))
      return "bg-blue-500/20 text-blue-400 border-blue-500/20";
    return "bg-amber-500/20 text-amber-400 border-amber-500/20";
  };

  // Apply filters on history
  const filteredHistory = history.filter((txn) => {
    const description = (
      txn.description ||
      txn.DESCRIPTION ||
      ""
    ).toLowerCase();
    const amount = txn.amount || txn.AMOUNT || 0;
    const isDeposit =
      txn.type === "deposit" ||
      txn.TYPE === "deposit" ||
      txn.type === "incoming" ||
      txn.TYPE === "incoming" ||
      amount > 0;

    // Type filters
    if (activeFilter === "deposits" && !isDeposit) return false;
    if (activeFilter === "withdrawals" && isDeposit) return false;
    if (
      activeFilter === "transfers" &&
      txn.type !== "transfer" &&
      txn.TYPE !== "transfer"
    )
      return false;

    // Date range filters
    if (fromDate) {
      const fromTimestamp = new Date(fromDate).getTime();
      const txnTimestamp = new Date(txn.timestamp || txn.TIMESTAMP).getTime();
      if (txnTimestamp < fromTimestamp) return false;
    }
    if (toDate) {
      const toTimestamp = new Date(toDate).getTime() + 86400000; // include full day
      const txnTimestamp = new Date(txn.timestamp || txn.TIMESTAMP).getTime();
      if (txnTimestamp > toTimestamp) return false;
    }

    return true;
  });

  // Paginated calculations
  const totalItems = filteredHistory.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const paginatedHistory = filteredHistory.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="max-w-[1200px] mx-auto relative z-10 text-white font-sans">
      {/* BACK BUTTON */}
      <div className="mb-6">
        <Link
          href="/accounts"
          className="inline-flex items-center gap-2 text-[#888888] hover:text-white transition-colors text-[14px] font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Accounts
        </Link>
      </div>

      {/* ACCOUNT DETAILS CARD HEADER (Topographic) */}
      {activeAccount && (
        <div className="relative bg-[#111111] border border-white/10 rounded-[20px] p-6 md:p-8 overflow-hidden select-none w-full max-w-xl transition-all duration-300 mb-10">
          {/* Topographic Lines Background */}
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
              <div className="flex items-center gap-4">
                <span className="text-[#555555] text-[13px] font-mono tracking-wider">
                  •••• •••• {last4}
                </span>
                {getStatusBadge(activeAccount?.status)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FILTERS & DATES COMPONENT */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 pb-4 border-b border-white/5 w-full">
        {/* Toggle Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {["all", "deposits", "withdrawals", "transfers"].map((filter) => (
            <button
              key={filter}
              onClick={() => {
                setActiveFilter(filter);
                setCurrentPage(1);
              }}
              type="button"
              className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all duration-200 capitalize ${
                activeFilter === filter
                  ? "bg-[#1D9E75] text-white"
                  : "bg-[#1a1a1a] text-[#888888] border border-white/5 hover:text-zinc-300"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Date Inputs */}
        <div className="flex items-center gap-2.5 self-start lg:self-auto">
          <div className="flex items-center gap-2">
            <span className="text-[#555555] text-[12px] font-sans">From</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#1a1a1a] border border-white/5 text-[13px] text-[#888888] px-3 py-2 rounded-[10px] focus:outline-none focus:border-[#1D9E75]/30"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#555555] text-[12px] font-sans">To</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#1a1a1a] border border-white/5 text-[13px] text-[#888888] px-3 py-2 rounded-[10px] focus:outline-none focus:border-[#1D9E75]/30"
            />
          </div>
        </div>
      </div>

      {/* TRANSACTION LEDGER LIST */}
      <div className="w-full">
        {loading ? (
          <div className="py-20 flex justify-center items-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1D9E75] border-t-transparent" />
          </div>
        ) : paginatedHistory.length > 0 ? (
          <>
            <div className="bg-[#111111] border border-white/5 rounded-[16px] overflow-hidden flex flex-col">
              {paginatedHistory.map((txn, index) => {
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
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-display text-[12px] font-bold border shrink-0 ${getInitialsBg(description)}`}
                        >
                          {initials}
                        </div>

                        <div className="flex flex-col text-left">
                          <span className="text-[14px] font-medium text-white font-sans leading-none">
                            {description}
                          </span>
                          <span className="text-[12px] text-[#555555] font-sans mt-1.5 leading-none">
                            {date}
                          </span>
                        </div>
                      </div>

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

                    {index < paginatedHistory.length - 1 && (
                      <div className="h-[0.5px] bg-white/[0.05] mx-4" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* PAGINATION PANEL */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-8 select-none">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="bg-[#1a1a1a] border border-white/5 text-[13px] font-medium text-zinc-400 hover:text-white px-4 py-2.5 rounded-[12px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                  type="button"
                >
                  <ArrowLeft className="w-4 h-4" /> Previous
                </button>

                <span className="text-[13px] text-zinc-500 font-sans">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="bg-[#1a1a1a] border border-white/5 text-[13px] font-medium text-zinc-400 hover:text-white px-4 py-2.5 rounded-[12px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                  type="button"
                >
                  Next <ArrowLeft className="w-4 h-4 rotate-180" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="bg-[#111111] border border-white/5 rounded-[16px] py-16 px-4 flex flex-col items-center justify-center text-center">
            <Receipt className="w-12 h-12 text-[#333333] mb-4" />
            <h4 className="text-[15px] font-medium text-[#555555] font-sans leading-none">
              No transactions found
            </h4>
            <p className="text-[13px] text-[#333333] font-sans mt-2 leading-none">
              Try adjusting your filters or date ranges
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
