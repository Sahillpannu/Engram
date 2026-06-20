"use client";

import React, { createContext, useContext, useState, useEffect, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Sidebar from "@/components/dashboard/Sidebar";
import type { ActiveNav } from "@/components/dashboard/types";
import { Menu } from "lucide-react";

interface DashboardContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
  userName: string;
  userEmail: string;
  userInitials: string;
  isMobile: boolean;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [userName, setUserName] = useState("Sarah Mitchell");
  const [userInitials, setUserInitials] = useState("SM");
  const [userEmail, setUserEmail] = useState("sarah@engram.ai");
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(1200);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setWindowWidth(window.innerWidth);
      const handleResize = () => setWindowWidth(window.innerWidth);
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  const isMobile = windowWidth < 768;

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      // Keep cookie in sync so middleware-protected API routes continue to work
      // even after browser/tab lifecycle events.
      document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Lax`;

      try {
        const res = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            const name = data.user.name || data.user.email.split("@")[0];
            setUserName(name);
            setUserEmail(data.user.email);
            // Get Initials
            const parts = name.trim().split(/\s+/);
            const initials = parts.length >= 2
              ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
              : name.slice(0, 2).toUpperCase();
            setUserInitials(initials);
          }
        }
      } catch (err) {
        console.error("Layout auth check error:", err);
      }
    };

    fetchProfile();
  }, [router]);

  // Determine activeNav from pathname and searchParams
  let activeNav: ActiveNav = "inbox";
  if (pathname.includes("/dashboard/settings")) {
    activeNav = "settings";
  } else {
    const navParam = searchParams.get("nav");
    if (navParam) {
      activeNav = navParam as ActiveNav;
    } else {
      const workspaceParam = searchParams.get("workspace");
      if (workspaceParam === "calendar") {
        activeNav = "calendar";
      }
    }
  }

  const handleNavClick = (id: ActiveNav) => {
    setIsSidebarOpen(false);
    if (id === "settings") {
      router.push("/dashboard/settings");
    } else if (id === "inbox") {
      router.push("/dashboard?workspace=inbox");
    } else if (id === "calendar") {
      router.push("/dashboard?workspace=calendar");
    } else {
      router.push(`/dashboard?nav=${id}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/login");
  };

  const sidebarBaseWidth = 220;

  return (
    <DashboardContext.Provider
      value={{
        isDarkMode,
        toggleTheme: () => setIsDarkMode((prev) => !prev),
        userName,
        userEmail,
        userInitials,
        isMobile
      }}
    >
      <div
        className={!isDarkMode ? "dashboard-light-mode" : ""}
        style={{
          display: "flex",
          width: "100vw",
          height: "100vh",
          backgroundColor: isDarkMode ? "#0F1115" : "#F7F5F0",
          fontFamily: "Inter, system-ui, sans-serif",
          overflow: "hidden",
          color: isDarkMode ? "#F8FAFC" : "#111827"
        }}
      >
        {/* Mobile Sidebar Backdrop */}
        {isMobile && isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              backgroundColor: "rgba(0, 0, 0, 0.2)",
              zIndex: 45,
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)"
            }}
          />
        )}

        {/* 1. Left Consolidated Sidebar */}
        <div
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            height: "100vh",
            width: `${sidebarBaseWidth}px`,
            zIndex: 50,
            transform: isMobile ? (isSidebarOpen ? "translateX(0)" : "translateX(-100%)") : "none",
            transition: isMobile ? "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)" : "width 0.2s ease",
            overflow: "hidden",
            backgroundColor: isDarkMode ? "#101216" : "#F7F5F0",
            borderRight: `1px solid ${isDarkMode ? "#2A2F37" : "#DDD9D0"}`
          }}
        >
          <Sidebar
            isMobile={isMobile}
            isDarkMode={isDarkMode}
            activeNav={activeNav}
            setActiveNav={handleNavClick}
            onToggleTheme={() => setIsDarkMode((prev) => !prev)}
            onLogout={handleLogout}
            userName={userName}
            userInitials={userInitials}
            userEmail={userEmail}
          />
        </div>

        {/* Mobile Menu Trigger */}
        {isMobile && (
          <button
            onClick={() => setIsSidebarOpen(true)}
            style={{
              position: "fixed",
              top: "16px",
              left: "16px",
              zIndex: 30,
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              backgroundColor: isDarkMode ? "#171A20" : "#F7F5F0",
              border: `1px solid ${isDarkMode ? "#2A2F37" : "#DDD9D0"}`,
              color: isDarkMode ? "#F8FAFC" : "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer"
            }}
          >
            <Menu size={18} />
          </button>
        )}

        {/* Main Content Area */}
        <div
          style={{
            marginLeft: isMobile ? 0 : `${sidebarBaseWidth}px`,
            flex: 1,
            height: "100vh",
            position: "relative",
            overflow: "hidden"
          }}
        >
          {children}
        </div>
      </div>
    </DashboardContext.Provider>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div>Loading dashboard...</div>}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}
