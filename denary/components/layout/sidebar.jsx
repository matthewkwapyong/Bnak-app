"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  ArrowRightLeft,
  History,
  FileText,
  Settings,
  Users,
  BarChart3,
  LogOut,
  Building,
  ArrowUpCircle,
  ArrowDownCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { useUserStore } from "@/store/userStore";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

const mainNavItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Accounts", href: "/accounts", icon: Wallet },
  { name: "Transfer", href: "/transfer", icon: ArrowRightLeft },
  { name: "History", href: "/history", icon: History },
  // { name: "Statements", href: "/statements", icon: FileText },
  { name: "Settings", href: "/settings", icon: Settings },
];

const adminNavItems = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard },
  { name: "Clients", href: "/admin/clients", icon: Users },
  { name: "Accounts", href: "/admin/accounts", icon: Wallet },
  { name: "Requests", href: "/admin/requests", icon: FileText },
  { name: "Transactions", href: "/admin/transactions", icon: ArrowRightLeft },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
];

const superadminNavItems = [
  { name: "Overview", href: "/superadmin/analytics", icon: LayoutDashboard },
  { name: "Branches", href: "/superadmin/branches", icon: Building },
  { name: "Managers", href: "/superadmin/managers", icon: Users },
  { name: "Analytics", href: "/superadmin/analytics", icon: BarChart3 },
];

const managerNavItems = [
  { name: "Dashboard", href: "/manager/dashboard", icon: LayoutDashboard },
  { name: "Staff", href: "/manager/staff", icon: Users },
  { name: "Clients", href: "/manager/clients", icon: Users },
  { name: "Requests", href: "/manager/requests", icon: FileText },
  { name: "Analytics", href: "/manager/analytics", icon: BarChart3 },
];

const staffNavItems = [
  { name: "Dashboard", href: "/staff/dashboard", icon: LayoutDashboard },
  { name: "Clients", href: "/staff/clients", icon: Users },
  { name: "Deposit", href: "/staff/deposit", icon: ArrowUpCircle },
  { name: "Withdraw", href: "/staff/withdraw", icon: ArrowDownCircle },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const clearUserData = useUserStore((state) => state.clearUserData);

  let navItemsToUse = mainNavItems;
  if (user?.role === "admin") navItemsToUse = adminNavItems;
  if (user?.role === "superadmin") navItemsToUse = superadminNavItems;
  if (user?.role === "manager") navItemsToUse = managerNavItems;
  if (user?.role === "staff") navItemsToUse = staffNavItems;

  const handleSignout = async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch (e) {
      // ignore
    }
    clearUserData();
    router.push("/login");
  };

  return (
    <Sidebar
      variant="sidebar"
      className="w-[240px] border-r-[0.5px] border-white/5 bg-[#0a0a0a] flex flex-col"
    >
      {/* Sidebar Top Logo in Syne */}
      <SidebarHeader className="px-6 py-6 h-20 flex justify-center border-b border-white/5">
        <h2 className="text-[18px] font-bold text-white tracking-tight font-display">
          Denary
        </h2>
      </SidebarHeader>

      {/* Nav Menu Content */}
      <SidebarContent className="flex-1 bg-[#0a0a0a] pt-4">
        <SidebarGroup className="px-3">
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navItemsToUse.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      isActive={isActive}
                      className={cn(
                        "h-11 text-[14px] font-sans transition-all duration-200 rounded-[10px] w-full flex items-center px-4 py-2.5",
                        isActive
                          ? "bg-white/[0.06] text-white font-medium hover:bg-white/[0.06] hover:text-white"
                          : "text-[#555555] hover:text-[#888888] hover:bg-white/[0.03]",
                      )}
                    >
                      <Link
                        href={item.href}
                        className="flex items-center gap-3 w-full"
                      >
                        <item.icon
                          className={cn(
                            "h-[18px] w-[18px]",
                            isActive ? "text-[#1D9E75]" : "text-current",
                          )}
                        />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Bottom User Area */}
      <SidebarFooter className="p-4 bg-[#0a0a0a] border-t border-white/5">
        <div className="flex items-center justify-between gap-3 px-2 py-1 w-full">
          <div className="flex items-center gap-3">
            {/* Avatar circle */}
            <div className="w-8 h-8 rounded-full bg-[#1D9E75] text-[#0a0a0a] flex items-center justify-center font-display text-[12px] font-bold">
              {user?.first_name?.[0] || user?.name?.[0] || "U"}
            </div>
            {/* User Details */}
            <div className="flex flex-col text-left">
              <span className="text-[14px] font-medium text-white font-sans leading-none">
                {user?.first_name
                  ? `${user.first_name} ${user.last_name || ""}`
                  : user?.name || "User"}
              </span>
              <span className="text-[12px] text-[#555555] font-sans mt-1.5 leading-none block max-w-[120px] truncate">
                {user?.email || "user@example.com"}
              </span>
            </div>
          </div>
          {/* Sign Out Button */}
          <button
            onClick={handleSignout}
            className="text-[#555555] hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/5"
            title="Sign Out"
            type="button"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
