"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";

export default function NewManagerPage() {
  const router = useRouter();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    branchId: ""
  });

  useEffect(() => {
    async function fetchBranches() {
      try {
        const res = await apiFetch("/superadmin/branches");
        const json = await res.json();
        if (res.ok && json.success) {
          setBranches(json.data || []);
        }
      } catch(err) {
        console.error("Error fetching branches:", err);
      }
    }
    fetchBranches();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/superadmin/managers", {
        method: "POST",
        body: JSON.stringify(formData)
      });
      const json = await res.json();
      if (res.ok && json.success) {
        router.push("/superadmin/managers");
      } else {
        setError(json.message || "Failed to create manager.");
      }
    } catch(err) {
      setError("Network error creating manager.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-8 font-sans text-white">
      <div>
        <Link href="/superadmin/managers" className="text-xs font-semibold text-[#888888] hover:text-white flex items-center gap-1.5 w-fit mb-6 transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Managers
        </Link>
        <h1 className="text-[32px] font-bold text-white tracking-tight font-display">
          Create Manager
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          Assign a new manager account to a specific branch.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-[8px] text-xs text-red-400 font-semibold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#888888]">First Name</label>
            <input
              required
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              type="text"
              className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
              placeholder="John"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#888888]">Last Name</label>
            <input
              required
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              type="text"
              className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
              placeholder="Doe"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#888888]">Email Address</label>
          <input
            required
            name="email"
            value={formData.email}
            onChange={handleChange}
            type="email"
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
            placeholder="john@veritas.edu.ng"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#888888]">Temporary Password</label>
          <input
            required
            name="password"
            value={formData.password}
            onChange={handleChange}
            type="password"
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
            placeholder="••••••••"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#888888]">Assign to Branch</label>
          <select
            required
            name="branchId"
            value={formData.branchId}
            onChange={handleChange}
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors appearance-none"
          >
            <option value="" disabled>Select a branch...</option>
            {branches.map(b => (
              <option key={b.ID} value={b.ID}>{b.NAME} - {b.ADDRESS}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 mt-4 bg-[#1D9E75] hover:bg-[#15825f] text-[#0a0a0a] font-bold font-sans rounded-[10px] flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{loading ? "Creating..." : "Create Manager Account"}</span>
        </button>
      </form>
    </div>
  );
}
