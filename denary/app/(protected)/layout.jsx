"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useUserStore } from "@/store/userStore";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/sidebar";
import { Bell } from "lucide-react";

export default function ProtectedLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoading, setUserData, setAccounts, setTransactions } = useUserStore();
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    if (!user) return;
    if (pathname.startsWith("/superadmin") && user.role !== "superadmin") {
      router.replace("/dashboard");
    } else if (pathname.startsWith("/manager") && user.role !== "manager") {
      router.replace("/dashboard");
    } else if (pathname.startsWith("/staff") && user.role !== "staff") {
      router.replace("/dashboard");
    } else if (pathname.startsWith("/admin") && user.role !== "admin" && user.role !== "superadmin") {
      router.replace("/dashboard");
    }
  }, [pathname, user, router]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [userRes, accountsRes] = await Promise.all([
          apiFetch("/user/me"),
          apiFetch("/accounts/mine"),
        ]);

        if (userRes.ok) {
          const userJson = await userRes.json();
          if (userJson.success) {
            console.log(userJson)
            setUserData(userJson.data);
          } else {
            router.push("/login");
            return;
          }
        } else {
          router.push("/login");
          return;
        }

        if (accountsRes.ok) {
          const accountsJson = await accountsRes.json();
          if (accountsJson.success) {
            const accounts = accountsJson.data;
            setAccounts(accounts);

            // Fetch transaction history
            if (accounts.length > 0) {
              try {
                const histRes = await apiFetch(
                  `/transaction/${accounts[0].id}/history?limit=100`,
                );
                const histJson = await histRes.json();
                if (histRes.ok && histJson.success) {
                  setTransactions(histJson.data.transactions || []);
                }
              } catch {
                // Non-critical
              }
            }
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        router.push("/login");
      }
    }

    fetchData();
  }, [router, setUserData, setAccounts, setTransactions]);

  // Dynamic route titles mapped to Syne Page Headings
  const getPageTitle = () => {
    if (pathname === "/dashboard") return "Dashboard";
    if (pathname.startsWith("/accounts")) return "Accounts";
    if (pathname.startsWith("/transfer")) return "Transfer";
    if (pathname.startsWith("/history")) return "History";
    if (pathname.startsWith("/statements")) return "Statements";
    if (pathname.startsWith("/settings")) return "Settings";
    if (pathname.startsWith("/request")) return "Request Account";

    // Admin routes
    if (pathname === "/admin") return "Overview";
    if (pathname.startsWith("/admin/clients")) return "Clients";
    if (pathname.startsWith("/admin/accounts")) return "Accounts";
    if (pathname.startsWith("/admin/requests")) return "Requests";
    if (pathname.startsWith("/admin/transactions")) return "Transactions";
    if (pathname.startsWith("/admin/analytics")) return "Analytics";

    // Superadmin
    if (pathname.startsWith("/superadmin/branches")) return "Branch Registry";
    if (pathname.startsWith("/superadmin/managers")) return "Managers Registry";
    if (pathname.startsWith("/superadmin/analytics")) return "System Analytics";

    // Manager
    if (pathname.startsWith("/manager/dashboard")) return "Branch Overview";
    if (pathname.startsWith("/manager/staff")) return "Branch Staff";
    if (pathname.startsWith("/manager/clients")) return "Branch Clients";
    if (pathname.startsWith("/manager/requests")) return "Account Requests";
    if (pathname.startsWith("/manager/analytics")) return "Branch Analytics";

    // Staff
    if (pathname.startsWith("/staff/dashboard")) return "Staff Overview";
    if (pathname.startsWith("/staff/clients")) return "Clients";
    if (pathname.startsWith("/staff/deposit")) return "Deposit";
    if (pathname.startsWith("/staff/withdraw")) return "Withdrawal";

    return "Denary";
  };

  // loading state designed in premium black/emerald
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#1D9E75] border-t-transparent" />
          <p className="text-[14px] font-sans text-zinc-500 animate-pulse">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-[#0a0a0a] min-h-screen flex flex-col">
        {/* Authenticated Top Bar Shell */}
        <header className="flex h-[60px] shrink-0 items-center justify-between px-6 border-b-[0.5px] border-white/5 bg-[#0a0a0a]">
          <div className="flex items-center gap-4">
            <SidebarTrigger className="text-[#555555] hover:text-white hover:bg-white/5" />
            <h1 className="text-[18px] font-bold text-white tracking-tight font-display">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <button
              className="relative p-2 text-zinc-400 hover:text-white rounded-full transition-colors duration-200"
              type="button"
            >
              {/* Unread Alert Green Dot */}
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-[#1D9E75] rounded-full ring-2 ring-[#0a0a0a]" />
              <Bell className="h-[18px] w-[18px]" />
            </button>

            {/* User Initials Avatar */}
            <div className="h-8 w-8 rounded-full bg-[#1D9E75] flex items-center justify-center border border-white/5 shadow-sm">
              <span className="text-[13px] font-bold text-[#0a0a0a] uppercase font-display">
                {user?.first_name?.[0] || user?.name?.[0] || "U"}
              </span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-6 md:p-10 bg-[#0a0a0a]">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
