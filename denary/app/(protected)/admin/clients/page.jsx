"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";
import {
  Users,
  Search,
  ChevronRight,
  Shield,
  UserCheck,
  UserX,
  Loader2,
  Lock,
  Calendar,
  Phone,
} from "lucide-react";
import Link from "next/link";

export default function AdminClientsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  // Clients states
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'user' | 'admin'

  // Auth Guard
  useEffect(() => {
    if (user && user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  // Load clients
  useEffect(() => {
    async function fetchClients() {
      try {
        setLoading(true);
        const res = await apiFetch("/user");
        const json = await res.json();
        if (res.ok && json.success) {
          setClients(json.data || []);
        } else {
          setError(json.message || "Failed to load clients list.");
        }
      } catch (err) {
        setError("An error occurred during system client fetch.");
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "admin") {
      fetchClients();
    }
  }, [user]);

  // Search & filter mapping
  const filteredClients = clients.filter((c) => {
    const fullName =
      `${c.first_name || ""} ${c.last_name || ""} ${c.name || ""}`.toLowerCase();
    const email = (c.email || "").toLowerCase();
    const phoneNum = (c.phone_number || "").toLowerCase();
    const role = (c.role || "").toLowerCase();

    const matchesSearch =
      searchQuery === "" ||
      fullName.includes(searchQuery.toLowerCase()) ||
      email.includes(searchQuery.toLowerCase()) ||
      phoneNum.includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || role === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (!user || user.role !== "admin") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Header */}
      <div>
        <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
          Client Registry
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          Perform audits, view detailed account portfolios, or administer
          security access restrictions.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
          <input
            type="text"
            placeholder="Search by name, email, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] pl-10 pr-4 text-xs text-white placeholder-[#555555] focus:outline-none focus:border-[#1D9E75] transition-colors"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {[
            { label: "All registered clients", value: "all" },
            { label: "Standard Users", value: "user" },
            { label: "System Admins", value: "admin" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`h-9 px-4 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === f.value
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
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
            <span className="text-xs text-[#555555]">
              Retrieving client identities...
            </span>
          </div>
        ) : error ? (
          <div className="p-16 text-center text-xs text-red-400 font-semibold">
            {error}
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Users className="h-8 w-8 text-[#555555] mx-auto" />
            <p className="text-xs text-white font-medium">
              No clients found matching query
            </p>
            <p className="text-[10px] text-[#888888]">
              Try modifying filters or search terms.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] text-[#888888] uppercase font-bold border-b border-white/5">
                <tr>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Phone Number</th>
                  <th className="px-6 py-4">Date Joined</th>
                  <th className="px-6 py-4">Access Level</th>
                  <th className="px-6 py-4 text-right">Portfolio Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredClients.map((client) => {
                  const clientName = client.first_name
                    ? `${client.first_name} ${client.last_name || ""}`
                    : client.name || "Unknown";
                  const createdDate = client.createdAt
                    ? format(new Date(client.createdAt), "dd MMM yyyy")
                    : "Prior registries";

                  return (
                    <tr
                      key={client.id}
                      className="hover:bg-white/[0.01] transition-colors group"
                    >
                      {/* Name/Email Info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {/* Circular Badge */}
                          <div className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/5 flex items-center justify-center font-bold text-white uppercase shrink-0">
                            {clientName[0]}
                          </div>
                          <div>
                            <div className="font-semibold text-white text-[13px]">
                              {clientName}
                            </div>
                            <div className="text-[10px] text-[#555555] font-mono mt-0.5">
                              {client.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="px-6 py-4 text-[#888888] font-sans">
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-[#555555]" />
                          <span>{client.phone_number || "—"}</span>
                        </div>
                      </td>

                      {/* Date Joined */}
                      <td className="px-6 py-4 text-[#888888] font-sans">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#555555]" />
                          <span>{createdDate}</span>
                        </div>
                      </td>

                      {/* Role level Badge */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider border ${
                            client.role === "admin"
                              ? "bg-red-500/5 border-red-500/10 text-red-400"
                              : "bg-[#1D9E75]/5 border-[#1D9E75]/10 text-[#1D9E75]"
                          }`}
                        >
                          {client.role === "admin" ? (
                            <Shield className="h-3 w-3" />
                          ) : (
                            <UserCheck className="h-3 w-3" />
                          )}
                          {client.role || "User"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/clients/${client.id}`}
                          className="h-8 bg-white/[0.03] hover:bg-white/[0.08] text-white border border-white/5 font-semibold rounded-[8px] px-3.5 transition-all inline-flex items-center gap-1 text-[11px] group-hover:border-white/10"
                        >
                          Inspect Profile
                          <ChevronRight className="h-3.5 w-3.5 text-[#888888] group-hover:translate-x-0.5 transition-transform" />
                        </Link>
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
