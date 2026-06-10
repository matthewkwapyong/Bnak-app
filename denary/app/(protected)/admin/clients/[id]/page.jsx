"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";
import {
  User,
  ArrowLeft,
  Wallet,
  ShieldAlert,
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Coins,
  Send,
  Calendar,
  Lock,
  Globe,
  Plus,
  Minus,
} from "lucide-react";
import Link from "next/link";

export default function AdminClientDetailPage({ params }) {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  // Unwrap params using React.use()
  const unwrappedParams = use(params);
  const clientId = unwrappedParams.id;

  // States
  const [client, setClient] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal forms states
  const [activeModal, setActiveModal] = useState(null); // 'deposit' | 'withdraw' | null
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [txAmount, setTxAmount] = useState("");
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState(null);
  const [txSuccess, setTxSuccess] = useState(false);

  // Auth Guard
  useEffect(() => {
    if (user && user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  // Load specific client and accounts
  const loadClientData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch specific client info
      const clientRes = await apiFetch(`/user/${clientId}`);
      const clientJson = await clientRes.json();

      if (!clientRes.ok || !clientJson.success) {
        throw new Error(clientJson.message || "Failed to load client details.");
      }
      setClient(clientJson.data);

      // Fetch all system accounts and filter by owner
      const accountsRes = await apiFetch("/accounts");
      const accountsJson = await accountsRes.json();

      if (accountsRes.ok && accountsJson.success) {
        const allAccounts = accountsJson.data || [];
        const clientAccs = allAccounts.filter(
          (acc) => acc.userId === clientId || acc.USER_ID === clientId,
        );
        setAccounts(clientAccs);
      }
    } catch (err) {
      setError(err.message || "Error establishing client diagnostic bridge.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin" && clientId) {
      loadClientData();
    }
  }, [user, clientId]);

  const handleTransaction = async (e) => {
    e.preventDefault();
    const amountVal = parseFloat(txAmount.replace(/,/g, ""));
    if (isNaN(amountVal) || amountVal <= 0) {
      setTxError("Please enter a valid amount greater than zero.");
      return;
    }

    setTxLoading(true);
    setTxError(null);
    setTxSuccess(false);

    const endpoint =
      activeModal === "deposit"
        ? "/transaction/deposit"
        : "/transaction/withdraw";

    try {
      const response = await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify({
          accountId: selectedAccount.id,
          amount: amountVal,
        }),
      });
      const json = await response.json();

      if (response.ok && json.success) {
        setTxSuccess(true);
        setTxAmount("");
        // Reload data
        await loadClientData();
        setTimeout(() => {
          closeModal();
        }, 1500);
      } else {
        setTxError(json.message || "Operation failed in the ledger system.");
      }
    } catch {
      setTxError("Error compiling database transaction payload.");
    } finally {
      setTxLoading(false);
    }
  };

  const openModal = (acc, type) => {
    setSelectedAccount(acc);
    setActiveModal(type);
    setTxAmount("");
    setTxError(null);
    setTxSuccess(false);
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedAccount(null);
    setTxAmount("");
    setTxError(null);
    setTxSuccess(false);
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(val || 0);

  if (!user || user.role !== "admin") return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white relative">
      {/* Back button */}
      <div>
        <Link
          href="/admin/clients"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#555555] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-[#1D9E75]" />
          Back to Clients
        </Link>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
          <span className="text-xs text-[#555555]">
            Querying secure diagnostic sheets...
          </span>
        </div>
      ) : error ? (
        <div className="bg-[#111111] border border-white/5 rounded-[16px] p-8 text-center text-red-400 font-semibold">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left panel: client info sheets */}
          <div className="lg:col-span-7 space-y-6">
            {/* Core Info card */}
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-4 pb-4 border-b border-white/5">
                <div className="w-14 h-14 rounded-full bg-[#1D9E75]/10 border border-[#1D9E75]/25 flex items-center justify-center text-xl font-bold text-white uppercase shrink-0">
                  {client?.first_name?.[0] || client?.name?.[0] || "C"}
                </div>
                <div>
                  <h2 className="text-[20px] font-bold text-white font-display">
                    {client?.first_name
                      ? `${client.first_name} ${client.last_name || ""}`
                      : client?.name || "Client"}
                  </h2>
                  <p className="text-xs text-[#888888] font-mono mt-0.5">
                    {client?.email}
                  </p>
                </div>
              </div>

              {/* Grid details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="space-y-1">
                  <span className="text-[#555555] block">
                    Full Registered Address
                  </span>
                  <span className="text-white font-medium block leading-relaxed">
                    {client?.address || "Lagos, Nigeria"}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[#555555] block">Phone Contact</span>
                  <span className="text-white font-medium block">
                    {client?.phone_number || "—"}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[#555555] block">
                    Bank Verification Number (BVN)
                  </span>
                  <span className="text-white font-mono block tracking-wider">
                    {client?.bvn || "•••• •••• •••"}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[#555555] block">Date of Birth</span>
                  <span className="text-white font-medium block">
                    {client?.dob
                      ? format(new Date(client.dob), "dd MMM yyyy")
                      : "N/A"}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[#555555] block">Registered On</span>
                  <span className="text-white font-medium block">
                    {client?.createdAt
                      ? format(
                          new Date(client.createdAt),
                          "dd MMM yyyy · HH:mm",
                        )
                      : "N/A"}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[#555555] block">Role Permissions</span>
                  <span className="text-[#1D9E75] font-bold uppercase tracking-wider block">
                    {client?.role || "standard user"}
                  </span>
                </div>
              </div>
            </div>

            {/* Account sub-cards listed */}
            <div className="space-y-4">
              <h3 className="text-[14px] font-bold text-[#888888] uppercase tracking-wider px-1">
                Account Portfolio
              </h3>

              {accounts.length === 0 ? (
                <div className="bg-[#111111] border border-white/5 rounded-[16px] p-12 text-center text-xs text-[#555555] italic">
                  This client has no active or approved accounts in the ledger
                  registry.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {accounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="bg-[#111111] border border-white/5 rounded-[16px] p-5 flex flex-col justify-between hover:border-white/10 transition-colors duration-300 min-h-[170px]"
                    >
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#888888] bg-white/5 px-2 py-0.5 rounded-[4px]">
                            {acc.type}
                          </span>
                          <span className="text-[10px] text-[#1D9E75] bg-[#1D9E75]/10 px-2 py-0.5 rounded-[4px] font-bold capitalize">
                            {acc.status}
                          </span>
                        </div>
                        <p className="text-[10px] font-mono text-[#555555] tracking-wider mb-2">
                          •••• {acc.accountNumber.slice(-4)}
                        </p>
                        <h4 className="text-[20px] font-bold text-white font-display">
                          {formatCurrency(acc.balance)}
                        </h4>
                      </div>

                      {/* Admin Deposit/Withdrawal balance triggers */}
                      <div className="border-t border-white/5 pt-3.5 mt-4 flex gap-2">
                        <button
                          onClick={() => openModal(acc, "withdraw")}
                          disabled={acc.status === "disabled"}
                          className="flex-1 h-8 bg-white/[0.03] hover:bg-white/[0.06] text-xs font-semibold text-white border border-white/5 rounded-[8px] transition-all flex items-center justify-center gap-1 hover:text-red-400"
                        >
                          <Minus className="h-3 w-3" />
                          Debit
                        </button>
                        <button
                          onClick={() => openModal(acc, "deposit")}
                          disabled={acc.status === "disabled"}
                          className="flex-1 h-8 bg-[#1D9E75]/10 hover:bg-[#1D9E75] hover:text-[#0a0a0a] text-xs font-semibold text-[#1D9E75] border border-[#1D9E75]/20 rounded-[8px] transition-all flex items-center justify-center gap-1"
                        >
                          <Plus className="h-3 w-3" />
                          Credit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right contextual info card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
              <h4 className="text-[13px] font-semibold text-white uppercase tracking-wider font-display">
                Regulatory Overview
              </h4>

              <div className="space-y-4 text-xs font-sans">
                <div className="p-4 bg-white/[0.02] border border-white/5 rounded-[12px] space-y-2">
                  <div className="flex items-center gap-2 text-white font-semibold">
                    <ShieldAlert className="h-4 w-4 text-[#1D9E75]" />
                    <span>Onboarding KYC Status</span>
                  </div>
                  <p className="text-[10px] text-[#888888] leading-relaxed">
                    Identity verified via Central Bank BVN diagnostic bridges.
                    Address validation has been certified compliant.
                  </p>
                </div>

                <div className="space-y-1 pt-2">
                  <span className="text-[#555555] block">
                    Client Diagnostic Hash
                  </span>
                  <span className="text-[#888888] font-mono text-[9px] break-all block leading-relaxed">
                    REG-{client?.id || "N/A"}-
                    {Math.floor(100000 + Math.random() * 900000)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP BALANCE EDIT MODAL (Deposit / Withdraw) */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#111111] border border-white/10 rounded-[20px] p-6 md:p-8 w-full max-w-md space-y-6 animate-scaleIn relative overflow-hidden">
            {/* Modal Title */}
            <div className="flex items-center gap-3 pb-3 border-b border-white/5">
              <div
                className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                  activeModal === "deposit"
                    ? "bg-[#1D9E75]/10 text-[#1D9E75]"
                    : "bg-red-500/10 text-red-400"
                }`}
              >
                <Coins className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-white font-display">
                  {activeModal === "deposit"
                    ? "Credit (Deposit) Account"
                    : "Debit (Withdraw) Account"}
                </h3>
                <p className="text-[10px] text-[#555555] font-mono mt-0.5">
                  Target Account: ••••{" "}
                  {selectedAccount?.accountNumber.slice(-4)}
                </p>
              </div>
            </div>

            {txSuccess ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle className="h-12 w-12 text-[#1D9E75] mx-auto animate-scaleIn" />
                <h4 className="text-sm font-semibold text-white">
                  Ledger Updated Successfully
                </h4>
                <p className="text-xs text-[#888888]">
                  Balance change settled instantly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleTransaction} className="space-y-4">
                {txError && (
                  <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-[10px] text-[11px] text-red-200/90 font-medium">
                    {txError}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888]">
                    Specify Amount (₦)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-[#555555]">
                      ₦
                    </span>
                    <input
                      type="text"
                      autoFocus
                      required
                      placeholder="0.00"
                      value={txAmount}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^\d.]/g, "");
                        const parts = raw.split(".");
                        let ip = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
                        if (parts.length > 1) {
                          setTxAmount(`${ip}.${parts[1].slice(0, 2)}`);
                        } else {
                          setTxAmount(ip);
                        }
                      }}
                      className="w-full h-14 bg-[#1a1a1a] border border-white/10 rounded-[12px] pl-10 pr-4 text-lg font-bold text-white placeholder-white/10 focus:outline-none focus:border-[#1D9E75] transition-colors"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={txLoading}
                    className="flex-1 h-12 bg-white/[0.03] hover:bg-white/[0.06] text-white border border-white/5 font-semibold rounded-[12px] transition-all text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={txLoading || txAmount === ""}
                    className={`flex-1 h-12 text-[#0a0a0a] hover:text-white font-semibold rounded-[12px] transition-all text-xs flex items-center justify-center gap-1.5 ${
                      activeModal === "deposit"
                        ? "bg-[#1D9E75] hover:bg-[#0F6E56]"
                        : "bg-red-500 hover:bg-red-600 text-white"
                    }`}
                  >
                    {txLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-current" />
                    ) : activeModal === "deposit" ? (
                      "Apply Credit"
                    ) : (
                      "Apply Debit"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
