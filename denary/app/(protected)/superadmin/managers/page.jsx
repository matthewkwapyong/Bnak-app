"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";
import {
  Users,
  Search,
  Loader2,
  Plus,
} from "lucide-react";
import Link from "next/link";

export default function SuperAdminManagersPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (user && user.role !== "superadmin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    async function fetchManagers() {
      try {
        setLoading(true);
        const res = await apiFetch("/superadmin/managers");
        const json = await res.json();
        if (res.ok && json.success) {
          setManagers(json.data || []);
        } else {
          setError(json.message || "Failed to load managers list.");
        }
      } catch (err) {
        setError("An error occurred fetching managers.");
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "superadmin") {
      fetchManagers();
    }
  }, [user]);

  const filteredManagers = managers.filter((m) => {
    const searchString = `${m.FIRST_NAME || ""} ${m.LAST_NAME || ""} ${m.EMAIL || ""} ${m.BRANCH_NAME || ""}`.toLowerCase();
    return searchQuery === "" || searchString.includes(searchQuery.toLowerCase());
  });

  const handleToggleStatus = async (managerId, currentStatus) => {
    const action = currentStatus === 1 ? 'disable' : 'enable';
    try {
      const res = await apiFetch(`/superadmin/managers/${managerId}/${action}`, { method: 'PATCH' });
      if (res.ok) {
        setManagers(managers.map(m => m.ID === managerId ? { ...m, IS_ACTIVE: currentStatus === 1 ? 0 : 1 } : m));
      } else {
        alert("Failed to toggle status");
      }
    } catch(err) {
      alert("Error toggling status");
    }
  };

  if (!user || user.role !== "superadmin") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
            Managers Registry
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Manage all branch managers across the system.
          </p>
        </div>
        <Link
          href="/superadmin/managers/new"
          className="h-11 px-5 rounded-[10px] bg-[#1D9E75] hover:bg-[#15825f] text-[#0a0a0a] font-bold font-sans flex items-center justify-center gap-2 transition-all w-full md:w-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Manager</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
          <input
            type="text"
            placeholder="Search by name, email, or branch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] pl-10 pr-4 text-xs text-white placeholder-[#555555] focus:outline-none focus:border-[#1D9E75] transition-colors"
          />
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
            <span className="text-xs text-[#555555]">Retrieving managers...</span>
          </div>
        ) : error ? (
          <div className="p-16 text-center text-xs text-red-400 font-semibold">{error}</div>
        ) : filteredManagers.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Users className="h-8 w-8 text-[#555555] mx-auto" />
            <p className="text-xs text-white font-medium">No managers found matching query</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] text-[#888888] uppercase font-bold border-b border-white/5">
                <tr>
                  <th className="px-6 py-4">Manager</th>
                  <th className="px-6 py-4">Branch</th>
                  <th className="px-6 py-4">Date Added</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredManagers.map((manager) => {
                  const managerName = manager.FIRST_NAME ? `${manager.FIRST_NAME} ${manager.LAST_NAME || ""}` : "Unknown";
                  const createdDate = manager.CREATED_AT ? format(new Date(manager.CREATED_AT), "dd MMM yyyy") : "Unknown";

                  return (
                    <tr key={manager.ID} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/5 flex items-center justify-center font-bold text-white uppercase shrink-0">
                            {managerName[0]}
                          </div>
                          <div>
                            <div className="font-semibold text-white text-[13px]">{managerName}</div>
                            <div className="text-[10px] text-[#555555] font-mono mt-0.5">{manager.EMAIL}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-[#888888] font-sans">
                        {manager.BRANCH_NAME || "Unassigned"}
                      </td>

                      <td className="px-6 py-4 text-[#888888] font-sans">
                        {createdDate}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider border ${
                            manager.IS_ACTIVE === 1
                              ? "bg-[#1D9E75]/5 border-[#1D9E75]/10 text-[#1D9E75]"
                              : "bg-red-500/5 border-red-500/10 text-red-400"
                          }`}
                        >
                          {manager.IS_ACTIVE === 1 ? "Active" : "Disabled"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(manager.ID, manager.IS_ACTIVE)}
                          className="h-8 bg-white/[0.03] hover:bg-white/[0.08] text-white border border-white/5 font-semibold rounded-[8px] px-3.5 transition-all inline-flex items-center gap-1 text-[11px] group-hover:border-white/10"
                        >
                          {manager.IS_ACTIVE === 1 ? "Disable" : "Enable"}
                        </button>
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
