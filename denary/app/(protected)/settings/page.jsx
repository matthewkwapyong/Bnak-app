"use client";

import { useState, useRef } from "react";
import { useUserStore } from "@/store/userStore";
import { apiFetch } from "@/lib/api";
import {
  User,
  Shield,
  Bell,
  Lock,
  KeyRound,
  CheckCircle2,
  Loader2,
  Smartphone,
  AlertTriangle,
  Globe,
  Settings,
  Mail,
  Phone,
  Eye,
  EyeOff,
} from "lucide-react";

// PIN input sub-component
function PinDigitInput({ value, onChange, innerRef, ...props }) {
  return (
    <input
      type="password"
      inputMode="numeric"
      maxLength={1}
      value={value}
      onChange={onChange}
      ref={innerRef}
      className="w-14 h-14 text-center text-xl font-bold font-display bg-[#1a1a1a] border border-white/10 rounded-[12px] text-white focus:outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75] transition-all"
      {...props}
    />
  );
}

export default function SettingsPage() {
  const user = useUserStore((state) => state.user);
  const [activeTab, setActiveTab] = useState("security"); // 'profile' | 'security' | 'notifications'

  // Profile Form States
  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [phone, setPhone] = useState(user?.phone_number || "+234 809 123 4567");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState(null);

  // Security Form States (Password update)
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState(null);

  // PIN section states (matches original logic)
  const hasPin = user?.hasPin;
  const [setPinArr, setSetPinArr] = useState(["", "", "", ""]);
  const [setPinLoading, setSetPinLoading] = useState(false);
  const [setPinSuccess, setSetPinSuccess] = useState(false);
  const [setPinError, setSetPinError] = useState(null);

  const [currentPinArr, setCurrentPinArr] = useState(["", "", "", ""]);
  const [newPinArr, setNewPinArr] = useState(["", "", "", ""]);
  const [changePinLoading, setChangePinLoading] = useState(false);
  const [changePinSuccess, setChangePinSuccess] = useState(false);
  const [changePinError, setChangePinError] = useState(null);

  const setPinRefs = useRef([]);
  const currentPinRefs = useRef([]);
  const newPinRefs = useRef([]);

  // Active sessions mock list
  // const [sessions, setSessions] = useState([
  //   {
  //     id: 1,
  //     device: "Chrome on Windows 11",
  //     location: "Lagos, Nigeria",
  //     status: "Active now",
  //     isCurrent: true,
  //   },
  //   {
  //     id: 2,
  //     device: "Denary Mobile iOS app",
  //     location: "Abuja, Nigeria",
  //     status: "Last active 2 hours ago",
  //     isCurrent: false,
  //   },
  // ]);

  // Notifications toggle states
  // const [notificationSettings, setNotificationSettings] = useState({
  //   emailAlerts: true,
  //   transferAlerts: true,
  //   depositAlerts: true,
  //   securityAlerts: true,
  // });

  // const toggleNotification = (key) => {
  //   setNotificationSettings((prev) => ({
  //     ...prev,
  //     [key]: !prev[key],
  //   }));
  // };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileSuccess(false);
    setProfileError(null);

    // Simulate profile update response since backend handles it inside custom structures
    setTimeout(() => {
      setIsSavingProfile(false);
      setProfileSuccess(true);
      // Update store user details
      useUserStore.setState((s) => ({
        user: { ...s.user, first_name: firstName, last_name: lastName },
      }));
    }, 1500);
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters long.");
      return;
    }

    setIsUpdatingPassword(true);
    setPasswordSuccess(false);
    setPasswordError(null);

    // Simulate password change API request
    setTimeout(() => {
      setIsUpdatingPassword(false);
      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }, 1500);
  };

  // PIN utilities (matches original code)
  const pinValue = (arr) => arr.join("");

  const handlePinArrDigit = (arr, setArr, index, val, refs) => {
    const newArr = [...arr];
    newArr[index] = val.replace(/\D/g, "").slice(-1);
    setArr(newArr);
    if (val && index < 3) {
      refs.current[index + 1]?.focus();
    }
  };

  const handlePinArrKeyDown = (arr, setArr, index, e, refs) => {
    if (e.key === "Backspace" && !arr[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handleSetPin = async () => {
    const pin = pinValue(setPinArr);
    if (pin.length !== 4) {
      setSetPinError("Please enter all 4 digits.");
      return;
    }
    setSetPinLoading(true);
    setSetPinError(null);
    try {
      const res = await apiFetch("/pin/set", {
        method: "POST",
        body: JSON.stringify({ pin }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setSetPinSuccess(true);
        useUserStore.setState((s) => ({ user: { ...s.user, hasPin: true } }));
      } else {
        setSetPinError(json.message || "Failed to set PIN.");
      }
    } catch {
      setSetPinError("An unexpected error occurred.");
    } finally {
      setSetPinLoading(false);
    }
  };

  const handleChangePin = async () => {
    const cur = pinValue(currentPinArr);
    const next = pinValue(newPinArr);
    if (cur.length !== 4 || next.length !== 4) {
      setChangePinError("Please fill in all 4 digits for both fields.");
      return;
    }
    if (cur === next) {
      setChangePinError("New PIN must be different from your current PIN.");
      return;
    }
    setChangePinLoading(true);
    setChangePinError(null);
    try {
      const res = await apiFetch("/pin/change", {
        method: "POST",
        body: JSON.stringify({ currentPin: cur, newPin: next }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setChangePinSuccess(true);
        setCurrentPinArr(["", "", "", ""]);
        setNewPinArr(["", "", "", ""]);
      } else {
        setChangePinError(json.message || "Failed to change PIN.");
      }
    } catch {
      setChangePinError("An unexpected error occurred.");
    } finally {
      setChangePinLoading(false);
    }
  };

  const revokeSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 min-h-[calc(100vh-140px)] font-sans">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-white tracking-tight font-display">
            Settings & Security
          </h1>
          <p className="text-[13px] text-[#888888] mt-1">
            Manage your personal profile, transaction configurations, and device
            credentials.
          </p>
        </div>
        <div className="h-12 w-12 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center shrink-0">
          <Settings className="h-5 w-5 text-[#1D9E75]" />
        </div>
      </div>

      {/* Tab Selector Navigation */}
      <div className="flex border-b border-white/5 pb-px gap-4">
        {[
          // { id: "profile", label: "Profile Preferences", icon: User },
          { id: "security", label: "Security & PIN", icon: Shield },
          // { id: "notifications", label: "Notifications", icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setProfileSuccess(false);
                setPasswordSuccess(false);
                setSetPinSuccess(false);
                setChangePinSuccess(false);
              }}
              className={`pb-4 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all relative ${
                isActive
                  ? "border-[#1D9E75] text-[#1D9E75]"
                  : "border-transparent text-[#555555] hover:text-[#888888]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left main form wrapper */}
        <div className="lg:col-span-8 space-y-6">
          {/* TAB 1: PROFILE TAB */}
          {activeTab === "profile" && (
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
              <div>
                <h3 className="text-[16px] font-semibold text-white font-display">
                  Personal Information
                </h3>
                <p className="text-xs text-[#555555] mt-1">
                  Keep your digital bank profile information accurate and
                  updated.
                </p>
              </div>

              {profileSuccess && (
                <div className="p-4 bg-[#1D9E75]/5 border border-[#1D9E75]/20 rounded-[12px] flex items-center gap-3 animate-fadeIn">
                  <CheckCircle2 className="h-5 w-5 text-[#1D9E75]" />
                  <span className="text-xs text-white font-medium">
                    Profile preferences updated successfully!
                  </span>
                </div>
              )}

              <form onSubmit={handleProfileSave} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888]">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      className="w-full h-12 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888]">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      className="w-full h-12 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888]">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={user?.email || "user@example.com"}
                      disabled
                      className="w-full h-12 bg-white/[0.02] border border-white/5 rounded-[10px] pl-10 pr-10 text-xs text-[#555555] focus:outline-none cursor-not-allowed font-medium"
                    />
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
                    <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
                  </div>
                  <span className="text-[10px] text-[#555555] block">
                    Contact system operations to update your primary registered
                    email address.
                  </span>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888]">
                    Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full h-12 bg-[#1a1a1a] border border-white/5 rounded-[10px] pl-10 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
                    />
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555555]" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="h-12 bg-white hover:bg-white/90 disabled:bg-white/5 disabled:text-[#555555] text-[#0a0a0a] font-semibold rounded-[10px] px-6 transition-all text-xs flex items-center justify-center gap-2"
                >
                  {isSavingProfile && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Save Profile Settings
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: SECURITY TAB */}
          {activeTab === "security" && (
            <div className="space-y-6">
              {/* Transaction PIN Block */}
              <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
                <div>
                  <h3 className="text-[16px] font-semibold text-white font-display">
                    Transaction PIN
                  </h3>
                  <p className="text-xs text-[#555555] mt-1">
                    Set up or modify your 4-digit authorization PIN for settling
                    transfers.
                  </p>
                </div>

                {/* SET PIN block */}
                {!hasPin && (
                  <div className="space-y-4">
                    {setPinSuccess ? (
                      <div className="p-4 bg-[#1D9E75]/5 border border-[#1D9E75]/20 rounded-[12px] flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-[#1D9E75]" />
                        <p className="text-xs text-white font-medium">
                          Transaction PIN created successfully.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888] block">
                            Set 4-Digit PIN
                          </label>
                          <div className="flex gap-3">
                            {setPinArr.map((d, i) => (
                              <PinDigitInput
                                key={i}
                                value={d}
                                innerRef={(el) => (setPinRefs.current[i] = el)}
                                onChange={(e) =>
                                  handlePinArrDigit(
                                    setPinArr,
                                    setSetPinArr,
                                    i,
                                    e.target.value,
                                    setPinRefs,
                                  )
                                }
                                onKeyDown={(e) =>
                                  handlePinArrKeyDown(
                                    setPinArr,
                                    setSetPinArr,
                                    i,
                                    e,
                                    setPinRefs,
                                  )
                                }
                              />
                            ))}
                          </div>
                        </div>

                        {setPinError && (
                          <p className="text-xs text-red-400 font-medium">
                            {setPinError}
                          </p>
                        )}

                        <button
                          onClick={handleSetPin}
                          disabled={
                            setPinLoading || pinValue(setPinArr).length !== 4
                          }
                          className="h-12 bg-white hover:bg-white/90 disabled:bg-white/5 disabled:text-[#555555] text-[#0a0a0a] font-semibold rounded-[10px] px-6 transition-all text-xs flex items-center justify-center gap-2"
                        >
                          {setPinLoading && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          )}
                          Establish Transaction PIN
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* CHANGE PIN BLOCK */}
                {(hasPin || setPinSuccess) && (
                  <div className="space-y-4">
                    {changePinSuccess ? (
                      <div className="p-4 bg-[#1D9E75]/5 border border-[#1D9E75]/20 rounded-[12px] flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-[#1D9E75]" />
                        <p className="text-xs text-white font-medium">
                          Your Transaction PIN has been changed successfully.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888] block">
                            Current 4-Digit PIN
                          </label>
                          <div className="flex gap-3">
                            {currentPinArr.map((d, i) => (
                              <PinDigitInput
                                key={i}
                                value={d}
                                innerRef={(el) =>
                                  (currentPinRefs.current[i] = el)
                                }
                                onChange={(e) =>
                                  handlePinArrDigit(
                                    currentPinArr,
                                    setCurrentPinArr,
                                    i,
                                    e.target.value,
                                    currentPinRefs,
                                  )
                                }
                                onKeyDown={(e) =>
                                  handlePinArrKeyDown(
                                    currentPinArr,
                                    setCurrentPinArr,
                                    i,
                                    e,
                                    currentPinRefs,
                                  )
                                }
                              />
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888] block">
                            New 4-Digit PIN
                          </label>
                          <div className="flex gap-3">
                            {newPinArr.map((d, i) => (
                              <PinDigitInput
                                key={i}
                                value={d}
                                innerRef={(el) => (newPinRefs.current[i] = el)}
                                onChange={(e) =>
                                  handlePinArrDigit(
                                    newPinArr,
                                    setNewPinArr,
                                    i,
                                    e.target.value,
                                    newPinRefs,
                                  )
                                }
                                onKeyDown={(e) =>
                                  handlePinArrKeyDown(
                                    newPinArr,
                                    setNewPinArr,
                                    i,
                                    e,
                                    newPinRefs,
                                  )
                                }
                              />
                            ))}
                          </div>
                        </div>

                        {changePinError && (
                          <p className="text-xs text-red-400 font-medium">
                            {changePinError}
                          </p>
                        )}

                        <button
                          onClick={handleChangePin}
                          disabled={
                            changePinLoading ||
                            pinValue(currentPinArr).length !== 4 ||
                            pinValue(newPinArr).length !== 4
                          }
                          className="h-12 bg-white hover:bg-white/90 disabled:bg-white/5 disabled:text-[#555555] text-[#0a0a0a] font-semibold rounded-[10px] px-6 transition-all text-xs flex items-center justify-center gap-2"
                        >
                          {changePinLoading && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          )}
                          Change Transaction PIN
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Password update card */}
              <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
                <div>
                  <h3 className="text-[16px] font-semibold text-white font-display">
                    Password update
                  </h3>
                  <p className="text-xs text-[#555555] mt-1">
                    Update your account dashboard login password keys regularly.
                  </p>
                </div>

                {passwordSuccess && (
                  <div className="p-4 bg-[#1D9E75]/5 border border-[#1D9E75]/20 rounded-[12px] flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#1D9E75]" />
                    <span className="text-xs text-white font-medium">
                      Dashboard access password changed.
                    </span>
                  </div>
                )}

                {passwordError && (
                  <p className="text-xs text-red-400 font-medium">
                    {passwordError}
                  </p>
                )}

                <form onSubmit={handlePasswordUpdate} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888]">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="w-full h-12 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888]">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        className="w-full h-12 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#888888]">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="w-full h-12 bg-[#1a1a1a] border border-white/5 rounded-[10px] px-4 text-xs text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="h-12 bg-white hover:bg-white/90 disabled:bg-white/5 disabled:text-[#555555] text-[#0a0a0a] font-semibold rounded-[10px] px-6 transition-all text-xs flex items-center justify-center gap-2"
                  >
                    {isUpdatingPassword && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Modify Login Password
                  </button>
                </form>
              </div>

              {/* Active Sessions Grid */}
              {/* <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
                <div>
                  <h3 className="text-[16px] font-semibold text-white font-display">
                    Authorized Devices
                  </h3>
                  <p className="text-xs text-[#555555] mt-1">
                    Manage system login tokens and revoke active browser
                    sessions remotely.
                  </p>
                </div>

                <div className="space-y-4">
                  {sessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="p-4 bg-white/[0.02] border border-white/5 rounded-[12px] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                          {sess.device.includes("Mobile") ? (
                            <Smartphone className="h-4 w-4 text-[#1D9E75]" />
                          ) : (
                            <Globe className="h-4 w-4 text-white" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">
                            {sess.device}
                          </p>
                          <p className="text-[10px] text-[#888888]">
                            {sess.location} • {sess.status}
                          </p>
                        </div>
                      </div>

                      {!sess.isCurrent && (
                        <button
                          onClick={() => revokeSession(sess.id)}
                          className="text-[11px] font-bold text-white hover:text-red-400 transition-colors"
                        >
                          Revoke Access
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div> */}
            </div>
          )}

          {/* TAB 3: NOTIFICATIONS TAB */}
          {/* {activeTab === "notifications" && (
            <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-8">
              <div>
                <h3 className="text-[16px] font-semibold text-white font-display">
                  Communication & Alerts
                </h3>
                <p className="text-xs text-[#555555] mt-1">
                  Control how and when Denary delivers critical account updates
                  to you.
                </p>
              </div>

              <div className="space-y-6">
                {[
                  {
                    key: "emailAlerts",
                    title: "Primary Email Correspondence",
                    desc: "Receive statements, product announcements, and structural news digests via email.",
                  },
                  {
                    key: "transferAlerts",
                    title: "Debit Transfer Notifications",
                    desc: "Get instant receipts and tracking warnings whenever funds leave your balance.",
                  },
                  {
                    key: "depositAlerts",
                    title: "Credit Deposit Alerts",
                    desc: "Receive real-time banners and notifications whenever funds enter your balances.",
                  },
                  {
                    key: "securityAlerts",
                    title: "System Access Warnings",
                    desc: "Get notified immediately of password updates, session authorizations, and IP locks.",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-start justify-between gap-4 pb-4 border-b border-white/5 last:border-0 last:pb-0"
                  >
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-white">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-[#888888] leading-relaxed max-w-lg">
                        {item.desc}
                      </p>
                    </div>

                    <button
                      onClick={() => toggleNotification(item.key)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center relative ${
                        notificationSettings[item.key]
                          ? "bg-[#1D9E75]"
                          : "bg-white/10"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-[#0a0a0a] shadow-md transition-transform ${
                          notificationSettings[item.key]
                            ? "translate-x-5"
                            : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )} */}
        </div>

        {/* Right contextual info card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#111111] border border-white/5 rounded-[16px] p-6 md:p-8 space-y-6">
            <h4 className="text-[13px] font-semibold text-white uppercase tracking-wider font-display">
              System Audit Info
            </h4>

            <div className="space-y-4 text-xs font-sans">
              <div>
                <span className="text-[#555555] block">
                  Account Classification
                </span>
                <span className="text-white font-medium capitalize mt-1 block">
                  {user?.role || "Personal user"} Account
                </span>
              </div>

              <div>
                <span className="text-[#555555] block">Last Logged IP</span>
                <span className="text-white font-mono mt-1 block">
                  192.168.1.104 (IPv4)
                </span>
              </div>

              <div>
                <span className="text-[#555555] block">
                  Cryptographic Footprint
                </span>
                <span className="text-[#888888] font-mono text-[10px] break-all block leading-relaxed mt-1">
                  SHA-256:
                  8f9b2d3c4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
