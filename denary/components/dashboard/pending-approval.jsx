"use client";

import { useUserStore } from "@/store/userStore";
import { Clock, CheckCircle2 } from "lucide-react";

export function PendingApproval() {
  const user = useUserStore((state) => state.user);
  const requests = useUserStore((state) => state.requests);

  // Find the most recent pending request
  const pendingRequest =
    requests.find((r) => r.status === "pending") || requests[0];

  return (
    <div className="max-w-3xl mx-auto py-16 px-4 relative z-10 text-white font-sans">
      {/* Pending Approval Glass Card */}
      <div className="bg-[#111111] border border-white/5 rounded-[20px] p-[40px] flex flex-col items-center text-center relative overflow-hidden">
        {/* Top accent bar in emerald green */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#1D9E75]" />

        {/* Animated Clock Symbol */}
        <div className="h-20 w-20 rounded-full bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center mb-6 relative">
          <Clock className="h-10 w-10 text-[#1D9E75] animate-pulse" />
          <div className="absolute -bottom-1 -right-1 bg-[#0a0a0a] border border-white/5 rounded-full p-1 shadow">
            <CheckCircle2 className="h-5 w-5 text-[#1D9E75]" />
          </div>
        </div>

        {/* Greeting in Syne */}
        <h2 className="text-[28px] md:text-[36px] font-bold text-white tracking-tight font-display mb-4">
          Request received, {user?.first_name || user?.name || "User"}!
        </h2>

        {/* Subtext */}
        <p className="text-[#888888] text-[15px] font-normal leading-[1.6] max-w-lg mb-10">
          Your request for a{" "}
          <span className="text-[#1D9E75] font-semibold capitalize font-sans">
            {pendingRequest?.accountType ||
              pendingRequest?.account_type ||
              "bank"}
          </span>{" "}
          account has been successfully submitted and is currently under review
          by our team.
        </p>

        {/* Next Steps Container in elevated dark bg */}
        <div className="bg-[#1a1a1a] border border-white/5 w-full max-w-md rounded-[16px] p-6 text-left">
          <h3 className="text-[15px] font-semibold mb-4 text-white font-display">
            What happens next?
          </h3>
          <ul className="space-y-5">
            <li className="flex gap-3">
              <div className="h-6 w-6 rounded-[6px] bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-[11px] font-bold text-[#1D9E75]">1</span>
              </div>
              <p className="text-[13px] font-sans text-[#888888] leading-normal">
                Our team will review your profile details and verify your
                identity credentials.
              </p>
            </li>
            <li className="flex gap-3">
              <div className="h-6 w-6 rounded-[6px] bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-[11px] font-bold text-[#1D9E75]">2</span>
              </div>
              <p className="text-[13px] font-sans text-[#888888] leading-normal">
                This process usually takes less than 24 hours. You'll be
                notified immediately upon approval.
              </p>
            </li>
            <li className="flex gap-3">
              <div className="h-6 w-6 rounded-[6px] bg-[#1D9E75]/10 border border-[#1D9E75]/20 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-[11px] font-bold text-[#1D9E75]">3</span>
              </div>
              <p className="text-[13px] font-sans text-[#888888] leading-normal">
                Once approved, your dashboard will automatically unlock and your
                account number will be generated.
              </p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
