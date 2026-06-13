"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import {
  Users,
  Briefcase,
  Building,
  CreditCard,
  FileText,
  Loader2
} from "lucide-react";

export default function SuperAdminAnalyticsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && user.role !== "superadmin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const res = await apiFetch("/superadmin/analytics");
        const json = await res.json();
        if (res.ok && json.success) {
          setMetrics(json.data);
        } else {
          setError(json.message || "Failed to load metrics.");
        }
      } catch (err) {
        setError("An error occurred fetching analytics.");
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "superadmin") {
      fetchAnalytics();
    }
  }, [user]);

  if (!user || user.role !== "superadmin") return null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
        <span className="text-xs text-[#555555]">Compiling system analytics...</span>
      </div>
    );
  }

  if (error || !metrics) {
    return <div className="p-16 text-center text-xs text-red-400 font-semibold">{error || "No data."}</div>;
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 font-sans text-white">
      <div>
        <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
          System Overview
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          High-level metrics across all Veritas Microfinance Bank branches.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Metric Cards */}
        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Building className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Total Branches</p>
          <div className="text-[40px] font-bold font-display text-white">{metrics.total_branches}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Briefcase className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Total Managers</p>
          <div className="text-[40px] font-bold font-display text-white">{metrics.total_managers}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Briefcase className="w-16 h-16 text-[#1D9E75]" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Total Staff</p>
          <div className="text-[40px] font-bold font-display text-[#1D9E75]">{metrics.total_staff}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Users className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Total Customers</p>
          <div className="text-[40px] font-bold font-display text-white">{metrics.total_customers}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <CreditCard className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Active Accounts</p>
          <div className="text-[40px] font-bold font-display text-white">{metrics.total_accounts}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <FileText className="w-16 h-16 text-[#1D9E75]" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Pending Requests</p>
          <div className="text-[40px] font-bold font-display text-[#1D9E75]">{metrics.pending_requests}</div>
        </div>
      </div>
    </div>
  );
}
