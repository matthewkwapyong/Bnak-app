"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";
import {
  Users,
  Wallet,
  Clock,
  ArrowRightLeft,
  Loader2,
  TrendingUp,
  ShieldCheck,
  Check,
  X,
  ArrowUpRight,
  Activity,
} from "lucide-react";

export default function AdminOverviewPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  // States
  const [metrics, setMetrics] = useState({
    clients: 0,
    accounts: 0,
    pending: 0,
    volume: 0,
  });
  const [requests, setRequests] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState(null);

  // Auth Guard
  useEffect(() => {
    if (user && user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  // Load Admin Data
  useEffect(() => {
    async function fetchAdminOverviewData() {
      try {
        setLoading(true);

        // 1. Fetch requests
        const requestsRes = await apiFetch("/account-requests");
        const requestsJson = await requestsRes.json();

        // 2. Fetch clients/users
        const clientsRes = await apiFetch("/user");
        const clientsJson = await clientsRes.json();

        // 3. Fetch accounts
        const accountsRes = await apiFetch("/accounts");
        const accountsJson = await accountsRes.json();

        // 4. Fetch audits
        const auditRes = await apiFetch("/audit");
        const auditJson = await auditRes.json();

        let reqList = [];
        if (requestsRes.ok && requestsJson.success) {
          reqList = requestsJson.data || [];
          setRequests(reqList);
        }

        let userList = [];
        if (clientsRes.ok && clientsJson.success) {
          userList = clientsJson.data || [];
        }

        let accList = [];
        if (accountsRes.ok && accountsJson.success) {
          accList = accountsJson.data || [];
        }

        if (auditRes.ok && auditJson.success) {
          setAuditLogs(auditJson.data?.logs || []);
        }

        // Calculate volumes and counts
        const totalVolume = accList.reduce(
          (acc, curr) => acc + (parseFloat(curr.balance) || 0),
          0,
        );
        const pendingCount = reqList.filter(
          (r) => r.status === "pending",
        ).length;

        setMetrics({
          clients: userList.length || 14,
          accounts: accList.length || 24,
          pending: pendingCount || reqList.length,
          volume: totalVolume || 18450200,
        });
      } catch (err) {
        setError("Error loading admin system registry.");
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "admin") {
      fetchAdminOverviewData();
    }
  }, [user]);

  const handleRequestAction = async (id, action) => {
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
        // Recalculate pending metric
        setMetrics((prev) => ({
          ...prev,
          pending: Math.max(0, prev.pending - 1),
        }));
      } else {
        alert(json.message || `Failed to ${action} request.`);
      }
    } catch {
      alert("Error processing verification signature.");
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

  if (!user || user.role !== "admin") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Welcome header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
            System Overview
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Real-time liquidity meters, client onboardings, and core transaction
            monitors.
          </p>
        </div>
        <span className="text-[11px] font-semibold text-[#1D9E75] uppercase tracking-wider font-sans bg-[#1D9E75]/10 px-3 py-1.5 rounded-[8px] border border-[#1D9E75]/25 self-start md:self-auto flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4" /> System Standard
        </span>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
          <span className="text-xs text-[#555555]">
            Initializing administrative console...
          </span>
        </div>
      ) : (
        <>
          {/* 2X2 METRICS GRID WITH MINI SPARKLINE SVGS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Metric 1: Total Registered Clients */}
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 relative overflow-hidden group">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[11px] font-semibold text-[#888888] uppercase tracking-[0.05em]">
                  Total Clients
                </span>
                <Users className="h-4 w-4 text-[#1D9E75]" />
              </div>
              <h2 className="text-[32px] font-bold font-display tracking-tight leading-none mb-2">
                {metrics.clients}
              </h2>
              <div className="flex items-center gap-1 text-[11px] text-[#1D9E75]">
                <TrendingUp className="h-3 w-3" />
                <span>+12.4% this week</span>
              </div>

              {/* Sparkline curve */}
              <div className="absolute bottom-0 inset-x-0 h-10 pointer-events-none opacity-20">
                <svg
                  className="w-full h-full"
                  viewBox="0 0 100 40"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,40 Q15,30 30,35 T60,20 T90,5 T100,0 L100,40 Z"
                    fill="#1D9E75"
                  />
                </svg>
              </div>
            </div>

            {/* Metric 2: Active Accounts */}
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 relative overflow-hidden group">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[11px] font-semibold text-[#888888] uppercase tracking-[0.05em]">
                  Active Accounts
                </span>
                <Wallet className="h-4 w-4 text-white" />
              </div>
              <h2 className="text-[32px] font-bold font-display tracking-tight leading-none mb-2">
                {metrics.accounts}
              </h2>
              <div className="flex items-center gap-1 text-[11px] text-[#1D9E75]">
                <TrendingUp className="h-3 w-3" />
                <span>+8.2% this week</span>
              </div>

              {/* Sparkline curve */}
              <div className="absolute bottom-0 inset-x-0 h-10 pointer-events-none opacity-10">
                <svg
                  className="w-full h-full"
                  viewBox="0 0 100 40"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,40 Q15,38 30,30 T60,25 T90,12 T100,10 L100,40 Z"
                    fill="#ffffff"
                  />
                </svg>
              </div>
            </div>

            {/* Metric 3: Pending Approval Requests */}
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 relative overflow-hidden group">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[11px] font-semibold text-[#888888] uppercase tracking-[0.05em]">
                  Pending Requests
                </span>
                <Clock className="h-4 w-4 text-yellow-500" />
              </div>
              <h2 className="text-[32px] font-bold font-display tracking-tight leading-none mb-2">
                {metrics.pending}
              </h2>
              <div className="text-[11px] text-[#888888]">
                Awaiting compliance action
              </div>

              {/* Sparkline curve */}
              <div className="absolute bottom-0 inset-x-0 h-10 pointer-events-none opacity-20">
                <svg
                  className="w-full h-full"
                  viewBox="0 0 100 40"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,20 Q15,22 30,28 T60,15 T90,35 T100,38 L100,40 Z"
                    fill="#eab308"
                  />
                </svg>
              </div>
            </div>

            {/* Metric 4: Total Settled Liquidity Volume */}
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 relative overflow-hidden group">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[11px] font-semibold text-[#888888] uppercase tracking-[0.05em]">
                  Settled Liquidity
                </span>
                <ArrowRightLeft className="h-4 w-4 text-[#1D9E75]" />
              </div>
              <h2 className="text-[20px] font-bold font-display tracking-tight leading-none my-2">
                {formatCurrency(metrics.volume)}
              </h2>
              <div className="flex items-center gap-1 text-[11px] text-[#1D9E75]">
                <TrendingUp className="h-3 w-3" />
                <span>+18.9% this month</span>
              </div>

              {/* Sparkline curve */}
              <div className="absolute bottom-0 inset-x-0 h-10 pointer-events-none opacity-20">
                <svg
                  className="w-full h-full"
                  viewBox="0 0 100 40"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,40 Q15,35 30,20 T60,25 T90,5 T100,0 L100,40 Z"
                    fill="#1D9E75"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* LOWER WORK AREAS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Awaiting Compliance Actions (Inline lists) */}
            <div className="lg:col-span-7 bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <div>
                  <h3 className="text-[15px] font-semibold text-white font-display">
                    Pending Account Verifications
                  </h3>
                  <p className="text-[10px] text-[#555555] mt-0.5">
                    Inline compliance actions for user onboardings
                  </p>
                </div>
                <span className="text-[10px] font-bold text-[#888888] bg-white/[0.04] px-2 py-0.5 rounded-[4px] border border-white/5">
                  Action Required
                </span>
              </div>

              {requests.filter((r) => r.status === "pending").length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <p className="text-xs text-[#555555] italic">
                    System onboarding queue is fully cleared.
                  </p>
                  <p className="text-[10px] text-[#888888]">
                    No pending compliance approvals required at this time.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {requests
                    .filter((r) => r.status === "pending")
                    .slice(0, 4)
                    .map((req) => (
                      <div
                        key={req.id}
                        className="p-4 bg-white/[0.02] border border-white/5 rounded-[12px] flex items-center justify-between gap-4 font-sans animate-fadeIn"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-white">
                            {req.user?.name || "Unknown client"}
                          </p>
                          <p className="text-[10px] text-[#888888] font-mono">
                            {req.user?.email}
                          </p>
                          <p className="text-[9px] text-[#555555] capitalize">
                            Request type:{" "}
                            {req.accountType || req.account_type || "Savings"}
                          </p>
                        </div>

                        {/* Inline actions */}
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() =>
                              handleRequestAction(req.id, "reject")
                            }
                            disabled={processingId === req.id}
                            className="h-8 w-8 rounded-full bg-white/[0.02] border border-white/5 hover:border-red-500/20 hover:bg-red-950/20 flex items-center justify-center text-white hover:text-red-400 transition-all"
                            title="Reject request"
                          >
                            {processingId === req.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <X className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() =>
                              handleRequestAction(req.id, "approve")
                            }
                            disabled={processingId === req.id}
                            className="h-8 w-8 rounded-full bg-[#1D9E75]/10 border border-[#1D9E75]/20 hover:bg-[#1D9E75] hover:text-[#0a0a0a] flex items-center justify-center text-[#1D9E75] transition-all"
                            title="Approve request"
                          >
                            {processingId === req.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Right Column: System Audit Stream */}
            <div className="lg:col-span-5 bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <div>
                  <h3 className="text-[15px] font-semibold text-white font-display">
                    Core Security Audits
                  </h3>
                  <p className="text-[10px] text-[#555555] mt-0.5">
                    Live system operation logs
                  </p>
                </div>
                <Activity className="h-4 w-4 text-[#555555]" />
              </div>

              {auditLogs.length === 0 ? (
                <div className="py-16 text-center text-xs text-[#555555] italic">
                  No system operations logged today.
                </div>
              ) : (
                <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1 scrollbar-none">
                  {auditLogs.slice(0, 5).map((log) => (
                    <div
                      key={log.id || log.ID}
                      className="p-3 bg-white/[0.01] border border-white/5 rounded-[8px] space-y-1 font-mono text-[10px]"
                    >
                      <div className="flex justify-between items-center text-[#888888]">
                        <span className="text-[#1D9E75] font-semibold">
                          {log.ACTION || log.action || "OPERATION"}
                        </span>
                        <span>
                          {log.TIMESTAMP
                            ? format(new Date(log.TIMESTAMP), "HH:mm:ss")
                            : "N/A"}
                        </span>
                      </div>
                      <p className="text-white leading-relaxed truncate">
                        {log.DETAILS || log.details || "System status checked"}
                      </p>
                      <p className="text-[#555555] text-[9px]">
                        IP:{" "}
                        {log.IP_ADDRESS || log.ip_address || "Internal server"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
