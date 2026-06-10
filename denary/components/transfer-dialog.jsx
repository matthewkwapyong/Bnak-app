"use client";

import { useState, useEffect, useRef } from "react";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { ArrowRightLeft, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export function TransferDialog({ trigger }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Pull from store
  const storeAccounts = useUserStore((state) => state.accounts);
  const setTransactions = useUserStore((state) => state.setTransactions);

  const myAccounts = storeAccounts.filter(
    (acc) => acc.status === "approved" || acc.status === "active",
  );

  // Dialog step: 'form' | 'pin' | 'success'
  const [step, setStep] = useState("form");

  // Form State
  const [fromAccount, setFromAccount] = useState("");
  const [toAccountNumber, setToAccountNumber] = useState("");
  const [amount, setAmount] = useState("");

  // PIN state
  const [pin, setPin] = useState(["", "", "", ""]);
  const pinRefs = useRef([]);

  // Lookup & Processing State
  const [recipient, setRecipient] = useState({ name: "", accountId: "" });
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  // Effect to lookup the recipient when account number is 10 digits
  useEffect(() => {
    if (toAccountNumber.length === 10) {
      lookupAccount(toAccountNumber);
    } else {
      setRecipient({ name: "", accountId: "" });
      setError(null);
    }
  }, [toAccountNumber]);

  const lookupAccount = async (accountNumber) => {
    setIsLookingUp(true);
    setError(null);
    try {
      const response = await apiFetch(`/accounts/lookup/${accountNumber}`);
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

  const handleConfirm = () => {
    if (
      !fromAccount ||
      !recipient.accountId ||
      !amount ||
      parseFloat(amount.replace(/,/g, "")) <= 0
    ) {
      setError("Please fill in all fields correctly.");
      return;
    }
    setError(null);
    setPin(["", "", "", ""]);
    setStep("pin");
  };

  const handleTransfer = async () => {
    const pinValue = pin.join("");
    if (pinValue.length !== 4) {
      setError("Please enter your full 4-digit PIN.");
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
          amount: parseFloat(amount.replace(/,/g, "")),
          pin: pinValue,
        }),
      });

      const json = await response.json();

      if (response.ok && json.success) {
        setStep("success");
        // Refresh history
        try {
          const histRes = await apiFetch(
            `/transaction/${fromAccount.id}/history?limit=100`,
          );
          const histJson = await histRes.json();
          if (histRes.ok && histJson.success) {
            setTransactions(histJson.data.transactions || []);
          }
        } catch {
          // Non-critical
        }
      } else {
        setError(json.message || "Transfer failed.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePinDigit = (index, val) => {
    const next = [...pin];
    next[index] = val.replace(/\D/g, "").slice(-1);
    setPin(next);
    if (val && index < 3) pinRefs.current[index + 1]?.focus();
  };

  const handlePinKeyDown = (index, e) => {
    if (e.key === "Backspace" && !pin[index] && index > 0) {
      pinRefs.current[index - 1]?.focus();
    }
  };

  const resetForm = () => {
    setIsDialogOpen(false);
    setTimeout(() => {
      setStep("form");
      setFromAccount("");
      setToAccountNumber("");
      setAmount("");
      setPin(["", "", "", ""]);
      setRecipient({ name: "", accountId: "" });
      setError(null);
    }, 300);
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value || 0);

  const formatAmountWithCommas = (val) => {
    const clean = val.replace(/[^\d.]/g, "");
    const parts = clean.split(".");
    let integerPart = parts[0];
    const decimalPart = parts[1];

    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    if (parts.length > 1) {
      return `${integerPart}.${decimalPart.slice(0, 2)}`;
    }
    return integerPart;
  };

  return (
    <Dialog
      open={isDialogOpen}
      onOpenChange={(open) => {
        if (!open) resetForm();
        else setIsDialogOpen(true);
      }}
    >
      <DialogTrigger className="w-full" asChild>
        {trigger || (
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-md shadow-sm h-11 px-6 whitespace-nowrap">
            <ArrowRightLeft className="mr-2 h-4 w-4" /> Make a Transfer
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        {/* ── STEP: SUCCESS ── */}
        {step === "success" && (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 bg-[#d3e8d5] rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="h-8 w-8 text-[#17291d]" />
            </div>
            <h3 className="text-[20px] font-semibold font-['Manrope'] text-[#16282d] mb-2">
              Transfer Successful
            </h3>
            <p className="text-[#424849] font-['Work_Sans'] mb-8">
              {formatCurrency(parseFloat(amount.replace(/,/g, "")))} has been
              sent to{" "}
              <span className="font-semibold text-[#1c1c18]">
                {recipient.name}
              </span>
              .
            </p>
            <Button
              onClick={resetForm}
              className="w-full bg-[#16282d] hover:bg-[#2c3e43] text-white font-['Manrope'] font-semibold rounded h-11"
            >
              Done
            </Button>
          </div>
        )}

        {/* ── STEP: PIN ── */}
        {step === "pin" && (
          <>
            <DialogHeader>
              <DialogTitle className="text-[20px] font-semibold font-['Manrope'] text-[#16282d] flex items-center gap-2">
                Confirm with PIN
              </DialogTitle>
            </DialogHeader>

            <div className="py-4 space-y-6">
              {/* Summary */}
              <div className="bg-[#f1eee7] border border-[#c2c7c9] rounded p-4 space-y-2">
                <div className="flex justify-between text-sm font-['Work_Sans']">
                  <span className="text-[#424849]">Sending to</span>
                  <span className="font-semibold text-[#1c1c18]">
                    {recipient.name}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-['Work_Sans']">
                  <span className="text-[#424849]">Amount</span>
                  <span className="font-bold text-[#16282d] font-['Manrope']">
                    {formatCurrency(parseFloat(amount.replace(/,/g, "")))}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-['Work_Sans']">
                  <span className="text-[#424849]">From</span>
                  <span className="text-[#1c1c18] font-mono">
                    •••• {fromAccount?.accountNumber?.slice(-4)}
                  </span>
                </div>
              </div>

              {/* PIN input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.05em] text-[#424849] font-['Work_Sans'] mb-3">
                  Transaction PIN
                </label>
                <div className="flex gap-3">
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
                      className="w-12 h-14 text-center text-xl font-bold font-['Manrope'] bg-[#f6f3ec] border border-[#c2c7c9] rounded text-[#1c1c18] focus:outline-none focus:border-[#16282d] focus:ring-1 focus:ring-[#16282d] transition-colors"
                    />
                  ))}
                </div>
              </div>

              {error && (
                <p className="text-xs text-[#ba1a1a] font-['Work_Sans']">
                  {error}
                </p>
              )}
            </div>

            <DialogFooter className="flex-col gap-2 mt-2">
              <div className="w-full">
                <Button
                  className="w-full h-11 bg-[#16282d] hover:bg-[#2c3e43] text-white font-['Manrope'] font-semibold rounded"
                  onClick={handleTransfer}
                  disabled={isProcessing || pin.join("").length !== 4}
                >
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Confirm Transfer
                </Button>
                <Button
                  variant="ghost"
                  className="w-full h-9 text-[#424849] font-['Work_Sans'] text-sm"
                  onClick={() => {
                    setStep("form");
                    setError(null);
                    setPin(["", "", "", ""]);
                  }}
                  disabled={isProcessing}
                >
                  ← Back
                </Button>
              </div>
            </DialogFooter>
          </>
        )}

        {/* ── STEP: FORM ── */}
        {step === "form" && (
          <>
            <DialogHeader>
              <DialogTitle className="text-title-sm text-primary flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5 text-muted-foreground" />
                Secure Transfer
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* FROM Account Select */}
              <div className="space-y-2">
                <Label>From Account</Label>
                <Select value={fromAccount} onValueChange={setFromAccount}>
                  <SelectTrigger className="w-full h-12">
                    <SelectValue placeholder="Select account to debit">
                      {fromAccount ? (
                        <div className="flex justify-between items-center w-full min-w-[250px]">
                          <span>
                            {fromAccount?.type} (••••{" "}
                            {fromAccount?.accountNumber?.slice(-4)})
                          </span>
                          <span className="text-muted-foreground font-medium">
                            {formatCurrency(fromAccount?.balance)}
                          </span>
                        </div>
                      ) : (
                        <span>Select account to debit</span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {myAccounts.length === 0 && (
                      <div className="p-2 text-sm text-muted-foreground text-center">
                        No active accounts
                      </div>
                    )}
                    {myAccounts.map((acc) => (
                      <SelectItem
                        key={acc.id}
                        value={acc}
                        className="cursor-pointer"
                      >
                        <div className="flex justify-between items-center w-full min-w-[250px]">
                          <span>
                            {acc.type} (•••• {acc.accountNumber.slice(-4)})
                          </span>
                          <span className="text-muted-foreground font-medium">
                            {formatCurrency(acc.balance)}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* TO Account Number */}
              <div className="space-y-2">
                <Label>To Account Number</Label>
                <div className="relative">
                  <Input
                    placeholder="Enter 10-digit account number"
                    className="h-12 pr-10 font-mono"
                    maxLength={10}
                    value={toAccountNumber}
                    onChange={(e) =>
                      setToAccountNumber(e.target.value.replace(/\D/g, ""))
                    }
                  />
                  {isLookingUp && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  )}
                </div>
              </div>

              {/* Recipient Name Preview */}
              <div className="space-y-2">
                <Label>Recipient Name</Label>
                <Input
                  disabled
                  className="h-12 bg-muted/50 border-none font-medium"
                  placeholder="Name will appear after verification"
                  value={recipient.name}
                />
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <Label>Amount</Label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    $
                  </div>
                  <Input
                    type="text"
                    placeholder="0.00"
                    className="h-12 pl-8 font-semibold text-lg"
                    value={amount}
                    onChange={(e) =>
                      setAmount(formatAmountWithCommas(e.target.value))
                    }
                  />
                </div>
              </div>

              {/* Error display */}
              {error && (
                <div className="p-3 bg-error/10 text-error text-sm rounded-lg font-medium">
                  {error}
                </div>
              )}
            </div>

            <DialogFooter className="mt-2">
              <Button
                className="w-full h-11 bg-[#16282d] hover:bg-[#2c3e43] text-white font-['Manrope'] font-semibold rounded"
                onClick={handleConfirm}
                disabled={
                  !fromAccount ||
                  !recipient.accountId ||
                  !amount ||
                  parseFloat(amount) <= 0
                }
              >
                Continue to PIN →
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
