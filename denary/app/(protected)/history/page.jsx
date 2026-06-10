"use client";

import { useState } from "react";
import { useUserStore } from "@/store/userStore";
import { format, isToday, isYesterday } from "date-fns";
import {
  ArrowRightLeft,
  ArrowDownLeft,
  ArrowUpRight,
  History,
  FileDown,
  Calendar,
  Filter,
  Search,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

const FILTERS = [
  { label: "All activity", value: "all" },
  { label: "Transfers", value: "transfer" },
  { label: "Deposits", value: "deposit" },
  { label: "Withdrawals", value: "withdrawal" },
];

export default function HistoryPage() {
  const transactions = useUserStore((state) => state.transactions || []);
  const storeAccounts = useUserStore((state) => state.accounts || []);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const myAccountNumbers = new Set(storeAccounts.map((a) => a.accountNumber));

  // Date formatting & Grouping logic
  const getGroupHeader = (dateStr) => {
    try {
      const date = new Date(dateStr);
      if (isToday(date)) return "Today";
      if (isYesterday(date)) return "Yesterday";
      return format(date, "dd MMMM yyyy");
    } catch {
      return "Earlier";
    }
  };

  // Currency format in Naira
  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(value || 0);

  const getLabel = (txn) => {
    const type = txn.TYPE || txn.type;
    if (type === "deposit") return "Cash Deposit";
    if (type === "withdrawal") return "Cash Withdrawal";

    const fromAcc = txn.FROM_ACCOUNT || txn.from_account;
    const isSent = myAccountNumbers.has(fromAcc);
    return isSent
      ? `Sent to ${txn.TO_NAME || txn.to_name || "Recipient"}`
      : `Received from ${txn.FROM_NAME || txn.from_name || "Sender"}`;
  };

  const getSign = (txn) => {
    const type = txn.TYPE || txn.type;
    if (type === "deposit") return "+";
    if (type === "withdrawal") return "-";
    const fromAcc = txn.FROM_ACCOUNT || txn.from_account;
    return myAccountNumbers.has(fromAcc) ? "-" : "+";
  };

  const isSentTransfer = (txn) => {
    const fromAcc = txn.FROM_ACCOUNT || txn.from_account;
    return myAccountNumbers.has(fromAcc);
  };

  // Filtered transactions
  const filtered = transactions.filter((txn) => {
    const type = txn.TYPE || txn.type;
    const label = getLabel(txn).toLowerCase();
    const matchesFilter = activeFilter === "all" || type === activeFilter;
    const matchesSearch =
      searchQuery === "" ||
      label.includes(searchQuery.toLowerCase()) ||
      (txn.FROM_ACCOUNT || "").includes(searchQuery) ||
      (txn.TO_ACCOUNT || "").includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  // Group by date
  const groupedTransactions = filtered.reduce((acc, txn) => {
    const ts = txn.TIMESTAMP || txn.timestamp;
    if (!ts) return acc;
    // Group key by date (YYYY-MM-DD to ensure correct chronological sorting)
    const dateKey = format(new Date(ts), "yyyy-MM-dd");
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(txn);
    return acc;
  }, {});

  // Sort dates descending
  const sortedDateKeys = Object.keys(groupedTransactions).sort(
    (a, b) => new Date(b) - new Date(a),
  );

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
            Activity Ledger
          </h1>
          <p className="text-[13px] text-[#888888] mt-1">
            Real-time audit log and transaction history across all Denary
            accounts.
          </p>
        </div>

        {/* Export statements button */}
        <Link
          href="/statements"
          className="h-12 bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/5 font-semibold rounded-[12px] px-6 transition-all flex items-center justify-center gap-2 self-start md:self-auto text-[13px]"
        >
          <FileDown className="h-4 w-4 text-[#1D9E75]" />
          Export Statements
        </Link>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
          <input
            type="text"
            placeholder="Search transactions, accounts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] pl-10 pr-4 text-xs text-white placeholder-[#555555] focus:outline-none focus:border-[#1D9E75] transition-colors"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={`h-9 px-4 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === f.value
                  ? "bg-[#1D9E75] text-[#0a0a0a]"
                  : "bg-white/[0.03] text-[#888888] border border-white/5 hover:text-white hover:border-white/10"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Container */}
      <div className="space-y-6">
        {sortedDateKeys.length === 0 ? (
          <div className="bg-[#111111] border border-white/5 rounded-[16px] p-16 flex flex-col items-center justify-center text-center">
            <div className="bg-white/[0.02] border border-white/5 h-16 w-16 rounded-[16px] flex items-center justify-center mb-6">
              <History className="h-6 w-6 text-[#555555]" />
            </div>
            <h3 className="text-[17px] font-semibold text-white font-display mb-2">
              No transactions match your criteria
            </h3>
            <p className="text-xs text-[#888888] max-w-[340px] leading-relaxed mb-6">
              We couldn&apos;t find any records. Try clearing search keywords or
              choosing another active filter query.
            </p>
            {(activeFilter !== "all" || searchQuery !== "") && (
              <button
                onClick={() => {
                  setActiveFilter("all");
                  setSearchQuery("");
                }}
                className="h-10 bg-white text-[#0a0a0a] font-semibold rounded-[10px] px-6 text-xs transition-all"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          sortedDateKeys.map((dateKey) => (
            <div key={dateKey} className="space-y-3">
              {/* Sticky Date Group Header */}
              <div className="flex items-center gap-3 px-1">
                <Calendar className="h-3.5 w-3.5 text-[#555555]" />
                <h4 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#888888] font-sans">
                  {getGroupHeader(dateKey)}
                </h4>
                <div className="h-[1px] flex-1 bg-white/5" />
              </div>

              {/* Transactions List */}
              <div className="bg-[#111111] border border-white/5 rounded-[16px] overflow-hidden divide-y divide-white/5">
                {groupedTransactions[dateKey].map((txn, index) => {
                  const type = txn.TYPE || txn.type;
                  const ts = txn.TIMESTAMP || txn.timestamp;
                  const amt = txn.AMOUNT || txn.amount;
                  const fromAcc = txn.FROM_ACCOUNT || txn.from_account;
                  const toAcc = txn.TO_ACCOUNT || txn.to_account;
                  const sent = isSentTransfer(txn);
                  const isIncoming =
                    type === "deposit" || (type === "transfer" && !sent);

                  return (
                    <div
                      key={txn.ID || txn.id || index}
                      className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.01] transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        {/* Directional indicator icon */}
                        <div
                          className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 border ${
                            isIncoming
                              ? "bg-[#1D9E75]/5 border-[#1D9E75]/10"
                              : "bg-white/[0.02] border-white/5"
                          }`}
                        >
                          {isIncoming ? (
                            <ArrowDownLeft className="h-5 w-5 text-[#1D9E75]" />
                          ) : (
                            <ArrowUpRight className="h-5 w-5 text-white" />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-white text-[13px]">
                            {getLabel(txn)}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-[11px] text-[#555555]">
                              {ts ? format(new Date(ts), "h:mm a") : "N/A"}
                            </p>
                            <span className="text-white/10 text-[9px]">•</span>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[4px] border ${
                                type === "deposit"
                                  ? "bg-[#1D9E75]/5 border-[#1D9E75]/10 text-[#1D9E75]"
                                  : type === "withdrawal"
                                    ? "bg-white/[0.02] border-white/5 text-[#888888]"
                                    : "bg-white/[0.04] border-white/10 text-white"
                              }`}
                            >
                              {type}
                            </span>
                          </div>

                          {/* Detail of account path */}
                          {type === "transfer" && (
                            <p className="text-[10px] text-[#555555] mt-1 font-mono">
                              {sent
                                ? `Debited Account: •••• ${fromAcc.slice(-4)}`
                                : `Credited Account: •••• ${toAcc.slice(-4)}`}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Transaction amount */}
                      <div className="text-right">
                        <p
                          className={`font-bold text-[14px] ${
                            isIncoming ? "text-[#1D9E75]" : "text-white"
                          }`}
                        >
                          {getSign(txn)}
                          {formatCurrency(amt)}
                        </p>
                        <span className="text-[10px] text-[#555555] block mt-1">
                          Settled
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
