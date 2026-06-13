"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import {
  Users,
  Briefcase,
  CreditCard,
  FileText,
  Loader2,
  ChevronRight
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function ManagerDashboard() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  const [metrics, setMetrics] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [metricsRes, reqsRes] = await Promise.all([
          apiFetch("/manager/analytics"),
          apiFetch("/manager/requests")
        ]);

        if (metricsRes.ok) {
          const mJson = await metricsRes.json();
          if (mJson.success) setMetrics(mJson.data);
        }

        if (reqsRes.ok) {
          const rJson = await reqsRes.json();
          if (rJson.success) setRequests(rJson.data?.slice(0, 5) || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "manager") {
      fetchData();
    }
  }, [user]);

  if (!user || user.role !== "manager") return null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
        <span className="text-xs text-[#555555]">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 font-sans text-white">
      <div>
        <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
          Welcome back, {user.first_name || "Manager"}
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          Here is the overview of your assigned branch operations.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Briefcase className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Branch Staff</p>
          <div className="text-[32px] font-bold font-display text-white">{metrics?.total_staff || 0}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Users className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Total Clients</p>
          <div className="text-[32px] font-bold font-display text-white">{metrics?.total_clients || 0}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <CreditCard className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Active Accounts</p>
          <div className="text-[32px] font-bold font-display text-white">{metrics?.total_accounts || 0}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <FileText className="w-16 h-16 text-[#1D9E75]" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Pending Requests</p>
          <div className="text-[32px] font-bold font-display text-[#1D9E75]">{metrics?.pending_requests || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold font-display tracking-tight text-white">Recent Account Requests</h2>
            <Link href="/manager/requests" className="text-xs font-semibold text-[#1D9E75] hover:text-[#15825f] flex items-center gap-1 transition-colors">
              View All <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {requests.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-8">
              <FileText className="h-8 w-8 text-[#555555]" />
              <p className="text-xs text-[#888888] font-medium">No pending requests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map(req => (
                <div key={req.id} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-[10px] hover:bg-white/[0.04] transition-colors">
                  <div>
                    <div className="font-semibold text-[13px]">{req.user?.name || "Unknown"}</div>
                    <div className="text-[11px] text-[#888888] mt-0.5 capitalize">{req.accountType} Account</div>
                  </div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-orange-500/10 text-orange-400 border border-orange-500/20">
                    Pending
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 flex flex-col items-center justify-center text-center space-y-4">
           <div className="w-16 h-16 rounded-full bg-[#1D9E75]/10 flex items-center justify-center">
             <Briefcase className="h-8 w-8 text-[#1D9E75]" />
           </div>
           <div>
             <h3 className="text-base font-bold text-white font-display">Manage Branch Staff</h3>
             <p className="text-xs text-[#888888] mt-2 max-w-[280px]">
               Add new staff accounts or modify existing ones to keep your branch operational.
             </p>
           </div>
           <Link href="/manager/staff/new" className="h-10 px-5 bg-white text-[#0a0a0a] rounded-[8px] font-bold text-xs flex items-center gap-2 hover:bg-gray-200 transition-colors mt-4">
             Create Staff Account
           </Link>
        </div>
      </div>
    </div>
  );
}
