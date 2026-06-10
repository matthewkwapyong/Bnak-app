"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import { ArrowUpFromLine, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

export default function AdminWithdrawPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const [isLookingUp, setIsLookingUp] = useState(false);
  const [recipient, setRecipient] = useState(null);
  const [lookupError, setLookupError] = useState(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  if (!user || user.role !== "admin") {
    router.replace("/dashboard");
    return null;
  }

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value || 0);

  const handleAccountLookup = async (val) => {
    setAccountNumber(val);
    setRecipient(null);
    setLookupError(null);

    if (val.length === 10) {
      setIsLookingUp(true);
      try {
        const res = await apiFetch(`/accounts/lookup/${val}`);
        const json = await res.json();
        if (res.ok && json.success) {
          setRecipient(json.data);
        } else {
          setLookupError(json.message || "Account not found.");
        }
      } catch {
        setLookupError("Error verifying account.");
      } finally {
        setIsLookingUp(false);
      }
    }
  };

  const handleWithdraw = async () => {
    if (!recipient?.accountId || !amount || parseFloat(amount) <= 0) {
      setError("Please verify the account number and enter a valid amount.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const res = await apiFetch("/transaction/withdraw", {
        method: "POST",
        body: JSON.stringify({
          accountId: recipient.accountId,
          amount: parseFloat(amount),
          note,
        }),
      });
      const json = await res.json();

      if (res.ok && json.success) {
        setSuccess(true);
      } else {
        setError(json.message || "Withdrawal failed.");
      }
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setAccountNumber("");
    setAmount("");
    setNote("");
    setRecipient(null);
    setLookupError(null);
    setError(null);
    setSuccess(false);
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-display-lg text-primary tracking-tight mb-2">
            Cash Withdrawal
          </h1>
          <p className="text-body-md text-muted-foreground">
            Debit funds from a customer account on their behalf.
          </p>
        </div>
        <div className="h-12 w-12 rounded-full bg-error/10 flex items-center justify-center">
          <ArrowUpFromLine className="h-6 w-6 text-error" />
        </div>
      </div>

      {success ? (
        <Card className="p-10 flex flex-col items-center justify-center text-center bg-card border-border/50 shadow-sm">
          <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </div>
          <h3 className="text-title-md font-semibold text-primary mb-2">
            Withdrawal Successful
          </h3>
          <p className="text-muted-foreground mb-8">
            {formatCurrency(parseFloat(amount))} has been debited from{" "}
            <span className="font-semibold text-foreground">
              {recipient?.name}
            </span>
            &apos;s account.
          </p>
          <Button onClick={handleReset} className="w-full max-w-xs">
            Make Another Withdrawal
          </Button>
        </Card>
      ) : (
        <Card className="p-8 bg-card border-border/50 shadow-sm space-y-6">
          {/* Account Number */}
          <div className="space-y-2">
            <Label>Customer Account Number</Label>
            <div className="relative">
              <Input
                className="h-12 font-mono pr-10"
                placeholder="Enter 10-digit account number"
                maxLength={10}
                value={accountNumber}
                onChange={(e) =>
                  handleAccountLookup(e.target.value.replace(/\D/g, ""))
                }
              />
              {isLookingUp && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
            {lookupError && (
              <p className="text-sm text-error font-medium">{lookupError}</p>
            )}
          </div>

          {/* Account Owner */}
          <div className="space-y-2">
            <Label>Account Owner</Label>
            <Input
              disabled
              className="h-12 bg-muted/50 border-none font-medium"
              placeholder="Owner name will appear after verification"
              value={recipient?.name || ""}
            />
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label>Withdrawal Amount</Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                $
              </div>
              <Input
                type="number"
                placeholder="0.00"
                className="h-12 pl-8 font-semibold text-lg"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0.01"
                step="0.01"
              />
            </div>
          </div>

          {/* Note (optional) */}
          <div className="space-y-2">
            <Label>
              Note{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Input
              className="h-12"
              placeholder="Reason for withdrawal..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error && (
            <div className="p-3 bg-error/10 text-error text-sm rounded-lg font-medium">
              {error}
            </div>
          )}

          <Button
            className="w-full h-12 bg-error hover:bg-error/90 text-white font-semibold"
            onClick={handleWithdraw}
            disabled={
              isProcessing ||
              !recipient?.accountId ||
              !amount ||
              parseFloat(amount) <= 0
            }
          >
            {isProcessing ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <ArrowUpFromLine className="h-5 w-5 mr-2" />
            )}
            Confirm Withdrawal
          </Button>
        </Card>
      )}
    </div>
  );
}
