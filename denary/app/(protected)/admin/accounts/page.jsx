"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Ban,
  Wallet,
  AlertTriangle,
  UserCheck,
  Search,
  Lock,
} from "lucide-react";

export default function AdminAccountsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all"); // 'all' | 'savings' | 'current'

  // Action loading state
  const [processingId, setProcessingId] = useState(null);

  // Auth Guard
  useEffect(() => {
    if (user && user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch("/accounts");
      const json = await res.json();

      if (res.ok && json.success) {
        setAccounts(json.data || []);
      } else {
        setError(json.message || "Failed to load account registries.");
      }
    } catch {
      setError("Error establishing core ledger database bridge.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      fetchAccounts();
    }
  }, [user]);

  const handleAccountAction = async (id, action) => {
    setProcessingId(id);
    try {
      const response = await apiFetch(`/accounts/${id}/${action}`, {
        method: "PATCH",
      });
      const json = await response.json();

      if (response.ok && json.success) {
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.id === id
              ? {
                  ...acc,
                  status: action === "enable" ? "approved" : "disabled",
                }
              : acc,
          ),
        );
      } else {
        alert(json.message || `Failed to ${action} account.`);
      }
    } catch {
      alert("Error committing administrative lock state.");
    } finally {
      setProcessingId(null);
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(val || 0);

  // Filter accounts
  const filteredAccounts = accounts.filter((acc) => {
    const ownerName =
      `${acc.user?.first_name || ""} ${acc.user?.last_name || ""} ${acc.user?.name || ""}`.toLowerCase();
    const email = (acc.user?.email || "").toLowerCase();
    const number = (acc.accountNumber || "").toLowerCase();
    const type = (acc.type || "").toLowerCase();

    const matchesSearch =
      searchQuery === "" ||
      ownerName.includes(searchQuery.toLowerCase()) ||
      email.includes(searchQuery.toLowerCase()) ||
      number.includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === "all" || type === typeFilter;

    return matchesSearch && matchesType;
  });

  if (!user || user.role !== "admin") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
            Operational Accounts
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Audit standard ledgers, manage active limits, or toggle security
            access lock states.
          </p>
        </div>
        <div className="h-12 w-12 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center shrink-0">
          <Wallet className="h-5 w-5 text-[#1D9E75]" />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-[12px] text-xs text-red-200/90 font-medium">
          {error}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
          <input
            type="text"
            placeholder="Search by owner name, account number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] pl-10 pr-4 text-xs text-white placeholder-[#555555] focus:outline-none focus:border-[#1D9E75] transition-colors"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {[
            { label: "All provisions", value: "all" },
            { label: "Savings accounts", value: "savings" },
            { label: "Current accounts", value: "current" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setTypeFilter(f.value)}
              className={`h-9 px-4 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all ${
                typeFilter === f.value
                  ? "bg-[#1D9E75] text-[#0a0a0a]"
                  : "bg-white/[0.03] text-[#888888] border border-white/5 hover:text-white hover:border-white/10"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] overflow-hidden">
        <div className="px-6 py-5 border-b border-white/5 bg-white/[0.01]">
          <h2 className="text-[14px] font-bold text-white font-display">
            Operational Provision Registers
          </h2>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
            <span className="text-xs text-[#555555]">
              Querying account ledger data...
            </span>
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Wallet className="h-8 w-8 text-[#555555] mx-auto" />
            <p className="text-xs text-white font-medium">
              No provisioned accounts found
            </p>
            <p className="text-[10px] text-[#888888]">
              No matching records found in this category.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] text-[#888888] uppercase font-bold border-b border-white/5">
                <tr>
                  <th className="px-6 py-4">Beneficiary</th>
                  <th className="px-6 py-4">Account Number</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Settled Balance</th>
                  <th className="px-6 py-4">State Status</th>
                  <th className="px-6 py-4 text-right">Ledger Lock Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans">
                {filteredAccounts.map((acc) => {
                  const clientName = acc.user?.first_name
                    ? `${acc.user.first_name} ${acc.user.last_name || ""}`
                    : acc.user?.name || "Unknown";

                  const isApproved =
                    acc.status === "approved" || acc.status === "active";
                  const isDisabled =
                    acc.status === "disabled" || acc.status === "rejected";

                  return (
                    <tr
                      key={acc.id}
                      className="hover:bg-white/[0.01] transition-colors group"
                    >
                      {/* Name/Email Info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/5 flex items-center justify-center font-bold text-white uppercase shrink-0">
                            {clientName[0]}
                          </div>
                          <div>
                            <div className="font-semibold text-white text-[13px]">
                              {clientName}
                            </div>
                            <div className="text-[10px] text-[#555555] font-mono mt-0.5">
                              {acc.user?.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Account Number */}
                      <td className="px-6 py-4 text-white font-mono font-medium tracking-wider">
                        {acc.accountNumber}
                      </td>

                      {/* Account type */}
                      <td className="px-6 py-4">
                        <span className="capitalize text-[#888888] font-medium bg-white/[0.03] border border-white/5 px-2.5 py-1 rounded-[6px]">
                          {acc.type}
                        </span>
                      </td>

                      {/* Settled balance */}
                      <td className="px-6 py-4 font-bold text-white text-[13px]">
                        {formatCurrency(acc.balance)}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {isApproved && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-[#1D9E75]/5 border border-[#1D9E75]/10 text-[#1D9E75]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Active
                          </span>
                        )}
                        {isDisabled && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-red-500/5 border border-red-500/10 text-red-400">
                            <Ban className="h-3.5 w-3.5" /> Disabled
                          </span>
                        )}
                        {acc.status === "pending" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-yellow-500/5 border border-yellow-500/10 text-yellow-500">
                            <Clock className="h-3.5 w-3.5" /> Pending
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isApproved && (
                            <button
                              onClick={() =>
                                handleAccountAction(acc.id, "disable")
                              }
                              disabled={processingId === acc.id}
                              className="h-8 bg-white/[0.02] border border-white/5 hover:border-red-500/20 hover:bg-red-950/20 text-[11px] font-bold text-white hover:text-red-400 rounded-[8px] px-3.5 transition-all flex items-center gap-1.5"
                            >
                              {processingId === acc.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Ban className="h-3.5 w-3.5" />
                              )}
                              Disable Lock
                            </button>
                          )}
                          {isDisabled && (
                            <button
                              onClick={() =>
                                handleAccountAction(acc.id, "enable")
                              }
                              disabled={processingId === acc.id}
                              className="h-8 bg-[#1D9E75]/10 border border-[#1D9E75]/25 hover:bg-[#1D9E75] hover:text-[#0a0a0a] text-[11px] font-bold text-[#1D9E75] rounded-[8px] px-3.5 transition-all flex items-center gap-1.5"
                            >
                              {processingId === acc.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <UserCheck className="h-3.5 w-3.5" />
                              )}
                              Re-enable Ledger
                            </button>
                          )}
                        </div>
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
