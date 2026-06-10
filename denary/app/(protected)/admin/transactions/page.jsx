"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";
import {
  ArrowRightLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Shield,
  Loader2,
  Calendar,
  Globe,
  Search,
  CheckCircle,
  FileText,
} from "lucide-react";

export default function AdminTransactionsLedgerPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  // States
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all"); // 'all' | 'DEPOSIT' | 'WITHDRAW' | 'TRANSFER'

  // Auth Guard
  useEffect(() => {
    if (user && user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  // Load audit logs
  useEffect(() => {
    async function fetchAuditLogs() {
      try {
        setLoading(true);
        setError(null);

        let url = "/audit?limit=100";
        if (actionFilter !== "all") {
          // If actionFilter is DEPOSIT, search for action=DEPOSIT. Same for TRANSFER
          url += `&action=${actionFilter}`;
        }

        const res = await apiFetch(url);
        const json = await res.json();

        if (res.ok && json.success) {
          // Filter logs to keep only ledger transactions
          const allLogs = json.data.logs || [];
          const ledgerLogs = allLogs.filter((log) =>
            ["DEPOSIT", "WITHDRAWAL", "WITHDRAW", "TRANSFER"].includes(
              log.action,
            ),
          );
          setLogs(ledgerLogs);
        } else {
          setError(
            json.message || "Failed to load global transaction registers.",
          );
        }
      } catch (err) {
        setError("Error establishing core ledger database bridge.");
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "admin") {
      fetchAuditLogs();
    }
  }, [user, actionFilter]);

  // Client-side search filters
  const filteredLogs = logs.filter((log) => {
    const metaStr =
      typeof log.metadata === "string"
        ? log.metadata
        : JSON.stringify(log.metadata || {});
    const email = (log.user?.email || "").toLowerCase();
    const action = (log.action || "").toLowerCase();
    const details = (log.entityId || "").toLowerCase();

    return (
      searchQuery === "" ||
      metaStr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.includes(searchQuery.toLowerCase()) ||
      action.includes(searchQuery.toLowerCase()) ||
      details.includes(searchQuery.toLowerCase())
    );
  });

  const parseMetadata = (log) => {
    try {
      if (typeof log.metadata === "object" && log.metadata !== null) {
        return log.metadata;
      }
      return JSON.parse(log.metadata || "{}");
    } catch {
      return {};
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(val || 0);

  if (!user || user.role !== "admin") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Header */}
      <div>
        <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
          Global Transaction Ledger
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          A centralized, unalterable system registry tracking all deposit,
          withdrawal, and transfer settlements.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
          <input
            type="text"
            placeholder="Search by account number, meta keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] pl-10 pr-4 text-xs text-white placeholder-[#555555] focus:outline-none focus:border-[#1D9E75] transition-colors"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {[
            { label: "All audit streams", value: "all" },
            { label: "Deposits", value: "DEPOSIT" },
            { label: "Withdrawals", value: "WITHDRAWAL" },
            { label: "Transfers", value: "TRANSFER" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setActionFilter(f.value)}
              className={`h-9 px-4 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all ${
                actionFilter === f.value
                  ? "bg-[#1D9E75] text-[#0a0a0a]"
                  : "bg-white/[0.03] text-[#888888] border border-white/5 hover:text-white hover:border-white/10"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Ledger List Card */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
            <span className="text-xs text-[#555555]">
              Querying master ledger database...
            </span>
          </div>
        ) : error ? (
          <div className="p-16 text-center text-xs text-red-400 font-semibold">
            {error}
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <ArrowRightLeft className="h-8 w-8 text-[#555555] mx-auto" />
            <p className="text-xs text-white font-medium">
              No ledger matches found
            </p>
            <p className="text-[10px] text-[#888888]">
              No matching records found in this action view.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] text-[#888888] uppercase font-bold border-b border-white/5">
                <tr>
                  <th className="px-6 py-4">Execution Time</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Initiated By</th>
                  <th className="px-6 py-4">Diagnostic Meta Details</th>
                  <th className="px-6 py-4 text-right">Settled Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredLogs.map((log) => {
                  const meta = parseMetadata(log);
                  const isIncoming = log.action === "DEPOSIT";

                  // Detail summary constructor
                  let detailsStr = "General ledger transaction";
                  if (log.action === "DEPOSIT") {
                    detailsStr = `Credited account •••• ${meta.accountNumber?.slice(-4) || "—"}`;
                  } else if (
                    log.action === "WITHDRAWAL" ||
                    log.action === "WITHDRAW"
                  ) {
                    detailsStr = `Debited account •••• ${meta.accountNumber?.slice(-4) || "—"}`;
                  } else if (log.action === "TRANSFER") {
                    detailsStr = `Transfer: •••• ${meta.fromAccountNumber?.slice(-4) || "—"} → •••• ${meta.toAccountNumber?.slice(-4) || "—"}`;
                  }

                  const amount = meta.amount || 0;

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-white/[0.01] transition-colors group font-sans"
                    >
                      {/* Date details */}
                      <td className="px-6 py-4 text-[#888888]">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-[#555555]" />
                          <span>
                            {log.timestamp
                              ? format(
                                  new Date(log.timestamp),
                                  "dd MMM yyyy · HH:mm:ss",
                                )
                              : "N/A"}
                          </span>
                        </div>
                      </td>

                      {/* Action Code */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] text-[10px] font-bold border ${
                            isIncoming
                              ? "bg-[#1D9E75]/5 border-[#1D9E75]/10 text-[#1D9E75]"
                              : "bg-white/[0.03] border-white/5 text-[#888888]"
                          }`}
                        >
                          {isIncoming ? (
                            <ArrowDownLeft className="h-3 w-3" />
                          ) : (
                            <ArrowUpRight className="h-3 w-3" />
                          )}
                          {log.action}
                        </span>
                      </td>

                      {/* User Email who triggered */}
                      <td className="px-6 py-4 font-mono text-[#888888]">
                        {log.user?.email || "System server"}
                      </td>

                      {/* Metadata detail summary */}
                      <td className="px-6 py-4 text-white font-medium">
                        {detailsStr}
                      </td>

                      {/* Amount column */}
                      <td className="px-6 py-4 text-right">
                        <p
                          className={`font-bold text-[13px] ${
                            isIncoming ? "text-[#1D9E75]" : "text-white"
                          }`}
                        >
                          {isIncoming ? "+" : "-"}
                          {formatCurrency(amount)}
                        </p>
                        <span className="text-[10px] text-[#555555] block mt-0.5 font-mono flex items-center justify-end gap-1">
                          <Globe className="h-2.5 w-2.5" />
                          {log.ipAddress || "Internal"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
