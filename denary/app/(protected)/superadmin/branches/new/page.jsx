"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";

export default function NewBranchPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    address: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/superadmin/branches", {
        method: "POST",
        body: JSON.stringify(formData)
      });
      const json = await res.json();
      if (res.ok && json.success) {
        router.push("/superadmin/branches");
      } else {
        setError(json.message || "Failed to create branch.");
      }
    } catch(err) {
      setError("Network error creating branch.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-8 font-sans text-white">
      <div>
        <Link href="/superadmin/branches" className="text-xs font-semibold text-[#888888] hover:text-white flex items-center gap-1.5 w-fit mb-6 transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Branches
        </Link>
        <h1 className="text-[32px] font-bold text-white tracking-tight font-display">
          Create Branch
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          Open a new branch location for Veritas Microfinance Bank.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-[8px] text-xs text-red-400 font-semibold">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#888888]">Branch Name</label>
          <input
            required
            name="name"
            value={formData.name}
            onChange={handleChange}
            type="text"
            className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
            placeholder="e.g. Bwari Main Branch"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#888888]">Branch Address</label>
          <textarea
            required
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="w-full h-24 py-3 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors resize-none"
            placeholder="Full physical address of the branch..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 mt-4 bg-[#1D9E75] hover:bg-[#15825f] text-[#0a0a0a] font-bold font-sans rounded-[10px] flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{loading ? "Creating..." : "Create Branch"}</span>
        </button>
      </form>
    </div>
  );
}
