"use client";

import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";
import {
  Shield,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Filter,
  Globe,
  Calendar,
  Sparkles,
} from "lucide-react";

// Action badge style mappings (design-system dark palette)
const ACTION_STYLES = {
  TRANSFER: "bg-white/[0.03] border-white/5 text-white",
  DEPOSIT: "bg-[#1D9E75]/5 border-[#1D9E75]/10 text-[#1D9E75]",
  WITHDRAWAL: "bg-red-500/5 border-red-500/10 text-red-400",
  PIN_SET: "bg-white/[0.04] border-white/10 text-white",
  PIN_CHANGED: "bg-white/[0.04] border-white/10 text-white",
  ACCOUNT_APPROVED: "bg-[#1D9E75]/5 border-[#1D9E75]/10 text-[#1D9E75]",
  ACCOUNT_REJECTED: "bg-red-500/5 border-red-500/10 text-red-400",
};

const actionStyle = (action) =>
  ACTION_STYLES[action] ?? "bg-white/[0.02] border-white/5 text-[#888888]";

const ACTIONS = [
  "",
  "TRANSFER",
  "DEPOSIT",
  "WITHDRAWAL",
  "PIN_SET",
  "PIN_CHANGED",
  "ACCOUNT_APPROVED",
  "ACCOUNT_REJECTED",
];

const ENTITIES = ["", "accounts", "users"];

export default function AdminAuditPage() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [entityFilter, setEntityFilter] = useState("");
  const [page, setPage] = useState(1);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page, limit: 50 });
      const action = actionFilter === "__all__" ? "" : actionFilter;
      const entity = entityFilter === "__all__" ? "" : entityFilter;

      if (search) params.set("search", search);
      if (action) params.set("action", action);
      if (entity) params.set("entity", entity);

      const res = await apiFetch(`/audit?${params.toString()}`);
      const json = await res.json();

      if (res.ok && json.success) {
        setLogs(json.data.logs);
        setPagination(json.data.pagination);
      } else {
        setError(json.message || "Failed to load audit logs.");
      }
    } catch {
      setError("Network registry fetch error.");
    } finally {
      setLoading(false);
    }
  }, [page, search, actionFilter, entityFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [search, actionFilter, entityFilter]);

  const userName = (log) => {
    if (!log.user?.email) return "System Action";
    const first = log.user.firstName || "";
    const last = log.user.lastName || "";
    return first || last ? `${first} ${last}`.trim() : log.user.email;
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(val || 0);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
            Compliance Audit Stream
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Real-time, unalterable system events tracker and compliance audit
            ledger logs.
          </p>
        </div>
        <div className="h-12 w-12 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center shrink-0">
          <Shield className="h-5 w-5 text-[#1D9E75]" />
        </div>
      </div>

      {/* Filters & Search Control Grid */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by action, client, actor..."
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] pl-10 pr-4 text-xs text-white placeholder-[#555555] focus:outline-none focus:border-[#1D9E75] transition-colors"
          />
        </div>

        {/* Filters pills group */}
        <div className="flex items-center gap-3 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] uppercase font-bold text-[#555555] tracking-wider">
              Action:
            </span>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="h-9 bg-[#1a1a1a] border border-white/5 rounded-[8px] px-3 text-xs text-white focus:outline-none focus:border-[#1D9E75] cursor-pointer"
            >
              <option value="__all__">All Actions</option>
              {ACTIONS.filter(Boolean).map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] uppercase font-bold text-[#555555] tracking-wider">
              Entity:
            </span>
            <select
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              className="h-9 bg-[#1a1a1a] border border-white/5 rounded-[8px] px-3 text-xs text-white focus:outline-none focus:border-[#1D9E75] cursor-pointer"
            >
              <option value="__all__">All Entities</option>
              {ENTITIES.filter(Boolean).map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>

          <span className="ml-auto text-xs text-[#888888] font-mono shrink-0">
            {pagination.total.toLocaleString()} events
          </span>
        </div>
      </div>

      {/* Main Audit List Container */}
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
        ) : logs.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Shield className="h-8 w-8 text-[#555555] mx-auto" />
            <p className="text-xs text-white font-medium">
              No events cataloged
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
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Entity</th>
                  <th className="px-6 py-4">Actor</th>
                  <th className="px-6 py-4">IP Address</th>
                  <th className="px-6 py-4 text-right">Execution Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-white/[0.01] transition-colors group"
                  >
                    {/* Action Badge & Meta */}
                    <td className="px-6 py-4">
                      <div>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold border capitalize ${actionStyle(log.action)}`}
                        >
                          {log.action.toLowerCase().replace(/_/g, " ")}
                        </span>
                        {log.metadata && (
                          <div
                            className="text-[10px] text-[#888888] font-mono mt-1 max-w-[200px] truncate leading-normal"
                            title={
                              typeof log.metadata === "string"
                                ? log.metadata
                                : JSON.stringify(log.metadata)
                            }
                          >
                            {(() => {
                              const meta =
                                typeof log.metadata === "string"
                                  ? JSON.parse(log.metadata)
                                  : log.metadata;
                              if (meta.amount != null) {
                                return `Value: ${formatCurrency(meta.amount)}`;
                              }
                              return Object.keys(meta).length > 0
                                ? JSON.stringify(meta)
                                : "";
                            })()}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Entity & ID */}
                    <td className="px-6 py-4 text-white font-medium capitalize">
                      <p className="text-[13px]">{log.entity || "—"}</p>
                      {log.entityId && (
                        <p
                          className="text-[10px] text-[#555555] font-mono mt-0.5 truncate max-w-[140px]"
                          title={log.entityId}
                        >
                          {log.entityId.slice(0, 16)}…
                        </p>
                      )}
                    </td>

                    {/* Actor Details */}
                    <td className="px-6 py-4 text-white">
                      <p className="text-[13px] font-semibold">
                        {userName(log)}
                      </p>
                      {log.user?.email && (
                        <p className="text-[10px] text-[#555555] font-mono mt-0.5">
                          {log.user.email}
                        </p>
                      )}
                    </td>

                    {/* IP */}
                    <td className="px-6 py-4 text-[#888888] font-mono">
                      <div className="flex items-center gap-1.5">
                        <Globe className="h-3.5 w-3.5 text-[#555555]" />
                        <span>{log.ipAddress || "Internal System"}</span>
                      </div>
                    </td>

                    {/* Timestamp */}
                    <td className="px-6 py-4 text-[#888888] text-right font-sans">
                      <div className="flex items-center justify-end gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#555555]" />
                        <span>
                          {log.timestamp
                            ? format(
                                new Date(log.timestamp),
                                "dd MMM yyyy · HH:mm:ss",
                              )
                            : "—"}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <p className="text-xs text-[#888888]">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="h-10 w-10 flex items-center justify-center rounded-[10px] border border-white/5 bg-[#111111] text-white disabled:opacity-40 hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="h-10 w-10 flex items-center justify-center rounded-[10px] border border-white/5 bg-[#111111] text-white disabled:opacity-40 hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
