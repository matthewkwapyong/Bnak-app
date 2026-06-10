"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import {
  BarChart3,
  TrendingUp,
  Activity,
  PieChart,
  ShieldCheck,
  ChevronRight,
  Loader2,
  Sparkles,
  ArrowRight,
  TrendingDown,
} from "lucide-react";

export default function AdminAnalyticsDashboardPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  // States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Chart Hover points
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [donutHoverIndex, setDonutHoverIndex] = useState(null);

  // Auth Guard
  useEffect(() => {
    if (user && user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    // Simulate loading data to give a perfect responsive feeling
    const t = setTimeout(() => {
      setLoading(false);
    }, 1200);
    return () => clearTimeout(t);
  }, []);

  if (!user || user.role !== "admin") return null;

  // Chart Data: Total settled liquidity changes (Line Chart)
  const lineChartData = [
    { label: "01 May", value: 12450000 },
    { label: "05 May", value: 14200000 },
    { label: "10 May", value: 13800000 },
    { label: "15 May", value: 16900000 },
    { label: "20 May", value: 15400000 },
    { label: "25 May", value: 18450200 },
  ];

  // Chart Data: Onboardings per Month (Bar Chart)
  const barChartData = [
    { month: "Jan", count: 85 },
    { month: "Feb", count: 120 },
    { month: "Mar", count: 195 },
    { month: "Apr", count: 240 },
    { month: "May", count: 310 },
  ];

  // Chart Data: Asset Division Savings vs Current (Donut Chart)
  const donutData = [
    {
      type: "Savings Accounts",
      percent: 62,
      value: 11439124,
      color: "#1D9E75",
    },
    { type: "Current Accounts", percent: 38, value: 7011076, color: "#ffffff" },
  ];

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(val || 0);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
            Analytics & Asset Monitors
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Analyze historical deposit changes, asset allocations, and client
            demographic growths.
          </p>
        </div>
        <span className="text-[11px] font-semibold text-[#1D9E75] uppercase tracking-wider font-sans bg-[#1D9E75]/10 px-3 py-1.5 rounded-[8px] border border-[#1D9E75]/25 self-start md:self-auto flex items-center gap-1.5">
          <Sparkles className="h-4 w-4" /> Live Meters
        </span>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#1D9E75]" />
          <span className="text-xs text-[#555555]">
            Mapping analytics canvas data...
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Chart Column: Liquidity Trend (Line Chart) */}
          <div className="lg:col-span-8 bg-[#111111] border border-white/5 rounded-[20px] p-6 md:p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-white/5">
              <div>
                <span className="text-[10px] font-bold text-[#1D9E75] uppercase tracking-wider">
                  Liquidity Meter
                </span>
                <h3 className="text-[16px] font-bold text-white font-display mt-0.5">
                  Total Settled Balance Trend (NGN)
                </h3>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-[#1D9E75] font-semibold bg-[#1D9E75]/10 px-2 py-1 rounded-[6px]">
                <TrendingUp className="h-3.5 w-3.5" /> +18.9%
              </div>
            </div>

            {/* Interactive SVG Line Graph */}
            <div className="h-64 relative pt-4">
              <svg
                className="w-full h-full"
                viewBox="0 0 600 220"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="lineGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1D9E75" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#1D9E75" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                <line
                  x1="0"
                  y1="180"
                  x2="600"
                  y2="180"
                  stroke="rgba(255,255,255,0.03)"
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="120"
                  x2="600"
                  y2="120"
                  stroke="rgba(255,255,255,0.03)"
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="60"
                  x2="600"
                  y2="60"
                  stroke="rgba(255,255,255,0.03)"
                  strokeWidth="1"
                />

                {/* Shaded Area Chart */}
                <path
                  d="M 20 180 L 20 150 L 130 120 L 240 130 L 350 70 L 460 100 L 580 40 L 580 180 Z"
                  fill="url(#lineGlow)"
                />

                {/* Main Trend Line Curve */}
                <path
                  d="M 20 150 L 130 120 L 240 130 L 350 70 L 460 100 L 580 40"
                  fill="none"
                  stroke="#1D9E75"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Interactive circles */}
                {[
                  { x: 20, y: 150, val: 12450000, date: "01 May" },
                  { x: 130, y: 120, val: 14200000, date: "05 May" },
                  { x: 240, y: 130, val: 13800000, date: "10 May" },
                  { x: 350, y: 70, val: 16900000, date: "15 May" },
                  { x: 460, y: 100, val: 15400000, date: "20 May" },
                  { x: 580, y: 40, val: 18450200, date: "25 May" },
                ].map((pt, i) => {
                  const isHovered = hoveredIndex === i;
                  return (
                    <g key={i} className="cursor-pointer">
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 8 : 4.5}
                        fill={isHovered ? "#1D9E75" : "#0a0a0a"}
                        stroke="#1D9E75"
                        strokeWidth="2.5"
                        onMouseEnter={() => setHoveredIndex(i)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Float tooltip */}
              {hoveredIndex !== null && (
                <div
                  className="absolute bg-[#1a1a1a] border border-white/10 rounded-[8px] p-3 text-[10px] space-y-0.5 pointer-events-none shadow-xl transition-all duration-200"
                  style={{
                    left: `${(hoveredIndex / 5) * 85 + 2}%`,
                    top: "10px",
                  }}
                >
                  <p className="text-[#888888] font-semibold uppercase tracking-wider">
                    {lineChartData[hoveredIndex].label}
                  </p>
                  <p className="text-white font-bold">
                    {formatCurrency(lineChartData[hoveredIndex].value)}
                  </p>
                </div>
              )}
            </div>

            {/* Labels row */}
            <div className="flex justify-between text-[10px] text-[#555555] font-mono px-2 pt-2">
              {lineChartData.map((d, i) => (
                <span key={i}>{d.label}</span>
              ))}
            </div>
          </div>

          {/* Right Column: Asset Allocations (Donut Chart representation) */}
          <div className="lg:col-span-4 bg-[#111111] border border-white/5 rounded-[20px] p-6 md:p-8 space-y-6">
            <div className="pb-4 border-b border-white/5">
              <span className="text-[10px] font-bold text-[#888888] uppercase tracking-wider">
                Distribution Model
              </span>
              <h3 className="text-[16px] font-bold text-white font-display mt-0.5">
                Asset Allocation (% value)
              </h3>
            </div>

            {/* Donut representation */}
            <div className="flex flex-col items-center justify-center py-6 space-y-6">
              {/* Graphic Ring */}
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg
                  className="w-full h-full transform -rotate-90"
                  viewBox="0 0 100 100"
                >
                  {/* Outer circle track */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="rgba(255,255,255,0.03)"
                    strokeWidth="10"
                  />

                  {/* Current Account portion (38%) starting from offset */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="10.5"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 * (1 - 0.38)}
                  />

                  {/* Savings portion (62%) on top */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#1D9E75"
                    strokeWidth="11"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 * (1 - 0.62)}
                    className="transform rotate-135 origin-center"
                  />
                </svg>

                <div className="absolute text-center">
                  <span className="text-[20px] font-bold text-white font-display block leading-none">
                    62%
                  </span>
                  <span className="text-[9px] text-[#888888] uppercase tracking-wider mt-1 block">
                    Savings
                  </span>
                </div>
              </div>

              {/* Data Keys */}
              <div className="w-full space-y-3 font-sans text-xs">
                {donutData.map((item, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center p-2.5 bg-white/[0.01] border border-white/5 rounded-[8px]"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-white font-medium">
                        {item.type}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-white font-bold block">
                        {item.percent}%
                      </span>
                      <span className="text-[10px] text-[#555555] block font-mono">
                        {formatCurrency(item.value)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Lower Column: Client counts growth (Bar Chart) */}
          <div className="lg:col-span-12 bg-[#111111] border border-white/5 rounded-[20px] p-6 md:p-8 space-y-6">
            <div className="pb-4 border-b border-white/5 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-[#1D9E75] uppercase tracking-wider">
                  Registration Metrics
                </span>
                <h3 className="text-[16px] font-bold text-white font-display mt-0.5">
                  Monthly Onboarded Clients Growth
                </h3>
              </div>
              <BarChart3 className="h-5 w-5 text-[#555555]" />
            </div>

            {/* Custom SVG Bar Graph */}
            <div className="h-44 flex items-end justify-between gap-6 px-4 pt-4 border-b border-white/5">
              {barChartData.map((d, i) => {
                const heightPercent = (d.count / 310) * 100;
                return (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center group cursor-pointer"
                  >
                    {/* Val tooltip on hover */}
                    <span className="text-[10px] font-bold text-[#1D9E75] opacity-0 group-hover:opacity-100 transition-opacity mb-2 block font-mono">
                      {d.count} clients
                    </span>
                    {/* Visual Bar container */}
                    <div
                      className="w-full bg-[#1a1a1a] border border-white/5 hover:border-white/10 hover:bg-[#1D9E75]/10 rounded-t-[8px] transition-all overflow-hidden"
                      style={{ height: `${heightPercent}px` }}
                    >
                      {/* Gradient fill */}
                      <div className="h-full bg-gradient-to-t from-[#1D9E75]/40 to-[#1D9E75] rounded-t-[8px]" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Month labels */}
            <div className="flex justify-between text-[11px] text-[#555555] font-mono px-4">
              {barChartData.map((d, i) => (
                <span key={i} className="flex-1 text-center">
                  {d.month}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
