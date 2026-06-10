"use client";

import { useState, useEffect, useRef } from "react";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import {
  ArrowRightLeft,
  CheckCircle2,
  Loader2,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Info,
  Check,
  AlertTriangle,
  Wallet,
  ChevronDown,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function TransferPage() {
  const router = useRouter();

  // Store data
  const storeAccounts = useUserStore((state) => state.accounts || []);
  const setTransactions = useUserStore((state) => state.setTransactions);

  // Active accounts only
  const myAccounts = storeAccounts.filter(
    (acc) => acc.status === "approved" || acc.status === "active",
  );

  // Step Wizard: 1 = Account/Recipient, 2 = Amount, 3 = Confirmation/PIN
  const [step, setStep] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);

  // Form Fields
  const [fromAccount, setFromAccount] = useState(myAccounts[0] || null);
  const [toAccountNumber, setToAccountNumber] = useState("");
  const [amount, setAmount] = useState("");

  // Verification states
  const [recipient, setRecipient] = useState({ name: "", accountId: "" });
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // PIN input state
  const [pin, setPin] = useState(["", "", "", ""]);
  const pinRefs = useRef([]);

  // Custom Account Dropdown State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Auto-fill account if not set and accounts loaded
  useEffect(() => {
    if (!fromAccount && myAccounts.length > 0) {
      setFromAccount(myAccounts[0]);
    }
  }, [myAccounts, fromAccount]);

  // Recipient Lookup on 10 digits
  useEffect(() => {
    if (toAccountNumber.length === 10) {
      lookupAccount(toAccountNumber);
    } else {
      setRecipient({ name: "", accountId: "" });
      setError(null);
    }
  }, [toAccountNumber]);

  const lookupAccount = async (num) => {
    setIsLookingUp(true);
    setError(null);
    try {
      const response = await apiFetch(`/accounts/lookup/${num}`);
      const json = await response.json();
      if (response.ok && json.success) {
        setRecipient(json.data);
      } else {
        setError(json.message || "Account not found or inactive.");
      }
    } catch (err) {
      setError("Error verifying account number.");
    } finally {
      setIsLookingUp(false);
    }
  };

  // Currency format in Naira
  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(val || 0);

  // Format entered amount with commas
  const handleAmountChange = (e) => {
    const rawVal = e.target.value.replace(/[^\d.]/g, "");
    const parts = rawVal.split(".");
    let integerPart = parts[0];
    const decimalPart = parts[1];

    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    if (parts.length > 1) {
      setAmount(`${integerPart}.${decimalPart.slice(0, 2)}`);
    } else {
      setAmount(integerPart);
    }
  };

  const cleanAmount = parseFloat(amount.replace(/,/g, "")) || 0;

  // Wizard transitions
  const handleNextStep1 = () => {
    if (!fromAccount) {
      setError("Please select a debit account.");
      return;
    }
    if (!recipient.accountId) {
      setError("Please provide a valid 10-digit Denary account number.");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleNextStep2 = () => {
    if (cleanAmount <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }
    if (cleanAmount > (fromAccount?.balance || 0)) {
      setError("Insufficient funds in the selected account.");
      return;
    }
    setError(null);
    setStep(3);
  };

  const handlePinDigit = (index, val) => {
    const next = [...pin];
    next[index] = val.replace(/\D/g, "").slice(-1);
    setPin(next);
    if (val && index < 3) {
      pinRefs.current[index + 1]?.focus();
    }
  };

  const handlePinKeyDown = (index, e) => {
    if (e.key === "Backspace" && !pin[index] && index > 0) {
      pinRefs.current[index - 1]?.focus();
    }
  };

  const handleTransferSubmit = async () => {
    const pinValue = pin.join("");
    if (pinValue.length !== 4) {
      setError("Please enter your full 4-digit transaction PIN.");
      return;
    }
    setIsProcessing(true);
    setError(null);

    try {
      const response = await apiFetch("/transaction/transfer", {
        method: "POST",
        body: JSON.stringify({
          fromAccountNumber: fromAccount?.accountNumber,
          toAccountNumber,
          amount: cleanAmount,
          pin: pinValue,
        }),
      });

      const json = await response.json();

      if (response.ok && json.success) {
        setIsSuccess(true);
        // Refresh transaction store history
        try {
          const histRes = await apiFetch(
            `/transaction/${fromAccount.id}/history?limit=100`,
          );
          const histJson = await histRes.json();
          if (histRes.ok && histJson.success) {
            setTransactions(histJson.data.transactions || []);
          }
        } catch {
          // ignore
        }
      } else {
        setError(
          json.message ||
            "Transfer failed. Check your credentials and try again.",
        );
      }
    } catch (err) {
      setError("An unexpected error occurred during the transfer.");
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setIsSuccess(false);
    setToAccountNumber("");
    setAmount("");
    setPin(["", "", "", ""]);
    setRecipient({ name: "", accountId: "" });
    setError(null);
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 relative min-h-[calc(100vh-140px)]">
      {/* SUCCESS OVERLAY */}
      {isSuccess && (
        <div className="absolute inset-0 bg-[#0a0a0a]/95 z-50 rounded-[20px] flex flex-col items-center justify-center text-center p-6 animate-fadeIn">
          <div className="relative mb-6">
            {/* Outer pulse */}
            <div className="absolute inset-0 rounded-full bg-[#1D9E75]/15 animate-ping duration-1000" />
            <div className="relative h-20 w-20 bg-[#1D9E75]/10 border border-[#1D9E75]/30 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-[#1D9E75] animate-scaleIn" />
            </div>
          </div>
          <h2 className="text-[32px] font-bold text-white tracking-tight font-display mb-2">
            Transfer Successful
          </h2>
          <p className="text-[15px] text-[#888888] font-sans max-w-md mb-8 leading-relaxed">
            You have successfully sent{" "}
            <span className="text-white font-semibold">
              {formatCurrency(cleanAmount)}
            </span>{" "}
            to{" "}
            <span className="text-white font-semibold">{recipient.name}</span>.
            The transaction has been settled instantly.
          </p>

          <div className="bg-[#111111] border border-white/5 rounded-[12px] p-4 w-full max-w-sm mb-8 text-left space-y-2.5 font-sans">
            <div className="flex justify-between text-xs">
              <span className="text-[#555555]">Reference</span>
              <span className="text-[#888888] font-mono">
                TRF-{Math.floor(100000 + Math.random() * 900000)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#555555]">Debit Account</span>
              <span className="text-[#888888]">
                •••• {fromAccount?.accountNumber?.slice(-4)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#555555]">Recipient Account</span>
              <span className="text-[#888888]">{toAccountNumber}</span>
            </div>
          </div>

          <button
            onClick={() => {
              resetForm();
              router.push("/dashboard");
            }}
            className="w-full max-w-xs h-12 bg-[#1D9E75] hover:bg-[#0F6E56] text-[#0a0a0a] hover:text-white font-semibold rounded-[12px] transition-all flex items-center justify-center font-sans"
          >
            Go to Dashboard
          </button>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left wizard panel */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 relative overflow-hidden">
            {/* Step header */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-xs font-bold text-white font-display">
                  {step}
                </div>
                <div>
                  <h2 className="text-[17px] font-semibold text-white font-display">
                    {step === 1 && "Select Account & Recipient"}
                    {step === 2 && "Enter Amount"}
                    {step === 3 && "Secure Authorization"}
                  </h2>
                  <p className="text-[11px] text-[#555555] font-sans">
                    Step {step} of 3
                  </p>
                </div>
              </div>
              <span className="text-[11px] text-[#888888] font-sans bg-white/[0.04] px-2.5 py-1 rounded-full border border-white/5">
                Instant Transfer
              </span>
            </div>

            {/* ERROR DISPLAY */}
            {error && (
              <div className="mb-6 p-4 bg-red-950/20 border border-red-500/20 rounded-[12px] flex items-start gap-3 animate-shake">
                <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                <div className="text-xs text-red-200/90 leading-relaxed font-sans font-medium">
                  {error}
                </div>
              </div>
            )}

            {/* STEP 1: SELECT ACCOUNT & RECIPIENT */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888] font-sans">
                    Debit Account
                  </label>
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className={`w-full h-14 bg-[#1a1a1a] border rounded-[12px] px-4 text-[13px] text-white font-sans focus:outline-none transition-all flex items-center justify-between cursor-pointer text-left ${
                        isDropdownOpen
                          ? "border-[#1D9E75] shadow-[0_0_12px_rgba(29,158,117,0.15)] bg-[#1e1e1e]"
                          : "border-white/5 hover:border-white/10 hover:bg-[#1e1e1e]/60"
                      }`}
                    >
                      {fromAccount ? (
                        <div className="flex items-center gap-3">
                          <Wallet className="h-4 w-4 text-[#1D9E75] shrink-0" />
                          <div className="flex items-baseline gap-1 md:gap-2 flex-wrap">
                            <span className="font-semibold text-white/95">
                              {fromAccount.type === "savings"
                                ? "Savings Account"
                                : "Current Account"}
                            </span>
                            <span className="text-[#555555] hidden sm:inline">•</span>
                            <span className="text-[#888888] font-mono text-xs">
                              •••• {fromAccount.accountNumber.slice(-4)}
                            </span>
                            <span className="text-[#1D9E75] font-semibold text-xs ml-1 bg-[#1D9E75]/10 px-2 py-0.5 rounded-[4px]">
                              {formatCurrency(fromAccount.balance)}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[#555555]">Select debit account</span>
                      )}
                      <ChevronDown
                        className={`h-4 w-4 text-[#555555] transition-transform duration-300 ${
                          isDropdownOpen ? "rotate-180 text-[#1D9E75]" : ""
                        }`}
                      />
                    </button>

                    {isDropdownOpen && (
                      <div className="absolute left-0 right-0 mt-2 bg-[#161616] border border-white/10 rounded-[12px] overflow-hidden z-50 shadow-[0_10px_30px_rgba(0,0,0,0.5)] animate-fadeIn">
                        <div className="py-1 max-h-[240px] overflow-y-auto custom-scrollbar">
                          {myAccounts.length === 0 ? (
                            <div className="px-4 py-3 text-xs text-[#555555] italic">
                              No active accounts found
                            </div>
                          ) : (
                            myAccounts.map((acc) => {
                              const isSelected = acc.id === fromAccount?.id;
                              return (
                                <button
                                  key={acc.id}
                                  type="button"
                                  onClick={() => {
                                    setFromAccount(acc);
                                    setIsDropdownOpen(false);
                                  }}
                                  className={`w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/[0.04] transition-colors text-[13px] ${
                                    isSelected ? "bg-white/[0.02]" : ""
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <Wallet
                                      className={`h-4 w-4 shrink-0 transition-colors ${
                                        isSelected ? "text-[#1D9E75]" : "text-[#555555]"
                                      }`}
                                    />
                                    <div>
                                      <p
                                        className={`font-semibold transition-colors ${
                                          isSelected ? "text-[#1D9E75]" : "text-white/80"
                                        }`}
                                      >
                                        {acc.type === "savings"
                                          ? "Savings Account"
                                          : "Current Account"}
                                      </p>
                                      <p className="text-[11px] text-[#888888] font-mono mt-0.5">
                                        •••• {acc.accountNumber.slice(-4)}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-right flex flex-col items-end gap-1">
                                    <span
                                      className={`font-bold transition-colors ${
                                        isSelected ? "text-[#1D9E75]" : "text-white/90"
                                      }`}
                                    >
                                      {formatCurrency(acc.balance)}
                                    </span>
                                    {isSelected && (
                                      <span className="text-[9px] bg-[#1D9E75]/10 text-[#1D9E75] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-[4px]">
                                        Selected
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888] font-sans">
                    Recipient Account Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter 10-digit account number"
                      maxLength={10}
                      value={toAccountNumber}
                      onChange={(e) =>
                        setToAccountNumber(e.target.value.replace(/\D/g, ""))
                      }
                      className="w-full h-14 bg-[#1a1a1a] border border-white/5 rounded-[12px] px-4 text-[15px] font-mono text-white placeholder-[#555555] focus:outline-none focus:border-[#1D9E75] transition-colors"
                    />
                    {isLookingUp && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <Loader2 className="h-4 w-4 animate-spin text-[#1D9E75]" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Recipient verification banner */}
                {recipient.name && (
                  <div className="p-4 bg-[#1D9E75]/5 border border-[#1D9E75]/10 rounded-[12px] flex items-center justify-between animate-fadeIn">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#1D9E75]/10 flex items-center justify-center">
                        <Check className="h-4 w-4 text-[#1D9E75]" />
                      </div>
                      <div>
                        <p className="text-[11px] text-[#555555] font-sans">
                          Verified Recipient
                        </p>
                        <p className="text-[13px] font-medium text-white font-sans">
                          {recipient.name}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#1D9E75] uppercase tracking-wider font-sans bg-[#1D9E75]/10 px-2.5 py-1 rounded-[6px]">
                      Active
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleNextStep1}
                  disabled={!fromAccount || !recipient.accountId}
                  className="w-full h-14 bg-white hover:bg-white/90 disabled:bg-white/5 disabled:text-[#555555] text-[#0a0a0a] font-semibold rounded-[12px] transition-all mt-4 flex items-center justify-center gap-2 font-sans text-[13px]"
                >
                  Continue to Amount
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* STEP 2: ENTER AMOUNT */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex flex-col items-center justify-center py-8 relative">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888] font-sans mb-3">
                    Specify Transfer Amount
                  </span>

                  {/* High impact currency input */}
                  <div className="flex items-center justify-center relative w-full">
                    <span className="text-[48px] font-bold text-[#1D9E75] font-display leading-none mr-1 select-none">
                      ₦
                    </span>
                    <input
                      type="text"
                      autoFocus
                      placeholder="0.00"
                      value={amount}
                      onChange={handleAmountChange}
                      className="bg-transparent text-[48px] font-bold text-white font-display text-center focus:outline-none placeholder-white/10 w-full max-w-[280px]"
                    />
                  </div>

                  <p className="text-[13px] text-[#888888] font-sans mt-4">
                    Available Balance:{" "}
                    <span className="text-white font-semibold">
                      {formatCurrency(fromAccount?.balance)}
                    </span>
                  </p>
                </div>

                {/* Quick Amount Pills */}
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {[5000, 10000, 20000, 50000].map((amtVal) => (
                    <button
                      key={amtVal}
                      type="button"
                      onClick={() => {
                        const newAmt = (cleanAmount + amtVal)
                          .toString()
                          .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
                        setAmount(newAmt);
                      }}
                      className="h-11 rounded-[10px] bg-white/[0.03] border border-white/5 hover:border-white/10 text-xs font-semibold text-white font-sans transition-all flex items-center justify-center"
                    >
                      +₦{amtVal.toLocaleString()}
                    </button>
                  ))}
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(1);
                    }}
                    className="flex-1 h-14 bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/5 font-semibold rounded-[12px] transition-all font-sans text-[13px]"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep2}
                    disabled={
                      cleanAmount <= 0 ||
                      cleanAmount > (fromAccount?.balance || 0)
                    }
                    className="flex-1 h-14 bg-[#1D9E75] hover:bg-[#0F6E56] disabled:bg-white/5 disabled:text-[#555555] text-[#0a0a0a] hover:text-white font-semibold rounded-[12px] transition-all font-sans text-[13px] flex items-center justify-center gap-2"
                  >
                    Review Transfer
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: TRANSACTION PIN */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="py-4 space-y-6">
                  <div className="text-center">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888] font-sans">
                      Transaction Authentication
                    </span>
                    <h3 className="text-[20px] font-bold text-white tracking-tight font-display mt-1">
                      Enter Security PIN
                    </h3>
                    <p className="text-[13px] text-[#555555] font-sans mt-2 max-w-sm mx-auto leading-relaxed">
                      Provide your 4-digit Denary transaction PIN to
                      authenticate the debit on this account.
                    </p>
                  </div>

                  {/* PIN Input Grid */}
                  <div className="flex justify-center gap-4 py-4">
                    {pin.map((d, i) => (
                      <input
                        key={i}
                        type="password"
                        inputMode="numeric"
                        maxLength={1}
                        value={d}
                        ref={(el) => (pinRefs.current[i] = el)}
                        onChange={(e) => handlePinDigit(i, e.target.value)}
                        onKeyDown={(e) => handlePinKeyDown(i, e)}
                        className="w-14 h-14 text-center text-xl font-bold font-display bg-[#1a1a1a] border border-white/10 rounded-[12px] text-white focus:outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75] transition-all"
                      />
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleTransferSubmit}
                    disabled={isProcessing || pin.join("").length !== 4}
                    className="w-full h-14 bg-[#1D9E75] hover:bg-[#0F6E56] text-[#0a0a0a] hover:text-white font-semibold rounded-[12px] transition-all font-sans text-[13px] flex items-center justify-center"
                  >
                    {isProcessing ? (
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    ) : (
                      "Confirm & Authorize Transfer"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(2);
                      setPin(["", "", "", ""]);
                    }}
                    disabled={isProcessing}
                    className="w-full h-10 text-[#555555] hover:text-white transition-colors text-xs font-semibold font-sans"
                  >
                    ← Go Back & Edit Amount
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Alert Security Note */}
          <div className="bg-[#111111]/30 border border-white/5 rounded-[12px] p-4 flex items-start gap-3">
            <Info className="h-5 w-5 text-[#1D9E75] shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#888888] leading-relaxed font-sans">
              Denary enforces military-grade multi-factor security. We will
              never ask for your account password or PIN over email, phone, or
              message. Make sure the recipient&apos;s verified name matches your
              expectation before finalizing.
            </p>
          </div>
        </div>

        {/* Right summary panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 flex flex-col justify-between min-h-[380px] relative overflow-hidden">
            {/* Ambient Background decoration */}
            <div className="absolute right-0 top-0 h-40 w-40 bg-[#1D9E75]/5 rounded-full blur-[60px] pointer-events-none" />

            <div>
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="h-4 w-4 text-[#1D9E75]" />
                <h3 className="text-[13px] font-semibold text-white uppercase tracking-wider font-sans">
                  Transfer Summary
                </h3>
              </div>

              {/* Progress Tracker */}
              <div className="flex items-center gap-2 mb-8">
                <div
                  className={`h-1.5 flex-1 rounded-full transition-colors ${step >= 1 ? "bg-[#1D9E75]" : "bg-white/10"}`}
                />
                <div
                  className={`h-1.5 flex-1 rounded-full transition-colors ${step >= 2 ? "bg-[#1D9E75]" : "bg-white/10"}`}
                />
                <div
                  className={`h-1.5 flex-1 rounded-full transition-colors ${step >= 3 ? "bg-[#1D9E75]" : "bg-white/10"}`}
                />
              </div>

              <div className="space-y-5 font-sans">
                {/* Sender Account */}
                <div>
                  <span className="text-[11px] text-[#555555] block mb-1">
                    Sender Account
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-white shrink-0">
                      <Wallet className="h-4 w-4 text-[#1D9E75]" />
                    </div>
                    <div>
                      <p className="text-[13px] font-medium text-white">
                        {fromAccount
                          ? fromAccount.type === "savings"
                            ? "Savings Account"
                            : "Current Account"
                          : "—"}
                      </p>
                      <p className="text-[11px] text-[#888888] font-mono">
                        {fromAccount
                          ? `•••• ${fromAccount.accountNumber.slice(-4)}`
                          : "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recipient Account */}
                <div>
                  <span className="text-[11px] text-[#555555] block mb-1">
                    Recipient Info
                  </span>
                  {recipient.accountId ? (
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#1D9E75]/10 text-[#1D9E75] flex items-center justify-center font-bold text-xs uppercase shrink-0">
                        {recipient.name[0]}
                      </div>
                      <div>
                        <p className="text-[13px] font-medium text-white">
                          {recipient.name}
                        </p>
                        <p className="text-[11px] text-[#888888] font-mono">
                          {toAccountNumber}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[13px] text-[#555555] italic">
                      Enter account details on left
                    </p>
                  )}
                </div>

                {/* Amount Row */}
                <div className="pt-4 border-t border-white/5 flex items-baseline justify-between">
                  <span className="text-[13px] text-[#888888]">
                    Transfer Amount
                  </span>
                  <span className="text-[20px] font-bold text-white font-display">
                    {formatCurrency(cleanAmount)}
                  </span>
                </div>

                {/* Fee Row */}
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#888888]">Transaction Fee</span>
                  <span className="text-[#1D9E75] font-semibold bg-[#1D9E75]/10 px-2 py-0.5 rounded-[4px]">
                    Free
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Total Settlement */}
            <div className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center">
              <div>
                <span className="text-[11px] text-[#555555] block">
                  Total Settlement
                </span>
                <span className="text-[24px] font-bold text-[#1D9E75] font-display">
                  {formatCurrency(cleanAmount)}
                </span>
              </div>
              <span className="text-[11px] text-[#888888] font-sans">
                Settles in ~3s
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
