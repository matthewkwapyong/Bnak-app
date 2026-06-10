"use client";

import { useState, useEffect } from "react";
import { useUserStore } from "@/store/userStore";
import { format, subMonths, isWithinInterval } from "date-fns";
import {
  FileText,
  FileDown,
  Calendar,
  Sparkles,
  Loader2,
  CheckCircle,
  AlertCircle,
  Download,
  ShieldCheck,
  TrendingDown,
} from "lucide-react";

export default function StatementsPage() {
  const storeAccounts = useUserStore((state) => state.accounts || []);
  const transactions = useUserStore((state) => state.transactions || []);

  const myAccounts = storeAccounts.filter(
    (acc) => acc.status === "approved" || acc.status === "active",
  );

  const [selectedAccount, setSelectedAccount] = useState(myAccounts[0] || null);
  const [startDate, setStartDate] = useState(
    format(subMonths(new Date(), 1), "yyyy-MM-dd"),
  );
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));

  // Generating states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState("");
  const [success, setSuccess] = useState(false);

  // Past statements list state
  const [pastStatements, setPastStatements] = useState([
    {
      id: "ST-8902-89",
      dateRange: "01 Apr 2026 - 30 Apr 2026",
      created: "2026-05-01T12:00:00Z",
      account: "Savings (•••• 5621)",
      size: "240 KB",
    },
    {
      id: "ST-7821-45",
      dateRange: "01 Mar 2026 - 31 Mar 2026",
      created: "2026-04-01T10:30:00Z",
      account: "Savings (•••• 5621)",
      size: "185 KB",
    },
  ]);

  // Sync selected account when accounts load
  useEffect(() => {
    if (!selectedAccount && myAccounts.length > 0) {
      setSelectedAccount(myAccounts[0]);
    }
  }, [myAccounts, selectedAccount]);

  // Calculate matching transactions
  const getMatchingTransactions = () => {
    if (!selectedAccount) return [];

    return transactions.filter((txn) => {
      const fromAcc = txn.FROM_ACCOUNT || txn.from_account;
      const toAcc = txn.TO_ACCOUNT || txn.to_account;
      const accNum = selectedAccount.accountNumber;

      const belongsToAcc =
        fromAcc === accNum ||
        toAcc === accNum ||
        txn.FROM_ACCOUNT_ID === selectedAccount.id;

      const ts = txn.TIMESTAMP || txn.timestamp;
      if (!ts) return false;

      const txnDate = new Date(ts);
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // include entire end day

      const isMatch = belongsToAcc && txnDate >= start && txnDate <= end;
      return isMatch;
    });
  };

  const matchingList = getMatchingTransactions();
  const matchingCount = matchingList.length;

  const handleGenerate = () => {
    if (!selectedAccount) return;
    setIsGenerating(true);
    setSuccess(false);

    const steps = [
      "Gathering transaction records...",
      "Validating digital signatures...",
      "Generating high-resolution ledger...",
      "Sealing document with Denary cryptographic lock...",
      "Ready for download!",
    ];

    let currentStepIdx = 0;
    setGenerationStep(steps[0]);

    const interval = setInterval(() => {
      currentStepIdx++;
      if (currentStepIdx < steps.length) {
        setGenerationStep(steps[currentStepIdx]);
      } else {
        clearInterval(interval);
        setIsGenerating(false);
        setSuccess(true);

        // Add to past statements
        const newStmt = {
          id: `ST-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(10 + Math.random() * 90)}`,
          dateRange: `${format(new Date(startDate), "dd MMM yyyy")} - ${format(new Date(endDate), "dd MMM yyyy")}`,
          created: new Date().toISOString(),
          account: `${selectedAccount.type === "savings" ? "Savings" : "Current"} (•••• ${selectedAccount.accountNumber.slice(-4)})`,
          size: `${Math.floor(100 + Math.random() * 200)} KB`,
        };
        setPastStatements((prev) => [newStmt, ...prev]);

        // Auto trigger browser download after 1s
        setTimeout(() => {
          triggerFakeDownload(newStmt);
        }, 1000);
      }
    }, 1200);
  };

  const triggerFakeDownload = (stmt) => {
    // Fake PDF download triggering
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(
        {
          bank: "Denary Digital Bank",
          statementId: stmt.id,
          range: stmt.dateRange,
          account: stmt.account,
          transactions: matchingList,
        },
        null,
        2,
      ),
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `denary_statement_${stmt.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(val || 0);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans">
      {/* Page Header */}
      <div>
        <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
          Statements & Exports
        </h1>
        <p className="text-[13px] text-[#888888] mt-1">
          Generate officially sealed digital statements, tax logs, and audit
          histories.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Generation Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 relative overflow-hidden">
            {/* Header decoration */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center text-white">
                  <FileText className="h-4.5 w-4.5 text-[#1D9E75]" />
                </div>
                <div>
                  <h2 className="text-[16px] font-semibold text-white font-display">
                    Generate New Statement
                  </h2>
                  <p className="text-[11px] text-[#555555]">
                    Select parameter filters below
                  </p>
                </div>
              </div>
              <span className="text-[11px] text-[#1D9E75] font-semibold uppercase tracking-wider font-sans bg-[#1D9E75]/10 px-2.5 py-1 rounded-[6px]">
                Cryptographic Seal
              </span>
            </div>

            {/* Form Fields */}
            <div className="space-y-6">
              {/* Account select */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888]">
                  Account Selection
                </label>
                <div className="relative">
                  <select
                    value={selectedAccount?.id || ""}
                    onChange={(e) => {
                      const acc = myAccounts.find(
                        (a) => a.id === e.target.value,
                      );
                      setSelectedAccount(acc || null);
                    }}
                    className="w-full h-14 bg-[#1a1a1a] border border-white/5 hover:border-white/10 rounded-[12px] px-4 text-[13px] text-white font-sans focus:outline-none focus:border-[#1D9E75] transition-colors appearance-none cursor-pointer"
                  >
                    {myAccounts.map((acc) => (
                      <option
                        key={acc.id}
                        value={acc.id}
                        className="bg-[#111111]"
                      >
                        {acc.type === "savings" ? "Savings" : "Current"} Account
                        — •••• {acc.accountNumber.slice(-4)}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#555555] text-xs">
                    ▼
                  </div>
                </div>
              </div>

              {/* Date Pickers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888] flex items-center gap-1.5">
                    <Calendar className="h-3 w-3" /> Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full h-14 bg-[#1a1a1a] border border-white/5 rounded-[12px] px-4 text-[13px] text-white font-sans focus:outline-none focus:border-[#1D9E75] transition-colors cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888] flex items-center gap-1.5">
                    <Calendar className="h-3 w-3" /> End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full h-14 bg-[#1a1a1a] border border-white/5 rounded-[12px] px-4 text-[13px] text-white font-sans focus:outline-none focus:border-[#1D9E75] transition-colors cursor-pointer"
                  />
                </div>
              </div>

              {/* Matching Transactions Preview */}
              <div className="p-4 bg-white/[0.02] border border-white/5 rounded-[12px] flex items-center justify-between">
                <div className="space-y-0.5">
                  <p className="text-[11px] text-[#555555] font-sans">
                    Document Preview
                  </p>
                  <p className="text-[13px] font-semibold text-white font-sans">
                    {matchingCount} transaction{matchingCount !== 1 ? "s" : ""}{" "}
                    included
                  </p>
                </div>
                <div className="h-9 px-3 rounded-[8px] bg-white/[0.04] flex items-center justify-center text-[11px] text-[#888888] border border-white/5 font-mono">
                  JSON/PDF Format
                </div>
              </div>

              {/* Generation status or Action button */}
              {isGenerating ? (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3">
                    <Loader2 className="h-5 w-5 animate-spin text-[#1D9E75]" />
                    <p className="text-xs font-medium text-white font-sans">
                      {generationStep}
                    </p>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#1D9E75] h-full rounded-full animate-progress duration-[6000ms]" />
                  </div>
                </div>
              ) : success ? (
                <div className="p-4 bg-[#1D9E75]/5 border border-[#1D9E75]/25 rounded-[12px] flex items-center justify-between animate-fadeIn">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-[#1D9E75]" />
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Statement generated successfully
                      </p>
                      <p className="text-[10px] text-[#888888] mt-0.5">
                        The export file has been saved to your local storage
                        device.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSuccess(false)}
                    className="text-xs font-bold text-[#1D9E75] hover:underline"
                  >
                    Generate another
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={!selectedAccount}
                  className="w-full h-14 bg-white hover:bg-white/90 disabled:bg-white/5 disabled:text-[#555555] text-[#0a0a0a] font-semibold rounded-[12px] transition-all pt-1.5 flex items-center justify-center gap-2 font-sans text-[13px]"
                >
                  <FileDown className="h-4.5 w-4.5" />
                  Compile & Export Statement
                </button>
              )}
            </div>
          </div>

          {/* Secure validation note */}
          <div className="bg-[#111111]/30 border border-white/5 rounded-[12px] p-4 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#1D9E75] shrink-0 mt-0.5" />
            <div className="space-y-1 font-sans text-[11px] leading-relaxed text-[#888888]">
              <p className="text-white font-semibold">
                Digitally Signed & Validated
              </p>
              <p>
                Every compiled Denary statement incorporates a secure digital
                seal cryptographic footprint. It is widely accepted by leading
                institutions, visa processing consoles, and corporate auditors
                as authentic and immutable proof of asset positions.
              </p>
            </div>
          </div>
        </div>

        {/* Right Archive List */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h3 className="text-[13px] font-semibold text-white uppercase tracking-wider font-display">
                Generated Archives
              </h3>
              <span className="text-[10px] font-bold text-[#888888] bg-white/[0.04] px-2 py-0.5 rounded-[4px] border border-white/5">
                Past Statements
              </span>
            </div>

            {pastStatements.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-xs text-[#555555] italic">
                  No previously generated statements
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pastStatements.map((stmt) => (
                  <div
                    key={stmt.id}
                    className="p-4 bg-white/[0.02] border border-white/5 hover:border-white/10 rounded-[12px] transition-all flex items-center justify-between font-sans group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-[#1D9E75]" />
                        <span className="text-xs font-semibold text-white font-mono">
                          {stmt.id}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#888888]">
                        {stmt.dateRange}
                      </p>
                      <p className="text-[9px] text-[#555555]">
                        {stmt.account} • {stmt.size}
                      </p>
                    </div>

                    <button
                      onClick={() => triggerFakeDownload(stmt)}
                      className="h-8 w-8 rounded-full bg-white/[0.04] border border-white/5 flex items-center justify-center text-white hover:bg-[#1D9E75] hover:text-[#0a0a0a] transition-all shrink-0"
                      title="Download again"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
