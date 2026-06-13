"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";
import { FileText, Loader2, CheckCircle, XCircle } from "lucide-react";

export default function ManagerRequestsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    async function fetchRequests() {
      try {
        setLoading(true);
        const res = await apiFetch("/manager/requests");
        const json = await res.json();
        if (res.ok && json.success) {
          setRequests(json.data || []);
        } else {
          setError(json.message || "Failed to load requests.");
        }
      } catch (err) {
        setError("An error occurred fetching requests.");
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === "manager") {
      fetchRequests();
    }
  }, [user]);

  const handleAction = async (id, action) => {
    if (!confirm(`Are you sure you want to ${action} this request?`)) return;
    
    setProcessingId(id);
    try {
      const res = await apiFetch(`/manager/requests/${id}/${action}`, {
        method: "PATCH",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setRequests(requests.filter((r) => r.id !== id));
      } else {
        alert(json.message || `Failed to ${action} request.`);
      }
    } catch (err) {
      alert(`Network error during ${action}.`);
    } finally {
      setProcessingId(null);
    }
  };

  if (!user || user.role !== "manager") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Header */}
      <div>
        <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
          Account Requests
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          Review pending account opening requests for your branch.
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-[#111111] border border-white/5 rounded-[16px] overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
            <span className="text-xs text-[#555555]">Retrieving pending requests...</span>
          </div>
        ) : error ? (
          <div className="p-16 text-center text-xs text-red-400 font-semibold">{error}</div>
        ) : requests.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <FileText className="h-8 w-8 text-[#555555] mx-auto" />
            <p className="text-xs text-white font-medium">All caught up! No pending requests.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] text-[#888888] uppercase font-bold border-b border-white/5">
                <tr>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Account Type</th>
                  <th className="px-6 py-4">Requested On</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {requests.map((req) => {
                  const reqDate = req.createdAt ? format(new Date(req.createdAt), "dd MMM yyyy, HH:mm") : "Unknown";

                  return (
                    <tr key={req.id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-semibold text-white text-[13px]">{req.user.name}</div>
                          <div className="text-[10px] text-[#555555] font-mono mt-0.5">{req.user.email}</div>
                        </div>
                      </td>

                      <td className="px-6 py-4 font-semibold capitalize text-[#1D9E75]">
                        {req.accountType}
                      </td>

                      <td className="px-6 py-4 text-[#888888] font-sans">
                        {reqDate}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleAction(req.id, "reject")}
                            disabled={processingId === req.id}
                            className="h-8 px-3 rounded-[8px] bg-red-500/10 text-red-400 font-bold flex items-center gap-1.5 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                          <button
                            onClick={() => handleAction(req.id, "approve")}
                            disabled={processingId === req.id}
                            className="h-8 px-3 rounded-[8px] bg-[#1D9E75] text-[#0a0a0a] font-bold flex items-center gap-1.5 hover:bg-[#15825f] transition-colors disabled:opacity-50"
                          >
                            {processingId === req.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="h-3.5 w-3.5" />} 
                            Approve
                          </button>
                        </div>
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
