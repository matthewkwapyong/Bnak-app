"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { ArrowLeft, Loader2, Users, Briefcase } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function BranchDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const user = useUserStore((state) => state.user);

  const [branchData, setBranchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && user.role !== "superadmin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    async function fetchBranch() {
      try {
        setLoading(true);
        const res = await apiFetch(`/superadmin/branches/${params.id}`);
        const json = await res.json();
        if (res.ok && json.success) {
          setBranchData(json.data);
        } else {
          setError(json.message || "Failed to load branch details.");
        }
      } catch (err) {
        setError("An error occurred fetching branch details.");
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "superadmin" && params.id) {
      fetchBranch();
    }
  }, [user, params.id]);

  const handleToggleStatus = async (currentStatus) => {
    const action = currentStatus === 1 ? 'disable' : 'enable';
    try {
      const res = await apiFetch(`/superadmin/branches/${params.id}/${action}`, { method: 'PATCH' });
      if (res.ok) {
        setBranchData({
          ...branchData,
          branch: { ...branchData.branch, IS_ACTIVE: currentStatus === 1 ? 0 : 1 }
        });
      } else {
        alert("Failed to toggle status");
      }
    } catch(err) {
      alert("Error toggling status");
    }
  };

  if (!user || user.role !== "superadmin") return null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
        <span className="text-xs text-[#555555]">Loading branch data...</span>
      </div>
    );
  }

  if (error || !branchData || !branchData.branch) {
    return (
      <div className="p-16 text-center text-xs text-red-400 font-semibold">
        {error || "Branch not found."}
      </div>
    );
  }

  const { branch, stats } = branchData;
  const createdDate = branch.CREATED_AT ? format(new Date(branch.CREATED_AT), "dd MMM yyyy") : "Unknown";

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 font-sans text-white">
      <div>
        <Link href="/superadmin/branches" className="text-xs font-semibold text-[#888888] hover:text-white flex items-center gap-1.5 w-fit mb-6 transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Branches
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
              {branch.NAME}
            </h1>
            <p className="text-xs text-[#888888] mt-1">{branch.ADDRESS}</p>
          </div>
          <button
            onClick={() => handleToggleStatus(branch.IS_ACTIVE)}
            className={`h-11 px-5 rounded-[10px] font-bold font-sans transition-all border ${
              branch.IS_ACTIVE === 1 
              ? "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20" 
              : "bg-[#1D9E75]/10 text-[#1D9E75] border-[#1D9E75]/20 hover:bg-[#1D9E75]/20"
            }`}
          >
            {branch.IS_ACTIVE === 1 ? "Disable Branch" : "Enable Branch"}
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Users className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Total Managers</p>
          <div className="text-[32px] font-bold font-display text-white">{stats?.total_managers || 0}</div>
        </div>
        
        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Briefcase className="w-16 h-16 text-white" />
          </div>
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Total Staff</p>
          <div className="text-[32px] font-bold font-display text-white">{stats?.total_staff || 0}</div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-[16px] relative overflow-hidden group">
          <p className="text-xs text-[#888888] font-semibold mb-1 uppercase tracking-wider">Status</p>
          <div className={`text-[24px] mt-2 font-bold font-display ${branch.IS_ACTIVE === 1 ? "text-[#1D9E75]" : "text-red-400"}`}>
            {branch.IS_ACTIVE === 1 ? "Operational" : "Disabled"}
          </div>
          <p className="text-[10px] text-[#555555] mt-2">Created on {createdDate}</p>
        </div>
      </div>

    </div>
  );
}
