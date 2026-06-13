"use client";

import { useUserStore } from "@/store/userStore";
import { Users, ArrowDownCircle, ArrowUpCircle, Search, MapPin, FileText } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function StaffDashboard() {
  const user = useUserStore((state) => state.user);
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

  if (!user || user.role !== "staff") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 font-sans text-white">
      <div>
        <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
          Staff Dashboard
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          Welcome back, {user.first_name || "Staff"}. Select an action to assist clients.
        </p>
        <div className="mt-4 inline-flex items-center gap-1.5 bg-[#1D9E75]/10 border border-[#1D9E75]/20 text-[#1D9E75] px-3 py-1.5 rounded-full text-[13px] font-medium">
          <MapPin className="w-4 h-4" />
          Assigned to: {branchName}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Link href="/staff/deposit" className="bg-[#111111] border border-white/5 hover:border-[#1D9E75]/30 p-6 rounded-[16px] relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
            <ArrowDownCircle className="w-24 h-24 text-[#1D9E75]" />
          </div>
          <div className="w-12 h-12 bg-[#1D9E75]/10 rounded-full flex items-center justify-center mb-4">
            <ArrowDownCircle className="w-6 h-6 text-[#1D9E75]" />
          </div>
          <h2 className="text-lg font-bold font-display text-white">Process Deposit</h2>
          <p className="text-xs text-[#888888] mt-2 max-w-[200px]">
            Receive cash and credit a client's account balance.
          </p>
        </Link>

        <Link href="/staff/withdraw" className="bg-[#111111] border border-white/5 hover:border-orange-500/30 p-6 rounded-[16px] relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
            <ArrowUpCircle className="w-24 h-24 text-orange-400" />
          </div>
          <div className="w-12 h-12 bg-orange-500/10 rounded-full flex items-center justify-center mb-4">
            <ArrowUpCircle className="w-6 h-6 text-orange-400" />
          </div>
          <h2 className="text-lg font-bold font-display text-white">Process Withdrawal</h2>
          <p className="text-xs text-[#888888] mt-2 max-w-[200px]">
            Debit a client's account and dispense cash over the counter.
          </p>
        </Link>

        <Link href="/staff/clients" className="bg-[#111111] border border-white/5 hover:border-blue-500/30 p-6 rounded-[16px] relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
            <Users className="w-24 h-24 text-blue-400" />
          </div>
          <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mb-4">
            <Search className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-lg font-bold font-display text-white">Lookup Client</h2>
          <p className="text-xs text-[#888888] mt-2 max-w-[200px]">
            Search for clients in your branch to view their details.
          </p>
        </Link>

        <Link href="/staff/requests" className="bg-[#111111] border border-white/5 hover:border-purple-500/30 p-6 rounded-[16px] relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
            <Users className="w-24 h-24 text-purple-400" />
          </div>
          <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-6 h-6 text-purple-400" />
          </div>
          <h2 className="text-lg font-bold font-display text-white">Account Requests</h2>
          <p className="text-xs text-[#888888] mt-2 max-w-[200px]">
            Review and approve new account requests for your branch.
          </p>
        </Link>
      </div>
    </div>
  );
}
