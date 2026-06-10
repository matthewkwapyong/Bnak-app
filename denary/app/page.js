"use client";

import React from "react";
import Link from "next/link";
import ShaderCanvas from "./components/ShaderCanvas";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#0a0a0a] text-white font-sans overflow-x-hidden antialiased">
      {/* Dynamic 4-Octave Background Shader */}
      <ShaderCanvas />

      {/* STICKY GLASS NAVIGATION BAR */}
      <header className="sticky top-0 z-50 w-full bg-[#0a0a0a]/30 backdrop-blur-md border-b border-white/5 transition-all duration-300">
        <div className="max-w-[1200px] mx-auto px-6 h-[72px] flex items-center justify-between">
          {/* Logo Wordmark in Syne */}
          <Link
            href="/"
            className="text-[20px] font-bold text-white tracking-tight font-display hover:opacity-90 transition-opacity"
          >
            Denary
          </Link>

          {/* Navigation Links in DM Sans */}
          <nav className="hidden md:flex items-center gap-8 text-[14px] text-zinc-400 font-normal">
            <Link
              href="#how-it-works"
              className="hover:text-white transition-colors duration-200"
            >
              How it works
            </Link>
            <Link
              href="#features"
              className="hover:text-white transition-colors duration-200"
            >
              Features
            </Link>
            <Link
              href="#security"
              className="hover:text-white transition-colors duration-200"
            >
              Security
            </Link>
          </nav>

          {/* Action Links */}
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-[14px] font-medium text-zinc-400 hover:text-white transition-colors duration-200 px-3 py-2"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center bg-[#1D9E75] hover:bg-[#0F6E56] text-white transition-all duration-200 px-5 py-2.5 text-[14px] font-medium rounded-full"
            >
              Open account
            </Link>
          </div>
        </div>
      </header>

      {/* CORE PAGE CONTENT */}
      <main className="relative z-10 w-full flex flex-col items-center">
        {/* HERO SECTION */}
        <section className="relative w-full max-w-[1200px] min-h-[calc(100vh-72px)] px-6 flex flex-col justify-center py-16 md:py-24 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
            {/* Left Column: Hero Text Content */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              {/* Badge Pill */}
              <div className="inline-flex items-center gap-2 bg-[#1D9E75]/10 border border-[#1D9E75]/20 text-[#1D9E75] px-3.5 py-1.5 rounded-full text-[12px] font-medium tracking-wide uppercase font-sans mb-8">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1D9E75] animate-pulse"></span>
                Digital banking, reimagined
              </div>

              {/* Title Headline in Syne */}
              <h1 className="text-[44px] md:text-[72px] font-bold text-white tracking-[-2px] leading-[1.05] font-display max-w-[600px]">
                Your money, moving faster.
              </h1>

              {/* Subtext in DM Sans */}
              <p className="text-[#888888] text-[17px] font-normal leading-[1.6] max-w-[480px] mt-5">
                Accounts, transfers, and history — all in one place. No fees. No
                paperwork.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-row items-center gap-3 mt-[36px] w-full sm:w-auto">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center bg-[#1D9E75] hover:bg-[#0F6E56] text-white px-6 py-3.5 text-[15px] font-medium rounded-full transition-all duration-300 hover:scale-[1.01] active:scale-[0.98]"
                >
                  Open a free account →
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center border border-white/12 hover:bg-white/5 text-white px-6 py-3.5 text-[15px] font-medium rounded-full transition-all duration-300"
                >
                  Log in
                </Link>
              </div>

              {/* Trust Line */}
              <p className="text-[#444444] text-[13px] font-normal tracking-wide mt-[20px]">
                No monthly fees · Approved in under 24h · 256-bit encryption
              </p>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-8 pt-[32px] mt-[64px] border-t border-white/5 w-full max-w-xl">
                <div>
                  <div className="text-[28px] md:text-[32px] font-bold text-white tracking-tight font-display">
                    50,000+
                  </div>
                  <div className="text-[#555555] text-[13px] font-sans mt-1">
                    Customers
                  </div>
                </div>
                <div>
                  <div className="text-[28px] md:text-[32px] font-bold text-white tracking-tight font-display">
                    ₦0
                  </div>
                  <div className="text-[#555555] text-[13px] font-sans mt-1">
                    Monthly fees
                  </div>
                </div>
                <div>
                  <div className="text-[28px] md:text-[32px] font-bold text-white tracking-tight font-display">
                    &lt; 24h
                  </div>
                  <div className="text-[#555555] text-[13px] font-sans mt-1">
                    Account approval
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Absolute Floating Phone Mockup (Desktop Only) */}
            <div className="hidden lg:flex lg:col-span-5 relative items-center justify-center min-h-[600px]">
              <div className="relative w-[310px] h-[620px] bg-[#0c0c0c] border-[8px] border-[#222222] rounded-[48px] shadow-2xl rotate-[-2deg] overflow-hidden group hover:rotate-0 hover:scale-[1.02] transition-all duration-500 flex flex-col">
                {/* Dynamic Camera Notch */}
                <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-30 flex items-center justify-between px-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-800"></div>
                  <div className="w-2.5 h-1 bg-zinc-800 rounded-full"></div>
                </div>

                {/* Internal App Content Mockup */}
                <div className="flex-1 bg-[#0a0a0a] p-4 pt-12 flex flex-col justify-between select-none">
                  {/* Mock App Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#1D9E75] text-[#0a0a0a] flex items-center justify-center font-display text-[10px] font-bold">
                        JD
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-500">
                          Welcome back
                        </p>
                        <p className="text-[11px] text-white font-bold">
                          John Doe
                        </p>
                      </div>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1D9E75]"></span>
                    </div>
                  </div>

                  {/* Balance Card inside mockup */}
                  <div className="bg-[#111111] border border-white/10 rounded-[16px] p-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 opacity-[0.06] text-[#1D9E75] pointer-events-none">
                      <svg
                        viewBox="0 0 100 100"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.5"
                      >
                        <circle cx="50" cy="50" r="40" strokeDasharray="3 3" />
                        <circle cx="50" cy="50" r="30" />
                        <circle cx="50" cy="50" r="20" strokeDasharray="2 2" />
                      </svg>
                    </div>
                    <p className="text-[#888888] text-[9px] uppercase tracking-[0.08em] mb-1">
                      Available balance
                    </p>
                    <div className="flex items-baseline gap-0.5">
                      <span className="font-display text-[26px] font-bold text-white">
                        ₦ 284,500
                      </span>
                      <span className="font-display text-[16px] text-zinc-500">
                        .80
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-6 pt-3 border-t border-white/5">
                      <span className="text-[9px] text-zinc-400 bg-white/5 px-2 py-0.5 rounded">
                        Savings
                      </span>
                      <span className="text-[10px] text-[#555555] font-mono">
                        •••• 4892
                      </span>
                    </div>
                  </div>

                  {/* Mock Quick Actions */}
                  <div className="grid grid-cols-4 gap-2 my-4">
                    {["Send", "Receive", "Cards", "Support"].map((act, idx) => (
                      <div
                        key={act}
                        className="flex flex-col items-center gap-1"
                      >
                        <div className="w-10 h-10 rounded-[10px] bg-white/5 border border-white/5 flex items-center justify-center">
                          <span className="w-3.5 h-3.5 border border-[#1D9E75] rounded-full"></span>
                        </div>
                        <span className="text-[8px] text-[#888888]">{act}</span>
                      </div>
                    ))}
                  </div>

                  {/* Mock Transactions ledger */}
                  <div className="flex-1 flex flex-col justify-start">
                    <p className="text-[11px] font-semibold text-white mb-2">
                      Recent Transactions
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 rounded bg-white/5 border border-white/5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-[#1D9E75]/10 text-[#1D9E75] flex items-center justify-center text-[9px] font-bold">
                            TX
                          </div>
                          <div>
                            <p className="text-[9px] font-medium text-white">
                              Salary Acme
                            </p>
                            <p className="text-[8px] text-zinc-500">
                              May 24, 2026
                            </p>
                          </div>
                        </div>
                        <span className="text-[9px] font-bold text-[#1D9E75]">
                          +₦45,000
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-white/5 border border-white/5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-white/10 text-white flex items-center justify-center text-[9px] font-bold">
                            WH
                          </div>
                          <div>
                            <p className="text-[9px] font-medium text-white">
                              Whole Foods
                            </p>
                            <p className="text-[8px] text-zinc-500">
                              May 23, 2026
                            </p>
                          </div>
                        </div>
                        <span className="text-[9px] font-bold text-white">
                          ₦1,240
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mock Home Screen Pill */}
                <div className="w-32 h-1 bg-zinc-800 rounded-full mx-auto my-3"></div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section
          id="how-it-works"
          className="w-full px-6 py-[120px] border-t border-white/5 flex flex-col items-center scroll-mt-[72px]"
        >
          <div className="w-full max-w-[1200px] flex flex-col items-start text-left mb-16">
            <span className="text-[#1D9E75] text-[11px] font-bold tracking-[0.12em] uppercase font-sans mb-3 block">
              How it works
            </span>
            <h2 className="text-[32px] md:text-[40px] font-bold tracking-[-1.5px] text-white font-display">
              Three steps to your account
            </h2>
            <p className="text-[#888888] text-[16px] font-sans mt-2">
              Choose savings or current and submit for review.
            </p>
          </div>

          {/* 3-Column Cells Grid */}
          <div className="w-full max-w-[1200px] grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-white/5 border border-white/5 rounded-[16px] overflow-hidden">
            {/* Step 1 */}
            <div className="bg-[#0a0a0a] p-[32px] flex flex-col items-start hover:bg-white/[0.01] transition-colors duration-300">
              <span className="text-zinc-500 text-[12px] font-semibold tracking-wider font-sans mb-6 block uppercase">
                Step 01
              </span>
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-[10px] flex items-center justify-center text-[#1D9E75] mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-[20px] h-[20px] stroke-[#1D9E75]"
                  fill="none"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" />
                  <path d="M16 19h6" />
                  <path d="M19 16v6" />
                  <path d="M6 21v-2a4 4 0 0 1 4 -4h4" />
                </svg>
              </div>
              <h3 className="text-white text-[15px] font-semibold font-sans mb-3">
                Register your email
              </h3>
              <p className="text-[#555555] text-[13px] font-sans leading-[1.6]">
                Set up your personal workspace in under 2 minutes with only your
                credentials.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#0a0a0a] p-[32px] flex flex-col items-start hover:bg-white/[0.01] transition-colors duration-300">
              <span className="text-zinc-500 text-[12px] font-semibold tracking-wider font-sans mb-6 block uppercase">
                Step 02
              </span>
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-[10px] flex items-center justify-center text-[#1D9E75] mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-[20px] h-[20px] stroke-[#1D9E75]"
                  fill="none"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                  <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
                  <path d="M9 17h6" />
                  <path d="M9 13h6" />
                </svg>
              </div>
              <h3 className="text-white text-[15px] font-semibold font-sans mb-3">
                Request an account
              </h3>
              <p className="text-[#555555] text-[13px] font-sans leading-[1.6]">
                Submit a request for a savings or current banking ledger inside
                your dashboard.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#0a0a0a] p-[32px] flex flex-col items-start hover:bg-white/[0.01] transition-colors duration-300">
              <span className="text-zinc-500 text-[12px] font-semibold tracking-wider font-sans mb-6 block uppercase">
                Step 03
              </span>
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-[10px] flex items-center justify-center text-[#1D9E75] mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-[20px] h-[20px] stroke-[#1D9E75]"
                  fill="none"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
                  <path d="M9 12l2 2l4 -4" />
                </svg>
              </div>
              <h3 className="text-white text-[15px] font-semibold font-sans mb-3">
                Start banking
              </h3>
              <p className="text-[#555555] text-[13px] font-sans leading-[1.6]">
                Get audited and approved in 24 hours. Send transfers, and
                download statements.
              </p>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section
          id="features"
          className="w-full px-6 py-[120px] border-t border-white/5 flex flex-col items-center scroll-mt-[72px]"
        >
          <div className="w-full max-w-[1200px] flex flex-col items-start text-left mb-16">
            <span className="text-[#1D9E75] text-[11px] font-bold tracking-[0.12em] uppercase font-sans mb-3 block">
              Features
            </span>
            <h2 className="text-[32px] md:text-[40px] font-bold tracking-[-1.5px] text-white font-display">
              Everything you need, nothing you don't
            </h2>
          </div>

          {/* 2x2 Features Grid */}
          <div className="w-full max-w-[1200px] grid grid-cols-1 md:grid-cols-2 gap-[1px] bg-white/5 border border-white/5 rounded-[16px] overflow-hidden">
            {/* Instant Transfers */}
            <div className="bg-[#0a0a0a] p-[32px] flex flex-col items-start group hover:bg-white/[0.01] transition-colors duration-300">
              <div className="text-[#1D9E75] mb-5 group-hover:scale-105 transition-transform duration-300">
                {/* ti-send */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-[28px] h-[28px] stroke-[#1D9E75]"
                  fill="none"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M10 14l11 -9" />
                  <path d="M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5" />
                </svg>
              </div>
              <h3 className="text-white text-[17px] font-semibold font-sans mb-2">
                Instant transfers
              </h3>
              <p className="text-[#555555] text-[14px] font-sans leading-[1.6]">
                Send to any account in seconds. Transfers operate instant and
                seamless 24/7/365.
              </p>
            </div>

            {/* Real-time History */}
            <div className="bg-[#0a0a0a] p-[32px] flex flex-col items-start group hover:bg-white/[0.01] transition-colors duration-300">
              <div className="text-[#1D9E75] mb-5 group-hover:scale-105 transition-transform duration-300">
                {/* ti-clock */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-[28px] h-[28px] stroke-[#1D9E75]"
                  fill="none"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
                  <path d="M12 7l0 5l3 3" />
                </svg>
              </div>
              <h3 className="text-white text-[17px] font-semibold font-sans mb-2">
                Real-time history
              </h3>
              <p className="text-[#555555] text-[14px] font-sans leading-[1.6]">
                Every transaction logged instantly. Monitor ledger accounts
                without audit delays.
              </p>
            </div>

            {/* Two Account Types */}
            <div className="bg-[#0a0a0a] p-[32px] flex flex-col items-start group hover:bg-white/[0.01] transition-colors duration-300">
              <div className="text-[#1D9E75] mb-5 group-hover:scale-105 transition-transform duration-300">
                {/* ti-wallet */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-[28px] h-[28px] stroke-[#1D9E75]"
                  fill="none"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12" />
                  <path d="M20 12v4h-4a2 2 0 0 1 0 -4h4z" />
                </svg>
              </div>
              <h3 className="text-white text-[17px] font-semibold font-sans mb-2">
                Two account types
              </h3>
              <p className="text-[#555555] text-[14px] font-sans leading-[1.6]">
                Savings and current, one dashboard. Control all your assets from
                a unified screen.
              </p>
            </div>

            {/* Bank-Grade Security */}
            <div className="bg-[#0a0a0a] p-[32px] flex flex-col items-start group hover:bg-white/[0.01] transition-colors duration-300">
              <div className="text-[#1D9E75] mb-5 group-hover:scale-105 transition-transform duration-300">
                {/* ti-shield-lock */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-[28px] h-[28px] stroke-[#1D9E75]"
                  fill="none"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3" />
                  <path d="M12 11m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
                  <path d="M12 12l0 2.5" />
                </svg>
              </div>
              <h3 className="text-white text-[17px] font-semibold font-sans mb-2">
                Bank-grade security
              </h3>
              <p className="text-[#555555] text-[14px] font-sans leading-[1.6]">
                PIN, hashed passwords, audit logs. Fully locked ledger keeps
                operations completely safe.
              </p>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS SECTION */}
        <section className="w-full max-w-[1200px] px-6 py-[120px] border-t border-white/5 scroll-mt-[72px]">
          <div className="flex flex-col items-start text-left mb-16">
            <span className="text-[#1D9E75] text-[11px] font-bold tracking-[0.12em] uppercase font-sans mb-3 block">
              What customers say
            </span>
            <h2 className="text-[32px] md:text-[40px] font-bold tracking-[-1.5px] text-white font-display">
              Real people, real results
            </h2>
          </div>

          {/* Testimonial Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {/* AO: Adaeze Okonkwo */}
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 flex flex-col justify-between hover:border-white/10 transition-colors duration-300">
              <p className="text-[#888888] text-[14px] font-sans italic leading-[1.7] mb-8 relative">
                <span className="text-[#1D9E75] text-2xl font-bold font-display absolute -top-3 -left-1">
                  "
                </span>
                <span className="pl-4">
                  Approved in less than a day. The dashboard is clean and
                  everything is instant.
                </span>
              </p>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#1D9E75]/20 text-[#1D9E75] flex items-center justify-center font-display text-[12px] font-bold border border-[#1D9E75]/10">
                  AO
                </div>
                <div>
                  <h4 className="text-white text-[14px] font-semibold font-sans">
                    Adaeze Okonkwo
                  </h4>
                  <p className="text-[#555555] text-[12px] font-sans mt-0.5">
                    Small business owner
                  </p>
                </div>
              </div>
            </div>

            {/* EM: Emeka Madu */}
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 flex flex-col justify-between hover:border-white/10 transition-colors duration-300">
              <p className="text-[#888888] text-[14px] font-sans italic leading-[1.7] mb-8 relative">
                <span className="text-[#1D9E75] text-2xl font-bold font-display absolute -top-3 -left-1">
                  "
                </span>
                <span className="pl-4">
                  PIN-protected transfers give me total peace of mind. It just
                  works.
                </span>
              </p>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-display text-[12px] font-bold border border-blue-500/10">
                  EM
                </div>
                <div>
                  <h4 className="text-white text-[14px] font-semibold font-sans">
                    Emeka Madu
                  </h4>
                  <p className="text-[#555555] text-[12px] font-sans mt-0.5">
                    Freelance consultant
                  </p>
                </div>
              </div>
            </div>

            {/* FI: Fatima Ibrahim */}
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 flex flex-col justify-between hover:border-white/10 transition-colors duration-300">
              <p className="text-[#888888] text-[14px] font-sans italic leading-[1.7] mb-8 relative">
                <span className="text-[#1D9E75] text-2xl font-bold font-display absolute -top-3 -left-1">
                  "
                </span>
                <span className="pl-4">
                  I download my statement as PDF every month for my accountant.
                  So convenient.
                </span>
              </p>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-display text-[12px] font-bold border border-amber-500/10">
                  FI
                </div>
                <div>
                  <h4 className="text-white text-[14px] font-semibold font-sans">
                    Fatima Ibrahim
                  </h4>
                  <p className="text-[#555555] text-[12px] font-sans mt-0.5">
                    Entrepreneur
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="w-full bg-white/[0.02] border-y border-white/5 py-[80px] px-6 flex flex-col items-center">
          <div className="w-full max-w-[1200px] grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Left Column */}
            <div className="text-left">
              <h2 className="text-[36px] font-bold tracking-[-1.5px] text-white font-display leading-tight">
                Open your account today
              </h2>
              <p className="text-[#888888] text-[15px] font-sans mt-3">
                No fees. No paperwork. Just clean banking.
              </p>
            </div>

            {/* Right Column */}
            <div className="flex flex-col items-start md:items-end justify-center">
              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center bg-[#1D9E75] hover:bg-[#0F6E56] text-white px-8 py-4 text-[15px] font-semibold rounded-full transition-all duration-300 hover:scale-[1.01] active:scale-[0.98] text-center"
              >
                Get started →
              </Link>
              <span className="text-[#555555] text-[13px] font-sans mt-4 self-center md:self-auto">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-zinc-400 hover:text-white underline transition-colors duration-200"
                >
                  Log in
                </Link>
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* MINIMAL FOOTER */}
      <footer className="w-full bg-[#0a0a0a]/30 border-t border-white/5">
        <div className="max-w-[1200px] mx-auto px-10 py-[32px] flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo in Syne */}
          <Link
            href="/"
            className="text-[15px] font-bold text-white font-display tracking-tight"
          >
            Denary
          </Link>

          {/* Copyright center */}
          <span className="text-[#333333] text-[12px] font-sans text-center md:text-left">
            © 2025 Denary. All rights reserved.
          </span>

          {/* Links right */}
          <div className="flex items-center gap-6 text-[12px] text-[#444444] font-sans">
            <Link
              href="/privacy"
              className="hover:text-white transition-colors duration-200"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="hover:text-white transition-colors duration-200"
            >
              Terms
            </Link>
            <Link
              href="/support"
              className="hover:text-white transition-colors duration-200"
            >
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
