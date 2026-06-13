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
  TrendingUp
} from "lucide-react";

export default function ManagerAnalyticsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const res = await apiFetch("/manager/analytics");
        if (res.ok) {
          const json = await res.json();
          if (json.success) setMetrics(json.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "manager") {
      fetchAnalytics();
    }
  }, [user]);

  if (!user || user.role !== "manager") return null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
        <span className="text-xs text-[#555555]">Compiling branch analytics...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 font-sans text-white">
      <div>
        <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
          Branch Analytics
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          Detailed metrics and operational health of your branch.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Briefcase className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Branch Staff</p>
          <div className="text-[40px] font-bold font-display text-white">{metrics?.total_staff || 0}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Users className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Total Clients</p>
          <div className="text-[40px] font-bold font-display text-white">{metrics?.total_clients || 0}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <CreditCard className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Active Accounts</p>
          <div className="text-[40px] font-bold font-display text-white">{metrics?.total_accounts || 0}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <FileText className="w-16 h-16 text-[#1D9E75]" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Pending Requests</p>
          <div className="text-[40px] font-bold font-display text-[#1D9E75]">{metrics?.pending_requests || 0}</div>
        </div>
      </div>

      <div className="bg-[#111111] border border-white/5 rounded-[16px] p-16 text-center space-y-4">
        <TrendingUp className="h-12 w-12 text-[#555555] mx-auto" />
        <h2 className="text-lg font-bold text-white font-display">More Insights Coming Soon</h2>
        <p className="text-xs text-[#888888] max-w-sm mx-auto">
          We are currently working on deep transaction analytics, staff performance metrics, and volume charts. Check back later!
        </p>
      </div>
    </div>
  );
}
