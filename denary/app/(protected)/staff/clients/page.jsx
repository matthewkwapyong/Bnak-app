"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";
import { Users, Search, Loader2, MapPin } from "lucide-react";

export default function StaffClientsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [branchName, setBranchName] = useState("Loading branch...");

  useEffect(() => {
    async function fetchBranch() {
      if (!user?.branchId) {
        setBranchName("Unknown Branch");
        return;
      }
      try {
        const res = await fetch("http://localhost:5001/api/branches");
        const json = await res.json();
        if (json.success) {
          const branch = json.data.find((b) => (b.ID || b.id) === user.branchId);
          if (branch) {
            setBranchName(branch.NAME || branch.name);
          } else {
            setBranchName("Unknown Branch");
          }
        }
      } catch (e) {
        setBranchName("Error loading branch");
      }
    }
    fetchBranch();
  }, [user?.branchId]);

  useEffect(() => {
    async function fetchClients() {
      try {
        setLoading(true);
        const res = await apiFetch("/staff/clients");
        const json = await res.json();
        if (res.ok && json.success) {
          setClients(json.data || []);
        } else {
          setError(json.message || "Failed to load clients list.");
        }
      } catch (err) {
        setError("An error occurred fetching clients.");
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "staff") {
      fetchClients();
    }
  }, [user]);

  const filteredClients = clients.filter((c) => {
    const searchString = `${c.FIRST_NAME || ""} ${c.LAST_NAME || ""} ${c.EMAIL || ""}`.toLowerCase();
    return searchQuery === "" || searchString.includes(searchQuery.toLowerCase());
  });

  if (!user || user.role !== "staff") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
            Branch Clients
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Search and view clients assigned to your branch.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 bg-[#1D9E75]/10 border border-[#1D9E75]/20 text-[#1D9E75] px-3 py-1.5 rounded-full text-[13px] font-medium">
            <MapPin className="w-4 h-4" />
            Assigned to: {branchName}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
          <input
            type="text"
            placeholder="Search by name or email..."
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
            <span className="text-xs text-[#555555]">Retrieving clients...</span>
          </div>
        ) : error ? (
          <div className="p-16 text-center text-xs text-red-400 font-semibold">{error}</div>
        ) : filteredClients.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Users className="h-8 w-8 text-[#555555] mx-auto" />
            <p className="text-xs text-white font-medium">No clients found matching query</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] text-[#888888] uppercase font-bold border-b border-white/5">
                <tr>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Date Joined</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredClients.map((client) => {
                  const clientName = client.FIRST_NAME ? `${client.FIRST_NAME} ${client.LAST_NAME || ""}` : "Unknown";
                  const createdDate = client.CREATED_AT ? format(new Date(client.CREATED_AT), "dd MMM yyyy") : "Unknown";

                  return (
                    <tr key={client.ID} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/5 flex items-center justify-center font-bold text-white uppercase shrink-0">
                            {clientName[0]}
                          </div>
                          <div>
                            <div className="font-semibold text-white text-[13px]">{clientName}</div>
                            <div className="text-[10px] text-[#555555] font-mono mt-0.5">{client.EMAIL}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-[#888888] font-sans">
                        {createdDate}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider border ${
                            client.IS_ACTIVE === 1
                              ? "bg-[#1D9E75]/5 border-[#1D9E75]/10 text-[#1D9E75]"
                              : "bg-red-500/5 border-red-500/10 text-red-400"
                          }`}
                        >
                          {client.IS_ACTIVE === 1 ? "Active" : "Disabled"}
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
