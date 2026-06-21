"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useDashboard } from "../layout";
import {
  User,
  Shield,
  Brain,
  Sparkles,
  Link2,
  CreditCard,
  Keyboard,
  LogOut,
  Trash2,
  Download,
  AlertTriangle,
  Check,
  Moon,
  Sun,
  Laptop,
  ArrowRight,
  Info,
  Calendar,
  Mail,
  HelpCircle,
  Clock,
  Loader2,
  Crown
} from "lucide-react";

interface Memory {
  id: string;
  content: string;
  source: string;
  type: string;
  date: string;
  category?: string;
}

interface SettingsContentProps {
  user: {
    id: string;
    email: string;
    name: string;
  };
  gmailConnected: boolean;
  calendarConnected: boolean;
  usage: {
    todayRequests: number;
    maxRequests: number;
  };
  plan: string;
  stats: {
    emailsCount: number;
    meetingsCount: number;
    documentsCount: number;
  };
}

export default function SettingsContent({
  user,
  gmailConnected: initialGmailConnected,
  calendarConnected: initialCalendarConnected,
  usage,
  plan,
  stats
}: SettingsContentProps) {
  const router = useRouter();
  const { isDarkMode, toggleTheme, userInitials } = useDashboard();

  // Integrations state
  const [gmailConnected, setGmailConnected] = useState(initialGmailConnected);
  const [calendarConnected, setCalendarConnected] = useState(initialCalendarConnected);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  // Modals state
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);

  // Memory states
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loadingMemories, setLoadingMemories] = useState(false);
  const [deletingMemoryId, setDeletingMemoryId] = useState<string | null>(null);
  const [isWipingAllMemories, setIsWipingAllMemories] = useState(false);
  const [showWipeConfirmation, setShowWipeConfirmation] = useState(false);

  // Delete account confirmation text
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  // Export state
  const [isExporting, setIsExporting] = useState(false);

  // Theme selection state
  const [selectedTheme, setSelectedTheme] = useState<"light" | "dark" | "system">("dark");

  useEffect(() => {
    // Sync initial selectedTheme based on dark mode context
    setSelectedTheme(isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  // Color tokens
  const colors = isDarkMode
    ? {
        bg: "#141517",
        cardBg: "#202124",
        cardBorder: "rgba(255, 255, 255, 0.08)",
        cardBorderHover: "rgba(255, 255, 255, 0.15)",
        textPrimary: "#F1F5F9",
        textMuted: "#94A3B8",
        accent: "#F97316", // Premium Gold/Orange accent
        danger: "#EF4444",
        dangerBg: "rgba(239, 68, 68, 0.1)",
        success: "#22C55E",
        successBg: "rgba(34, 197, 94, 0.1)",
        shadow: "rgba(0, 0, 0, 0.3)",
        inputBg: "#1E1F22",
        hoverBg: "rgba(255, 255, 255, 0.03)"
      }
    : {
        bg: "#EFECE6",
        cardBg: "#F7F5F0",
        cardBorder: "#DDD9D0",
        cardBorderHover: "#C8C2B3",
        textPrimary: "#2D2B26",
        textMuted: "#615E56",
        accent: "#EA580C",
        danger: "#DC2626",
        dangerBg: "rgba(220, 38, 38, 0.08)",
        success: "#16A34A",
        successBg: "rgba(22, 163, 74, 0.08)",
        shadow: "rgba(0, 0, 0, 0.05)",
        inputBg: "#EAE5DB",
        hoverBg: "rgba(0, 0, 0, 0.03)"
      };

  // Connect Google account actions
  const handleConnect = async (provider: "gmail" | "google_calendar") => {
    setConnectingId(provider);
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/integrations/gmail/connect", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ returnTo: "/dashboard/settings" })
      });
      const data = await res.json();
      if (data.authUrl || data.connectUrl) {
        window.location.href = data.authUrl || data.connectUrl;
      } else {
        throw new Error(data.error || "Failed to initiate integration connection");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to connect integration");
      setConnectingId(null);
    }
  };

  const handleDisconnect = async (provider: "gmail" | "google_calendar") => {
    const id = provider === "gmail" ? "gmail" : "google_calendar";
    setDisconnectingId(id);
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`/api/integrations/${id}/disconnect`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        if (provider === "gmail") setGmailConnected(false);
        if (provider === "google_calendar") setCalendarConnected(false);
        toast.success(`Disconnected from ${provider === "gmail" ? "Gmail" : "Google Calendar"}`);
      } else {
        throw new Error("Disconnect failed");
      }
    } catch {
      toast.error("Failed to disconnect integration");
    } finally {
      setDisconnectingId(null);
    }
  };

  // Fetch memories
  const fetchMemories = async () => {
    setLoadingMemories(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/memory", {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setMemories(data.memories || []);
      } else {
        throw new Error("Failed to fetch vector memories");
      }
    } catch (err: any) {
      toast.error(err.message || "Could not retrieve AI memory list");
    } finally {
      setLoadingMemories(false);
    }
  };

  useEffect(() => {
    if (isMemoryOpen) {
      fetchMemories();
    }
  }, [isMemoryOpen]);

  // Delete memory point
  const handleDeleteMemory = async (pointId: string) => {
    setDeletingMemoryId(pointId);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/memory?id=${pointId}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        setMemories((prev) => prev.filter((m) => m.id !== pointId));
        toast.success("Memory point deleted successfully");
      } else {
        throw new Error("Deletion failed");
      }
    } catch {
      toast.error("Could not delete memory point");
    } finally {
      setDeletingMemoryId(null);
    }
  };

  // Wipe all memories
  const handleWipeAllMemories = async () => {
    setIsWipingAllMemories(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/memory?all=true", {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        setMemories([]);
        toast.success("All long-term vector memories deleted");
        setShowWipeConfirmation(false);
      } else {
        throw new Error("Wipe failed");
      }
    } catch {
      toast.error("Could not wipe memories");
    } finally {
      setIsWipingAllMemories(false);
    }
  };

  // Export data
  const handleExportData = async () => {
    setIsExporting(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/export-data", {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (!res.ok) throw new Error("Failed to compile export data");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "engram-data-export.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Data export JSON compiled successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to download data export");
    } finally {
      setIsExporting(false);
    }
  };

  // Delete account transaction
  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") {
      toast.error("Please type DELETE to confirm");
      return;
    }

    setIsDeletingAccount(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (res.ok) {
        localStorage.removeItem("token");
        toast.success("Your Engram AI account has been permanently deleted");
        router.push("/login");
      } else {
        throw new Error("Deletion failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete account");
      setIsDeletingAccount(false);
    }
  };

  // Theme switcher updates context + class list
  const handleThemeChange = (theme: "light" | "dark" | "system") => {
    setSelectedTheme(theme);
    if (theme === "dark" && !isDarkMode) {
      toggleTheme();
    } else if (theme === "light" && isDarkMode) {
      toggleTheme();
    } else if (theme === "system") {
      // Basic matchMedia fallback
      const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (systemPrefersDark !== isDarkMode) {
        toggleTheme();
      }
    }
    toast.success(`Theme updated to ${theme}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/login");
  };

  // AI credits calculation
  const usagePercentage = Math.min(
    (usage.todayRequests / usage.maxRequests) * 100,
    100
  );
  const usageColor =
    usagePercentage >= 100
      ? colors.danger
      : usagePercentage >= 80
      ? "#EAB308" // Yellow-500
      : colors.accent;

  const isPro = plan === "active";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflowY: "auto",
        padding: "48px 24px"
      }}
      className="custom-scrollbar"
    >
      <div style={{ maxWidth: "720px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "40px" }}>
        
        {/* Title Section */}
        <div>
          <h1
            style={{
              fontSize: "28px",
              fontWeight: 700,
              letterSpacing: "-0.5px",
              color: colors.textPrimary,
              margin: "0 0 4px 0"
            }}
          >
            Settings
          </h1>
          <p style={{ fontSize: "13px", color: colors.textMuted, margin: 0 }}>
            Manage your account, AI memory, integrations, and privacy preferences.
          </p>
        </div>

        {/* Section Wrapper */}
        <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>

          {/* ───────────────── ACCOUNT ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.textMuted, opacity: 0.6, marginBottom: "12px" }}>
              Account
            </div>
            
            <div
              style={{
                borderRadius: "16px",
                border: `1px solid ${colors.cardBorder}`,
                backgroundColor: colors.cardBg,
                padding: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: `0 4px 6px -1px ${colors.shadow}, 0 2px 4px -1px ${colors.shadow}`
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                {/* Initials Avatar */}
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #F97316 0%, #EA580C 100%)",
                    color: "#FFFFFF",
                    fontWeight: 700,
                    fontSize: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 12px rgba(249, 115, 22, 0.2)"
                  }}
                >
                  {userInitials || (user.name ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "US")}
                </div>
                <div>
                  <h3 style={{ fontSize: "15px", fontWeight: 600, color: colors.textPrimary, margin: "0 0 2px 0" }}>
                    {user.name || "Engram User"}
                  </h3>
                  <p style={{ fontSize: "12px", color: colors.textMuted, margin: 0 }}>
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Subscription Plan Badge */}
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 800,
                  padding: "4px 8px",
                  borderRadius: "6px",
                  backgroundColor: isPro ? "rgba(249, 115, 22, 0.15)" : colors.hoverBg,
                  color: isPro ? colors.accent : colors.textMuted,
                  border: `1px solid ${isPro ? colors.accent : colors.cardBorder}`,
                  letterSpacing: "0.5px"
                }}
              >
                {isPro ? "ENGRAM PRO" : "FREE ACCOUNT"}
              </div>
            </div>
          </div>

          {/* ───────────────── APPEARANCE ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.textMuted, opacity: 0.6, marginBottom: "12px" }}>
              Appearance
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
              
              {/* Light Card */}
              <button
                onClick={() => handleThemeChange("light")}
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  border: `1px solid ${selectedTheme === "light" ? colors.accent : colors.cardBorder}`,
                  backgroundColor: selectedTheme === "light" ? (isDarkMode ? "rgba(249, 115, 22, 0.05)" : "#FDFDFD") : colors.cardBg,
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 200ms ease",
                  transform: "scale(1)"
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = colors.accent}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = selectedTheme === "light" ? colors.accent : colors.cardBorder}
              >
                <div style={{ width: "40px", height: "24px", borderRadius: "4px", border: "1px solid #DDD", backgroundColor: "#F7F5F0", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: colors.accent }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 600, color: colors.textPrimary }}>
                  <Sun size={12} />
                  Light
                </div>
              </button>

              {/* Dark Card */}
              <button
                onClick={() => handleThemeChange("dark")}
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  border: `1px solid ${selectedTheme === "dark" ? colors.accent : colors.cardBorder}`,
                  backgroundColor: selectedTheme === "dark" ? (isDarkMode ? "rgba(249, 115, 22, 0.05)" : "#202124") : colors.cardBg,
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 200ms ease",
                  transform: "scale(1)"
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = colors.accent}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = selectedTheme === "dark" ? colors.accent : colors.cardBorder}
              >
                <div style={{ width: "40px", height: "24px", borderRadius: "4px", border: "1px solid #444", backgroundColor: "#141517", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: colors.accent }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 600, color: colors.textPrimary }}>
                  <Moon size={12} />
                  Dark
                </div>
              </button>

              {/* System Card */}
              <button
                onClick={() => handleThemeChange("system")}
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  border: `1px solid ${selectedTheme === "system" ? colors.accent : colors.cardBorder}`,
                  backgroundColor: selectedTheme === "system" ? (isDarkMode ? "rgba(249, 115, 22, 0.05)" : colors.hoverBg) : colors.cardBg,
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 200ms ease",
                  transform: "scale(1)"
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = colors.accent}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = selectedTheme === "system" ? colors.accent : colors.cardBorder}
              >
                <div style={{ width: "40px", height: "24px", borderRadius: "4px", border: `1px solid ${colors.cardBorder}`, backgroundColor: "linear-gradient(to right, #FFF 50%, #000 50%)", display: "flex", overflow: "hidden" }}>
                  <div style={{ flex: 1, backgroundColor: "#EFECE6" }} />
                  <div style={{ flex: 1, backgroundColor: "#141517" }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 600, color: colors.textPrimary }}>
                  <Laptop size={12} />
                  System
                </div>
              </button>

            </div>
          </div>

          {/* ───────────────── AI MEMORY (Centerpiece) ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.textMuted, opacity: 0.6, marginBottom: "12px" }}>
              AI Memory
            </div>

            <div
              style={{
                borderRadius: "16px",
                border: `2px solid ${isDarkMode ? "rgba(249, 115, 22, 0.15)" : "#DDD9D0"}`,
                backgroundColor: colors.cardBg,
                overflow: "hidden",
                boxShadow: `0 8px 24px -4px ${colors.shadow}`
              }}
            >
              {/* Brain Header Row */}
              <div
                style={{
                  padding: "24px",
                  borderBottom: `1px solid ${colors.cardBorder}`,
                  display: "flex",
                  alignItems: "start",
                  gap: "16px"
                }}
              >
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    backgroundColor: "rgba(249, 115, 22, 0.12)",
                    color: colors.accent,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0
                  }}
                >
                  <Brain size={22} />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: "16px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                    Long-Term Memory
                    <span style={{ fontSize: "10px", padding: "1px 6px", borderRadius: "99px", backgroundColor: isDarkMode ? "rgba(255,255,255,0.06)" : "#FFF", color: colors.accent, border: `1px solid ${colors.cardBorder}` }}>
                      Core Identity
                    </span>
                  </h3>
                  <p style={{ fontSize: "13px", color: colors.textMuted, margin: "0 0 12px 0", lineHeight: 1.5 }}>
                    Engram securely remembers information extracted from your:
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px", fontSize: "12px", color: colors.textPrimary }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Check size={13} style={{ color: colors.success }} /> Emails
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Check size={13} style={{ color: colors.success }} /> Meetings
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Check size={13} style={{ color: colors.success }} /> Conversations
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Check size={13} style={{ color: colors.success }} /> Preferences
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Footer Row */}
              <div
                style={{
                  padding: "16px 24px",
                  backgroundColor: isDarkMode ? "rgba(0,0,0,0.1)" : "rgba(0,0,0,0.02)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Sparkles size={14} style={{ color: colors.accent }} />
                  <span style={{ fontSize: "13px", fontWeight: 600, color: colors.textPrimary }}>
                    Indexed Knowledge
                  </span>
                </div>
                
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  {/* Action Buttons */}
                  <button
                    onClick={() => setIsMemoryOpen(true)}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "8px",
                      backgroundColor: colors.accent,
                      border: "none",
                      color: "#FFFFFF",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      transition: "transform 150ms ease, opacity 150ms ease"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = "0.9"}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
                  >
                    View Memory Bank
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* ───────────────── AI USAGE ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.textMuted, opacity: 0.6, marginBottom: "12px" }}>
              AI Usage
            </div>
            <div
              style={{
                borderRadius: "16px",
                border: `1px solid ${colors.cardBorder}`,
                backgroundColor: colors.cardBg,
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "14px"
              }}
            >
              {isPro ? (
                // Pro Unlimited layout
                <div style={{ display: "flex", alignItems: "start", gap: "14px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "8px", backgroundColor: "rgba(249,115,22,0.12)", color: colors.accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "2px" }}>
                    <Crown size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: "14px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 4px 0" }}>
                      Unlimited AI Access
                    </h4>
                    <ul style={{ padding: 0, margin: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "6px", fontSize: "12px", color: colors.textMuted }}>
                      <li style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Check size={12} style={{ color: colors.success }} /> Unlimited RAG queries & chat requests
                      </li>
                      <li style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Check size={12} style={{ color: colors.success }} /> Priority node execution models
                      </li>
                      <li style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Check size={12} style={{ color: colors.success }} /> Advanced long-term contextual indexers
                      </li>
                    </ul>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Clock size={14} style={{ color: colors.textMuted }} />
                      <span style={{ fontSize: "13px", fontWeight: 600, color: colors.textPrimary }}>Daily AI Requests</span>
                    </div>
                    <span style={{ fontSize: "13px", fontWeight: 700, color: colors.textPrimary }}>
                      {usage.todayRequests} <span style={{ fontWeight: 500, color: colors.textMuted }}>/ {usage.maxRequests} requests</span>
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ width: "100%", height: "8px", borderRadius: "99px", backgroundColor: isDarkMode ? "#1A1B1E" : "#DDD9D0", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${usagePercentage}%`,
                        height: "100%",
                        borderRadius: "99px",
                        backgroundColor: usageColor,
                        transition: "width 0.4s cubic-bezier(0.4, 0, 0.2, 1)"
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: colors.textMuted }}>
                    <span>Resets every day at 12:00 AM UTC</span>
                    <span>{100 - usage.todayRequests} requests remaining</span>
                  </div>
                </>
              )}
              {/* TODO: Implement real token-based token count inside `ai_usage` table to replace request counts */}
            </div>
          </div>

          {/* ───────────────── INTEGRATIONS ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.textMuted, opacity: 0.6, marginBottom: "12px" }}>
              Integrations
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px" }}>
              
              {/* Gmail Card */}
              <div
                style={{
                  borderRadius: "16px",
                  border: `1px solid ${colors.cardBorder}`,
                  backgroundColor: colors.cardBg,
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", backgroundColor: "rgba(220, 53, 69, 0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Mail size={16} style={{ color: "#EA4335" }} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: "14px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 2px 0" }}>Gmail</h4>
                      <p style={{ fontSize: "11px", color: colors.textMuted, margin: 0 }}>Sync email indexes</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11px", fontWeight: 600, color: gmailConnected ? colors.success : colors.textMuted }}>
                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: gmailConnected ? colors.success : colors.textMuted }} />
                    {gmailConnected ? "Connected" : "Disconnected"}
                  </div>
                </div>

                {gmailConnected ? (
                  <button
                    onClick={() => handleDisconnect("gmail")}
                    disabled={disconnectingId === "gmail"}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "8px",
                      backgroundColor: "transparent",
                      border: `1px solid ${colors.danger}`,
                      color: colors.danger,
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      transition: "background 150ms"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.dangerBg}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  >
                    {disconnectingId === "gmail" ? (
                      <>
                        <Loader2 size={12} className="animate-spin" /> Disconnecting...
                      </>
                    ) : (
                      "Disconnect"
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => handleConnect("gmail")}
                    disabled={connectingId === "gmail"}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "8px",
                      backgroundColor: colors.accent,
                      border: "none",
                      color: "#FFFFFF",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      transition: "opacity 150ms"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = "0.9"}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
                  >
                    {connectingId === "gmail" ? (
                      <>
                        <Loader2 size={12} className="animate-spin" /> Connecting...
                      </>
                    ) : (
                      "Connect Gmail"
                    )}
                  </button>
                )}
              </div>

              {/* Google Calendar Card */}
              <div
                style={{
                  borderRadius: "16px",
                  border: `1px solid ${colors.cardBorder}`,
                  backgroundColor: colors.cardBg,
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", backgroundColor: "rgba(66, 133, 244, 0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Calendar size={16} style={{ color: "#4285F4" }} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: "14px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 2px 0" }}>Calendar</h4>
                      <p style={{ fontSize: "11px", color: colors.textMuted, margin: 0 }}>Sync calendar logs</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11px", fontWeight: 600, color: calendarConnected ? colors.success : colors.textMuted }}>
                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: calendarConnected ? colors.success : colors.textMuted }} />
                    {calendarConnected ? "Connected" : "Disconnected"}
                  </div>
                </div>

                {calendarConnected ? (
                  <button
                    onClick={() => handleDisconnect("google_calendar")}
                    disabled={disconnectingId === "google_calendar"}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "8px",
                      backgroundColor: "transparent",
                      border: `1px solid ${colors.danger}`,
                      color: colors.danger,
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      transition: "background 150ms"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.dangerBg}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  >
                    {disconnectingId === "google_calendar" ? (
                      <>
                        <Loader2 size={12} className="animate-spin" /> Disconnecting...
                      </>
                    ) : (
                      "Disconnect"
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => handleConnect("google_calendar")}
                    disabled={connectingId === "google_calendar"}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "8px",
                      backgroundColor: colors.accent,
                      border: "none",
                      color: "#FFFFFF",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      transition: "opacity 150ms"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = "0.9"}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
                  >
                    {connectingId === "google_calendar" ? (
                      <>
                        <Loader2 size={12} className="animate-spin" /> Connecting...
                      </>
                    ) : (
                      "Connect Calendar"
                    )}
                  </button>
                )}
              </div>

              {/* Notion Card - Disabled */}
              <div
                style={{
                  borderRadius: "16px",
                  border: `1px solid ${colors.cardBorder}`,
                  backgroundColor: colors.cardBg,
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                  opacity: 0.4
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", backgroundColor: colors.hoverBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: "14px", fontWeight: 800, color: colors.textPrimary }}>N</span>
                    </div>
                    <div>
                      <h4 style={{ fontSize: "14px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 2px 0" }}>Notion</h4>
                      <p style={{ fontSize: "11px", color: colors.textMuted, margin: 0 }}>Sync workspace bases</p>
                    </div>
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 700, color: colors.textMuted }}>Coming Soon</span>
                </div>
                <button disabled style={{ width: "100%", padding: "10px", borderRadius: "8px", backgroundColor: colors.hoverBg, border: "none", color: colors.textMuted, fontSize: "12px", fontWeight: 600, cursor: "not-allowed" }}>
                  Unavailable
                </button>
              </div>

              {/* Slack Card - Disabled */}
              <div
                style={{
                  borderRadius: "16px",
                  border: `1px solid ${colors.cardBorder}`,
                  backgroundColor: colors.cardBg,
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                  opacity: 0.4
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", backgroundColor: colors.hoverBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: "14px", fontWeight: 800, color: colors.textPrimary }}>S</span>
                    </div>
                    <div>
                      <h4 style={{ fontSize: "14px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 2px 0" }}>Slack</h4>
                      <p style={{ fontSize: "11px", color: colors.textMuted, margin: 0 }}>Sync message logs</p>
                    </div>
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 700, color: colors.textMuted }}>Coming Soon</span>
                </div>
                <button disabled style={{ width: "100%", padding: "10px", borderRadius: "8px", backgroundColor: colors.hoverBg, border: "none", color: colors.textMuted, fontSize: "12px", fontWeight: 600, cursor: "not-allowed" }}>
                  Unavailable
                </button>
              </div>

            </div>
          </div>

          {/* ───────────────── BILLING ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.textMuted, opacity: 0.6, marginBottom: "12px" }}>
              Billing
            </div>

            <div
              style={{
                borderRadius: "16px",
                border: `1px solid ${colors.cardBorder}`,
                backgroundColor: colors.cardBg,
                padding: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "8px", backgroundColor: isPro ? "rgba(249, 115, 22, 0.12)" : colors.hoverBg, color: isPro ? colors.accent : colors.textMuted, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CreditCard size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: "14px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 2px 0" }}>
                    {isPro ? "Engram Pro Tier" : "Free Tier"}
                  </h4>
                  <p style={{ fontSize: "12px", color: colors.textMuted, margin: 0 }}>
                    {isPro ? "Unlimited responses, custom models, and priority RAG." : "100 credits per day, standard model speed."}
                  </p>
                </div>
              </div>

              {isPro ? (
                <div style={{ fontSize: "13px", fontWeight: 600, color: colors.success }}>
                  Active Subscription
                </div>
              ) : (
                <button
                  onClick={() => router.push("/#pricing")}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    backgroundColor: "transparent",
                    border: `1px solid ${colors.accent}`,
                    color: colors.accent,
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 150ms ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = colors.accent;
                    e.currentTarget.style.color = "#FFFFFF";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = colors.accent;
                  }}
                >
                  Upgrade to Pro
                </button>
              )}
            </div>
          </div>

          {/* ───────────────── PRIVACY & DATA ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.textMuted, opacity: 0.6, marginBottom: "12px" }}>
              Privacy & Data
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              
              {/* Data Sources Stats */}
              <div
                style={{
                  borderRadius: "16px",
                  border: `1px solid ${colors.cardBorder}`,
                  backgroundColor: colors.cardBg,
                  padding: "20px"
                }}
              >
                <h4 style={{ fontSize: "13px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 12px 0", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Data Sources Indexed
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
                  <div style={{ padding: "12px", borderRadius: "8px", backgroundColor: isDarkMode ? "rgba(255,255,255,0.02)" : "#FFF", border: `1px solid ${colors.cardBorder}`, textAlign: "center" }}>
                    <div style={{ fontSize: "20px", fontWeight: 800, color: colors.textPrimary }}>{stats.emailsCount.toLocaleString()}</div>
                    <div style={{ fontSize: "11px", color: colors.textMuted, marginTop: "2px" }}>Emails Indexed</div>
                  </div>
                  <div style={{ padding: "12px", borderRadius: "8px", backgroundColor: isDarkMode ? "rgba(255,255,255,0.02)" : "#FFF", border: `1px solid ${colors.cardBorder}`, textAlign: "center" }}>
                    <div style={{ fontSize: "20px", fontWeight: 800, color: colors.textPrimary }}>{stats.meetingsCount.toLocaleString()}</div>
                    <div style={{ fontSize: "11px", color: colors.textMuted, marginTop: "2px" }}>Meetings Logged</div>
                  </div>
                  <div style={{ padding: "12px", borderRadius: "8px", backgroundColor: isDarkMode ? "rgba(255,255,255,0.02)" : "#FFF", border: `1px solid ${colors.cardBorder}`, textAlign: "center" }}>
                    <div style={{ fontSize: "20px", fontWeight: 800, color: colors.textPrimary }}>{stats.documentsCount.toLocaleString()}</div>
                    <div style={{ fontSize: "11px", color: colors.textMuted, marginTop: "2px" }}>Calendar Events</div>
                  </div>
                </div>
              </div>

              {/* Data Export Row */}
              <div
                style={{
                  borderRadius: "16px",
                  border: `1px solid ${colors.cardBorder}`,
                  backgroundColor: colors.cardBg,
                  padding: "20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}
              >
                <div>
                  <h4 style={{ fontSize: "14px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 2px 0" }}>Export Workspace Data</h4>
                  <p style={{ fontSize: "12px", color: colors.textMuted, margin: 0 }}>Download everything Engram knows about you.</p>
                </div>
                <button
                  onClick={handleExportData}
                  disabled={isExporting}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    backgroundColor: colors.accent,
                    border: "none",
                    color: "#FFFFFF",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = "0.9"}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
                >
                  {isExporting ? (
                    <>
                      <Loader2 size={12} className="animate-spin" /> Exporting...
                    </>
                  ) : (
                    <>
                      <Download size={13} /> Export JSON
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>

          {/* ───────────────── KEYBOARD SHORTCUTS ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.textMuted, opacity: 0.6, marginBottom: "12px" }}>
              General
            </div>

            <div
              style={{
                borderRadius: "16px",
                border: `1px solid ${colors.cardBorder}`,
                backgroundColor: colors.cardBg,
                padding: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "8px", backgroundColor: colors.hoverBg, color: colors.textPrimary, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Keyboard size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: "14px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 2px 0" }}>Keyboard Shortcuts</h4>
                  <p style={{ fontSize: "12px", color: colors.textMuted, margin: 0 }}>View global hotkeys for power usage.</p>
                </div>
              </div>
              <button
                onClick={() => setIsShortcutsOpen(true)}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  backgroundColor: "transparent",
                  border: `1px solid ${colors.cardBorder}`,
                  color: colors.textPrimary,
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "background 150ms"
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hoverBg}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
              >
                View Shortcuts
              </button>
            </div>
          </div>

          {/* ───────────────── SESSION ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.textMuted, opacity: 0.6, marginBottom: "12px" }}>
              Session
            </div>

            <div
              style={{
                borderRadius: "16px",
                border: `1px solid ${colors.cardBorder}`,
                backgroundColor: colors.cardBg,
                padding: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "8px", backgroundColor: colors.hoverBg, color: colors.textMuted, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <LogOut size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: "14px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 2px 0" }}>Sign Out</h4>
                  <p style={{ fontSize: "12px", color: colors.textMuted, margin: 0 }}>End your current Engram session.</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  backgroundColor: "transparent",
                  border: `1px solid ${colors.cardBorder}`,
                  color: colors.textMuted,
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDarkMode ? "rgba(239, 68, 68, 0.1)" : "rgba(220,38,38,0.05)";
                  e.currentTarget.style.borderColor = colors.danger;
                  e.currentTarget.style.color = colors.danger;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.borderColor = colors.cardBorder;
                  e.currentTarget.style.color = colors.textMuted;
                }}
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* ───────────────── DANGER ZONE ───────────────── */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: colors.danger, opacity: 0.8, marginBottom: "12px" }}>
              Danger Zone
            </div>

            <div
              style={{
                borderRadius: "16px",
                border: `2px solid ${colors.danger}`,
                backgroundColor: colors.cardBg,
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                gap: "16px"
              }}
            >
              <div style={{ display: "flex", gap: "12px", alignItems: "start" }}>
                <AlertTriangle size={20} style={{ color: colors.danger, flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <h4 style={{ fontSize: "15px", fontWeight: 700, color: colors.textPrimary, margin: "0 0 4px 0" }}>Permanently Delete Account</h4>
                  <p style={{ fontSize: "13px", color: colors.textMuted, margin: 0, lineHeight: 1.5 }}>
                    This action is irreversible. Deleting your account will wipe all workspace configurations, local caches (emails, meetings, contacts), and long-term vector memories in Qdrant.
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  onClick={() => setIsDeleteAccountOpen(true)}
                  style={{
                    padding: "10px 20px",
                    borderRadius: "8px",
                    backgroundColor: colors.danger,
                    border: "none",
                    color: "#FFFFFF",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "opacity 150ms ease"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = "0.9"}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ──────────────────────────────────────────────────────── */}
      {/* 🔮 MODAL 1: MEMORY VIEWER */}
      {/* ──────────────────────────────────────────────────────── */}
      {isMemoryOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)",
            WebkitBackdropFilter: "blur(4px)"
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "580px",
              maxHeight: "80vh",
              borderRadius: "20px",
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.cardBorder}`,
              boxShadow: `0 20px 25px -5px ${colors.shadow}`,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden"
            }}
          >
            {/* Modal Header */}
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${colors.cardBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Brain size={18} style={{ color: colors.accent }} />
                <h3 style={{ fontSize: "16px", fontWeight: 700, color: colors.textPrimary, margin: 0 }}>Memory Bank</h3>
              </div>
              <button
                onClick={() => {
                  setIsMemoryOpen(false);
                  setShowWipeConfirmation(false);
                }}
                style={{ background: "none", border: "none", color: colors.textMuted, cursor: "pointer", fontSize: "20px" }}
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ flex: 1, overflowY: "auto", padding: "24px" }} className="custom-scrollbar">
              {showWipeConfirmation ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", textAlign: "center", padding: "20px 0" }}>
                  <div style={{ margin: "0 auto", width: "48px", height: "48px", borderRadius: "50%", backgroundColor: colors.dangerBg, color: colors.danger, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <AlertTriangle size={24} />
                  </div>
                  <h4 style={{ fontSize: "16px", fontWeight: 700, color: colors.textPrimary, margin: 0 }}>Clear All Vector Memories?</h4>
                  <p style={{ fontSize: "13px", color: colors.textMuted, margin: 0, lineHeight: 1.5 }}>
                    This will erase all learned associations, preferences, and indexed communications from Qdrant. This action cannot be undone.
                  </p>
                  <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "8px" }}>
                    <button
                      onClick={() => setShowWipeConfirmation(false)}
                      style={{ padding: "8px 16px", borderRadius: "8px", backgroundColor: colors.hoverBg, border: `1px solid ${colors.cardBorder}`, color: colors.textPrimary, fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleWipeAllMemories}
                      disabled={isWipingAllMemories}
                      style={{ padding: "8px 16px", borderRadius: "8px", backgroundColor: colors.danger, border: "none", color: "#FFF", fontSize: "12px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
                    >
                      {isWipingAllMemories ? <Loader2 size={12} className="animate-spin" /> : null}
                      Confirm Wipe
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Actions Row */}
                  {memories.length > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                      <span style={{ fontSize: "12px", color: colors.textMuted }}>{memories.length} memory chunks stored</span>
                      <button
                        onClick={() => setShowWipeConfirmation(true)}
                        style={{ background: "none", border: "none", color: colors.danger, fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
                      >
                        Wipe All Memories
                      </button>
                    </div>
                  )}

                  {loadingMemories ? (
                    // Loading skeleton
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {[1, 2, 3].map((i) => (
                        <div key={i} style={{ padding: "16px", borderRadius: "12px", backgroundColor: colors.hoverBg, border: `1px solid ${colors.cardBorder}`, display: "flex", flexDirection: "column", gap: "8px", opacity: 0.6 }}>
                          <div style={{ width: "40%", height: "14px", borderRadius: "4px", backgroundColor: isDarkMode ? "#333" : "#DDD" }} />
                          <div style={{ width: "90%", height: "12px", borderRadius: "4px", backgroundColor: isDarkMode ? "#333" : "#DDD" }} />
                          <div style={{ width: "60%", height: "12px", borderRadius: "4px", backgroundColor: isDarkMode ? "#333" : "#DDD" }} />
                        </div>
                      ))}
                    </div>
                  ) : memories.length === 0 ? (
                    // Empty state
                    <div style={{ textAlign: "center", padding: "40px 20px", display: "flex", flexDirection: "column", gap: "12px", alignItems: "center" }}>
                      <Brain size={36} style={{ strokeWidth: 1.5, opacity: 0.4 }} />
                      <h4 style={{ fontSize: "14px", fontWeight: 600, color: colors.textPrimary, margin: 0 }}>No Memories Recorded</h4>
                      <p style={{ fontSize: "12px", color: colors.textMuted, margin: 0, maxWidth: "260px", lineHeight: 1.5 }}>
                        Once you start chatting with the agent or indexing integrations, memories will appear here.
                      </p>
                    </div>
                  ) : (
                    // Memory list
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {memories.map((m) => (
                        <div
                          key={m.id}
                          style={{
                            padding: "16px",
                            borderRadius: "12px",
                            backgroundColor: isDarkMode ? "rgba(0,0,0,0.15)" : "#FFF",
                            border: `1px solid ${colors.cardBorder}`,
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                            position: "relative"
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 700, color: colors.accent }}>
                              <span>🧠 {m.type.toUpperCase()}</span>
                              <span style={{ fontSize: "10px", fontWeight: 500, padding: "1px 5px", borderRadius: "4px", backgroundColor: colors.hoverBg, color: colors.textMuted }}>
                                {m.source}
                              </span>
                            </div>
                            <button
                              onClick={() => handleDeleteMemory(m.id)}
                              disabled={deletingMemoryId === m.id}
                              style={{ background: "none", border: "none", color: colors.textMuted, cursor: "pointer" }}
                              onMouseEnter={(e) => e.currentTarget.style.color = colors.danger}
                              onMouseLeave={(e) => e.currentTarget.style.color = colors.textMuted}
                            >
                              {deletingMemoryId === m.id ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <Trash2 size={13} />
                              )}
                            </button>
                          </div>
                          
                          <p style={{ fontSize: "13px", color: colors.textPrimary, margin: 0, lineHeight: 1.5, wordBreak: "break-word" }}>
                            {m.content}
                          </p>

                          <div style={{ fontSize: "10px", color: colors.textMuted, marginTop: "4px" }}>
                            Created: {new Date(m.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div style={{ padding: "16px 24px", borderTop: `1px solid ${colors.cardBorder}`, display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => {
                  setIsMemoryOpen(false);
                  setShowWipeConfirmation(false);
                }}
                style={{ padding: "8px 16px", borderRadius: "8px", backgroundColor: colors.accent, border: "none", color: "#FFF", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* 🔮 MODAL 2: KEYBOARD SHORTCUTS */}
      {/* ──────────────────────────────────────────────────────── */}
      {isShortcutsOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)",
            WebkitBackdropFilter: "blur(4px)"
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "420px",
              borderRadius: "20px",
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.cardBorder}`,
              boxShadow: `0 20px 25px -5px ${colors.shadow}`,
              overflow: "hidden"
            }}
          >
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${colors.cardBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Keyboard size={18} style={{ color: colors.accent }} />
                <h3 style={{ fontSize: "16px", fontWeight: 700, color: colors.textPrimary, margin: 0 }}>Shortcuts</h3>
              </div>
              <button onClick={() => setIsShortcutsOpen(false)} style={{ background: "none", border: "none", color: colors.textMuted, cursor: "pointer", fontSize: "20px" }}>
                &times;
              </button>
            </div>

            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", color: colors.textPrimary }}>Create new chat / Reset</span>
                <div style={{ display: "flex", gap: "4px" }}>
                  <kbd style={{ padding: "4px 8px", borderRadius: "6px", backgroundColor: colors.inputBg, border: `1px solid ${colors.cardBorder}`, fontSize: "11px", fontWeight: 700, color: colors.textPrimary, boxShadow: "0 1px 1px rgba(0,0,0,0.2)" }}>Esc</kbd>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", color: colors.textPrimary }}>Focus prompt input</span>
                <div style={{ display: "flex", gap: "4px" }}>
                  <kbd style={{ padding: "4px 8px", borderRadius: "6px", backgroundColor: colors.inputBg, border: `1px solid ${colors.cardBorder}`, fontSize: "11px", fontWeight: 700, color: colors.textPrimary, boxShadow: "0 1px 1px rgba(0,0,0,0.2)" }}>/</kbd>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", color: colors.textPrimary }}>Compose email draft</span>
                <div style={{ display: "flex", gap: "4px" }}>
                  <kbd style={{ padding: "4px 8px", borderRadius: "6px", backgroundColor: colors.inputBg, border: `1px solid ${colors.cardBorder}`, fontSize: "11px", fontWeight: 700, color: colors.textPrimary, boxShadow: "0 1px 1px rgba(0,0,0,0.2)" }}>C</kbd>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", color: colors.textPrimary }}>Archive focused email</span>
                <div style={{ display: "flex", gap: "4px" }}>
                  <kbd style={{ padding: "4px 8px", borderRadius: "6px", backgroundColor: colors.inputBg, border: `1px solid ${colors.cardBorder}`, fontSize: "11px", fontWeight: 700, color: colors.textPrimary, boxShadow: "0 1px 1px rgba(0,0,0,0.2)" }}>E</kbd>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", color: colors.textPrimary }}>Snooze focused email</span>
                <div style={{ display: "flex", gap: "4px" }}>
                  <kbd style={{ padding: "4px 8px", borderRadius: "6px", backgroundColor: colors.inputBg, border: `1px solid ${colors.cardBorder}`, fontSize: "11px", fontWeight: 700, color: colors.textPrimary, boxShadow: "0 1px 1px rgba(0,0,0,0.2)" }}>S</kbd>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", color: colors.textPrimary }}>Go to Inbox</span>
                <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                  <kbd style={{ padding: "4px 8px", borderRadius: "6px", backgroundColor: colors.inputBg, border: `1px solid ${colors.cardBorder}`, fontSize: "11px", fontWeight: 700, color: colors.textPrimary, boxShadow: "0 1px 1px rgba(0,0,0,0.2)" }}>G</kbd>
                  <span style={{ fontSize: "10px", color: colors.textMuted }}>then</span>
                  <kbd style={{ padding: "4px 8px", borderRadius: "6px", backgroundColor: colors.inputBg, border: `1px solid ${colors.cardBorder}`, fontSize: "11px", fontWeight: 700, color: colors.textPrimary, boxShadow: "0 1px 1px rgba(0,0,0,0.2)" }}>I</kbd>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", color: colors.textPrimary }}>Command Palette</span>
                <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                  <kbd style={{ padding: "4px 8px", borderRadius: "6px", backgroundColor: colors.inputBg, border: `1px solid ${colors.cardBorder}`, fontSize: "11px", fontWeight: 700, color: colors.textPrimary, boxShadow: "0 1px 1px rgba(0,0,0,0.2)" }}>Ctrl</kbd>
                  <span style={{ fontSize: "10px", color: colors.textMuted }}>+</span>
                  <kbd style={{ padding: "4px 8px", borderRadius: "6px", backgroundColor: colors.inputBg, border: `1px solid ${colors.cardBorder}`, fontSize: "11px", fontWeight: 700, color: colors.textPrimary, boxShadow: "0 1px 1px rgba(0,0,0,0.2)" }}>K</kbd>
                </div>
              </div>

            </div>

            <div style={{ padding: "16px 24px", borderTop: `1px solid ${colors.cardBorder}`, display: "flex", justifyContent: "flex-end" }}>
              <button onClick={() => setIsShortcutsOpen(false)} style={{ padding: "8px 16px", borderRadius: "8px", backgroundColor: colors.accent, border: "none", color: "#FFF", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* 🔮 MODAL 3: ACCOUNT DELETION CONFIRMATION */}
      {/* ──────────────────────────────────────────────────────── */}
      {isDeleteAccountOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)",
            WebkitBackdropFilter: "blur(4px)"
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "460px",
              borderRadius: "20px",
              backgroundColor: colors.cardBg,
              border: `2px solid ${colors.danger}`,
              boxShadow: `0 20px 25px -5px ${colors.shadow}`,
              overflow: "hidden"
            }}
          >
            {/* Modal Header */}
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${colors.cardBorder}`, display: "flex", alignItems: "center", gap: "10px" }}>
              <AlertTriangle size={20} style={{ color: colors.danger }} />
              <h3 style={{ fontSize: "16px", fontWeight: 800, color: colors.textPrimary, margin: 0 }}>Teardown Identity?</h3>
            </div>

            {/* Modal Body */}
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
              <p style={{ fontSize: "13px", color: colors.textPrimary, margin: 0, lineHeight: 1.5 }}>
                This is a fully destructive action. Please confirm you want to proceed.
              </p>
              
              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: "8px",
                  backgroundColor: colors.dangerBg,
                  fontSize: "12px",
                  color: colors.danger,
                  lineHeight: 1.5,
                  fontWeight: 600
                }}
              >
                All your stored vector memories, indexed emails, meeting action items, and configurations will be permanently erased.
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label htmlFor="confirm-delete-input" style={{ fontSize: "12px", fontWeight: 700, color: colors.textMuted }}>
                  Type <span style={{ color: colors.danger }}>DELETE</span> to confirm account deletion
                </label>
                <input
                  id="confirm-delete-input"
                  type="text"
                  placeholder="Type DELETE"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  style={{
                    width: "100%",
                    height: "42px",
                    borderRadius: "8px",
                    border: `1px solid ${deleteConfirmText === "DELETE" ? colors.danger : colors.cardBorder}`,
                    backgroundColor: colors.inputBg,
                    color: colors.textPrimary,
                    padding: "0 12px",
                    fontSize: "13px",
                    fontWeight: 600,
                    outline: "none"
                  }}
                />
              </div>

            </div>

            {/* Modal Footer */}
            <div style={{ padding: "16px 24px", borderTop: `1px solid ${colors.cardBorder}`, display: "flex", justifyContent: "flex-end", gap: "12px" }}>
              <button
                onClick={() => {
                  setIsDeleteAccountOpen(false);
                  setDeleteConfirmText("");
                }}
                disabled={isDeletingAccount}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  backgroundColor: "transparent",
                  border: `1px solid ${colors.cardBorder}`,
                  color: colors.textPrimary,
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== "DELETE" || isDeletingAccount}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  backgroundColor: colors.danger,
                  border: "none",
                  color: "#FFFFFF",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: deleteConfirmText !== "DELETE" || isDeletingAccount ? "not-allowed" : "pointer",
                  opacity: deleteConfirmText !== "DELETE" || isDeletingAccount ? 0.5 : 1,
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                {isDeletingAccount ? (
                  <>
                    <Loader2 size={12} className="animate-spin" /> Deleting...
                  </>
                ) : (
                  "Delete Account"
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
