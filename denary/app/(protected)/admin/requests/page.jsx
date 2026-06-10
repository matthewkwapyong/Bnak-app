"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";
import {
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  Loader2,
  Check,
  X,
  AlertTriangle,
  User,
  Calendar,
} from "lucide-react";

export default function AdminRequestsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // States to track inline confirmations
  // pendingConfirm = { id: reqId, action: 'approve' | 'reject' | null }
  const [pendingConfirm, setPendingConfirm] = useState({
    id: null,
    action: null,
  });
  const [processingId, setProcessingId] = useState(null);

  // Auth Guard
  useEffect(() => {
    if (user && user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiFetch("/account-requests");
      const json = await response.json();
      if (response.ok && json.success) {
        setRequests(json.data || []);
      } else {
        setError(json.message || "Failed to load account requests registry.");
      }
    } catch {
      setError("Error establishing database compliance bridge.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      fetchRequests();
    }
  }, [user]);

  const handleAction = async (id, action) => {
    setProcessingId(id);
    try {
      const response = await apiFetch(`/account-requests/${id}/${action}`, {
        method: "PATCH",
      });
      const json = await response.json();

      if (response.ok && json.success) {
        // Update requests state
        setRequests((prev) =>
          prev.map((req) =>
            req.id === id
              ? {
                  ...req,
                  status: action === "approve" ? "approved" : "rejected",
                }
              : req,
          ),
        );
        // Clear confirm state
        setPendingConfirm({ id: null, action: null });
      } else {
        alert(json.message || `Failed to ${action} request.`);
      }
    } catch {
      alert("Error committing compliant state update.");
    } finally {
      setProcessingId(null);
    }
  };

  if (!user || user.role !== "admin") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
            Account Verifications
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Review and approve complementary Savings and Current account
            requests instantly.
          </p>
        </div>
        <div className="h-12 w-12 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center shrink-0">
          <ShieldAlert className="h-5 w-5 text-[#1D9E75]" />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-[12px] text-xs text-red-200/90 font-medium">
          {error}
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] overflow-hidden">
        <div className="px-6 py-5 border-b border-white/5 bg-white/[0.01]">
          <h2 className="text-[14px] font-bold text-white font-display">
            Onboarding & Requests Ledger
          </h2>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
            <span className="text-xs text-[#555555]">
              Querying account registries...
            </span>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Clock className="h-8 w-8 text-[#555555] mx-auto" />
            <p className="text-xs text-white font-medium">
              No account requests found
            </p>
            <p className="text-[10px] text-[#888888]">
              The verification queue is currently empty.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] text-[#888888] uppercase font-bold border-b border-white/5">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Request Type</th>
                  <th className="px-6 py-4">Submission Date</th>
                  <th className="px-6 py-4">Verification Status</th>
                  <th className="px-6 py-4 text-right">Inline Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans">
                {requests.map((req) => {
                  const clientName = req.user?.first_name
                    ? `${req.user.first_name} ${req.user.last_name || ""}`
                    : req.user?.name || "Unknown";
                  const createdDate = req.createdAt
                    ? format(new Date(req.createdAt), "dd MMM yyyy")
                    : "Prior registries";

                  const isPending = req.status === "pending";
                  const isConfirming = pendingConfirm.id === req.id;

                  return (
                    <tr
                      key={req.id}
                      className="hover:bg-white/[0.01] transition-colors group"
                    >
                      {/* User Info */}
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
                              {req.user?.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Request account type */}
                      <td className="px-6 py-4">
                        <span className="capitalize text-white font-medium bg-white/[0.03] border border-white/5 px-2.5 py-1 rounded-[6px]">
                          {req.accountType || req.account_type || "Savings"}
                        </span>
                      </td>

                      {/* Created Date */}
                      <td className="px-6 py-4 text-[#888888] font-sans">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#555555]" />
                          <span>{createdDate}</span>
                        </div>
                      </td>

                      {/* Verification Status Badge */}
                      <td className="px-6 py-4">
                        {req.status === "pending" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-yellow-500/5 border border-yellow-500/10 text-yellow-500">
                            <Clock className="h-3.5 w-3.5" /> Pending
                          </span>
                        )}
                        {req.status === "approved" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-[#1D9E75]/5 border border-[#1D9E75]/10 text-[#1D9E75]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                          </span>
                        )}
                        {req.status === "rejected" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-red-500/5 border border-red-500/10 text-red-400">
                            <XCircle className="h-3.5 w-3.5" /> Rejected
                          </span>
                        )}
                      </td>

                      {/* Inline Actions */}
                      <td className="px-6 py-4 text-right">
                        {isPending ? (
                          isConfirming ? (
                            /* INLINE CONFIRMATION UX */
                            <div className="flex items-center justify-end gap-2.5 animate-fadeIn">
                              <span className="text-[10px] font-semibold text-[#888888]">
                                Confirm {pendingConfirm.action}?
                              </span>
                              <button
                                onClick={() =>
                                  setPendingConfirm({ id: null, action: null })
                                }
                                disabled={processingId === req.id}
                                className="h-7 px-2.5 bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] text-[10px] font-semibold text-white rounded-[6px] transition-all"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() =>
                                  handleAction(req.id, pendingConfirm.action)
                                }
                                disabled={processingId === req.id}
                                className={`h-7 px-3.5 text-[#0a0a0a] hover:text-white text-[10px] font-bold rounded-[6px] transition-all flex items-center gap-1 ${
                                  pendingConfirm.action === "approve"
                                    ? "bg-[#1D9E75] hover:bg-[#0F6E56]"
                                    : "bg-red-500 hover:bg-red-600 text-white"
                                }`}
                              >
                                {processingId === req.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  `Yes, ${pendingConfirm.action}`
                                )}
                              </button>
                            </div>
                          ) : (
                            /* Standard actions */
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() =>
                                  setPendingConfirm({
                                    id: req.id,
                                    action: "reject",
                                  })
                                }
                                className="h-8 bg-white/[0.02] border border-white/5 hover:border-red-500/20 hover:bg-red-950/20 text-[11px] font-bold text-white hover:text-red-400 rounded-[8px] px-3.5 transition-all flex items-center gap-1"
                              >
                                <X className="h-3.5 w-3.5" />
                                Reject
                              </button>
                              <button
                                onClick={() =>
                                  setPendingConfirm({
                                    id: req.id,
                                    action: "approve",
                                  })
                                }
                                className="h-8 bg-[#1D9E75]/10 border border-[#1D9E75]/25 hover:bg-[#1D9E75] hover:text-[#0a0a0a] text-[11px] font-bold text-[#1D9E75] rounded-[8px] px-3.5 transition-all flex items-center gap-1"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Approve
                              </button>
                            </div>
                          )
                        ) : (
                          <span className="text-[10px] text-[#555555] italic">
                            Cleared
                          </span>
                        )}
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
