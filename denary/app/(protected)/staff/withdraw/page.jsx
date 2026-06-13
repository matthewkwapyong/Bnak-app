"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ArrowUpCircle, Loader2, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function StaffWithdrawPage() {
  const router = useRouter();
  
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [accountInfo, setAccountInfo] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const verifyAccount = async () => {
    if (!accountNumber) return;
    setVerifying(true);
    setError(null);
    setAccountInfo(null);
    setSuccess(null);
    try {
      const res = await apiFetch(`/staff/accounts/${accountNumber}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setAccountInfo(json.data);
      } else {
        setError(json.message || "Account not found or not in your branch.");
      }
    } catch(err) {
      setError("Network error verifying account.");
    } finally {
      setVerifying(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!accountInfo) return;
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await apiFetch("/staff/transactions/withdraw", {
        method: "POST",
        body: JSON.stringify({
          accountNumber,
          amount: parseFloat(amount)
        })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setSuccess(json.message || "Withdrawal successful.");
        setAmount("");
        verifyAccount(); // Refresh balance
      } else {
        setError(json.message || "Failed to process withdrawal.");
      }
    } catch(err) {
      setError("Network error during withdrawal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-8 px-4 space-y-8 font-sans text-white">
      <div>
        <Link href="/staff/dashboard" className="text-xs font-semibold text-[#888888] hover:text-white flex items-center w-fit mb-6 transition-colors">
          &larr; Back to Dashboard
        </Link>
        <h1 className="text-[32px] font-bold text-white tracking-tight font-display flex items-center gap-3">
          <ArrowUpCircle className="h-8 w-8 text-orange-400" /> Process Withdrawal
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          Debit an account and dispense cash over the counter.
        </p>
      </div>

      <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-[8px] text-xs text-red-400 font-semibold">
            {error}
          </div>
        )}
        
        {success && (
          <div className="p-4 bg-[#1D9E75]/10 border border-[#1D9E75]/20 rounded-[8px] text-xs text-[#1D9E75] font-semibold flex items-center gap-2">
            <CheckCircle className="h-4 w-4" /> {success}
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#888888]">Account Number</label>
            <div className="flex gap-2">
              <input
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                type="text"
                className="flex-1 h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-orange-500 transition-colors"
                placeholder="Enter 10-digit account number"
              />
              <button
                type="button"
                onClick={verifyAccount}
                disabled={verifying || !accountNumber}
                className="h-11 px-4 bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 rounded-[10px] text-xs font-semibold disabled:opacity-50 transition-all"
              >
                {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify"}
              </button>
            </div>
          </div>

          {accountInfo && (
            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-[10px]">
              <div className="text-xs text-[#888888]">Account Found</div>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs text-[#888888]">Type:</span>
                  <span className="text-xs font-semibold text-white capitalize">{accountInfo.type} Account</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-[#888888]">Acc Number:</span>
                  <span className="text-xs font-semibold text-white">{accountInfo.accountNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-[#888888]">Current Balance:</span>
                  <span className="text-xs font-semibold text-[#1D9E75]">₦{accountInfo.balance.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {accountInfo && (
            <form onSubmit={handleWithdraw} className="space-y-4 pt-4 border-t border-white/5">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#888888]">Withdrawal Amount (₦)</label>
                <input
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  type="number"
                  min="1"
                  step="0.01"
                  className="w-full h-11 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-orange-500 transition-colors"
                  placeholder="50000"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !amount}
                className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white font-bold font-sans rounded-[10px] flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpCircle className="h-4 w-4" />}
                <span>{loading ? "Processing..." : "Process Withdrawal"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
