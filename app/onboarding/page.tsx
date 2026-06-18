"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"

export default function OnboardingPage() {
  const router = useRouter()
  const [gmailConnected, setGmailConnected] = useState(false)
  const [calendarConnected, setCalendarConnected] = useState(false)
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const [connectError, setConnectError] = useState("")

  const [userId, setUserId] = useState<string | null>(null)

  // Fetch profile to resolve userId and check local storage onboarding completion
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }

    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => {
        if (data.user?.id) {
          setUserId(data.user.id)
          const hasCompletedOnboarding = localStorage.getItem(`onboarding_complete_${data.user.id}`)
          if (hasCompletedOnboarding) {
            router.push("/dashboard")
          }
        }
      })
      .catch(err => console.error("Failed to fetch user profile:", err))
  }, [router])

  const redirectToDashboard = useCallback(
    async (resolvedUserId?: string | null) => {
      const token = localStorage.getItem("token")
      if (!token) return

      let id = resolvedUserId ?? userId
      if (!id) {
        try {
          const meRes = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          })
          const meData = await meRes.json()
          id = meData.user?.id ?? null
        } catch {
          return
        }
      }

      if (id) {
        localStorage.setItem(`onboarding_complete_${id}`, "true")
      }
      router.push("/dashboard")
    },
    [router, userId]
  )

  const checkStatus = useCallback(async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("/api/integrations/status", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      const data = await res.json()
      const gmail = !!data.gmail
      const calendar = !!data.googlecalendar
      setGmailConnected(gmail)
      setCalendarConnected(calendar)

      // Credentials already configured — skip onboarding unless returning from OAuth
      const params = new URLSearchParams(window.location.search)
      if (gmail && calendar && params.get("connected") !== "google") {
        await redirectToDashboard()
      }
    } catch {
      // silently fail — status defaults to false
    } finally {
      setLoading(false)
    }
  }, [redirectToDashboard])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const justConnected = params.get("connected")
    const oauthError = params.get("error")

    if (oauthError) {
      setConnectError(`Google OAuth error: ${oauthError.replace(/_/g, " ")}`)
    }

    checkStatus()
    if (justConnected === "google") {
      // Recheck after Corsair settles, then auto-redirect to dashboard
      setTimeout(async () => {
        await checkStatus()
        // Mark onboarding complete and go to dashboard
        const token = localStorage.getItem("token")
        if (token) {
          const res = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
          const data = await res.json()
          if (data.user?.id) {
            localStorage.setItem(`onboarding_complete_${data.user.id}`, "true")
          }
        }
        router.push("/dashboard")
      }, 2500)
    }
  }, [checkStatus, router])

  const handleConnect = async () => {
    setConnecting(true)
    setConnectError("")
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("/api/integrations/gmail/connect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })
      const data = await res.json()
      if (res.status === 409 && data.alreadyConnected) {
        await checkStatus()
        return
      }
      // Support both authUrl (new Google OAuth flow) and connectUrl (Corsair flow)
      const redirectUrl = data.authUrl || data.connectUrl
      if (redirectUrl) {
        window.location.href = redirectUrl
      } else {
        setConnectError(data.error || "Could not generate connect link. Please try again.")
        setConnecting(false)
      }
    } catch {
      setConnectError("Network error. Please try again.")
      setConnecting(false)
    }
  }

  const handleContinue = () => {
    if (userId) {
      localStorage.setItem(`onboarding_complete_${userId}`, "true")
    }
    router.push("/dashboard")
  }

  const bothConnected = gmailConnected && calendarConnected
  const anyConnected = gmailConnected || calendarConnected

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0A0A0B 0%, #111318 50%, #0D0F12 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      fontFamily: "Inter, system-ui, sans-serif",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background glow effects */}
      <div style={{
        position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)",
        width: "800px", height: "400px",
        background: "radial-gradient(ellipse, rgba(16,185,129,0.06) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", bottom: "10%", right: "15%",
        width: "400px", height: "400px",
        background: "radial-gradient(circle, rgba(16,185,129,0.04) 0%, transparent 60%)",
        pointerEvents: "none",
      }} />

      <div style={{ width: "100%", maxWidth: "520px", position: "relative", zIndex: 1 }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "10px",
            marginBottom: "24px",
          }}>
            <div style={{
              width: "40px", height: "40px", borderRadius: "10px",
              background: "linear-gradient(135deg, #10B981, #34D399)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "20px",
            }}>⚡</div>
            <span style={{
              fontSize: "22px", fontWeight: 800, color: "#10B981",
              letterSpacing: "-0.5px",
            }}>ENGRAM AI</span>
          </div>

          <h1 style={{
            fontSize: "32px", fontWeight: 700, color: "#F8FAFC",
            marginBottom: "10px", lineHeight: 1.2,
          }}>
            Connect your workspace
          </h1>
          <p style={{
            color: "#6B7280", fontSize: "15px", lineHeight: 1.6,
          }}>
            Give Engram access to your Gmail and Calendar so it can read your
            emails, draft replies, and help you stay on top of your day.
          </p>
        </div>

        {/* Step indicator */}
        <div style={{
          display: "flex", alignItems: "center", gap: "12px",
          marginBottom: "28px", padding: "14px 18px",
          background: "rgba(16,185,129,0.06)",
          border: "1px solid rgba(16,185,129,0.15)",
          borderRadius: "12px",
        }}>
          <div style={{
            width: "32px", height: "32px", borderRadius: "50%",
            background: anyConnected ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.05)",
            border: anyConnected ? "1px solid #10B981" : "1px solid rgba(255,255,255,0.1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "14px", flexShrink: 0,
          }}>
            {anyConnected ? "✓" : "1"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#F8FAFC" }}>
              Connect Google Account
            </div>
            <div style={{ fontSize: "12px", color: "#6B7280", marginTop: "2px" }}>
              {gmailConnected && calendarConnected
                ? "Gmail & Calendar connected"
                : gmailConnected
                ? "Gmail connected — Calendar pending"
                : "Required to unlock Engram"}
            </div>
          </div>
          {loading ? (
            <div style={{
              width: "18px", height: "18px", borderRadius: "50%",
              border: "2px solid rgba(16,185,129,0.3)",
              borderTopColor: "#10B981",
              animation: "spin 0.8s linear infinite",
            }} />
          ) : bothConnected ? (
            <span style={{
              background: "rgba(16,185,129,0.15)", color: "#10B981",
              fontSize: "11px", fontWeight: 600, padding: "4px 10px",
              borderRadius: "20px", border: "1px solid rgba(16,185,129,0.3)",
            }}>Connected ✓</span>
          ) : null}
        </div>

        {/* Main Integration Card */}
        <div style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "16px",
          padding: "28px",
          marginBottom: "16px",
        }}>
          {/* Google Brand Header */}
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px" }}>
            {/* Google Logo */}
            <div style={{
              width: "48px", height: "48px", borderRadius: "12px",
              background: "#fff",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: "17px", fontWeight: 700, color: "#F8FAFC" }}>Google Workspace</div>
              <div style={{ fontSize: "13px", color: "#6B7280", marginTop: "2px" }}>Gmail + Google Calendar</div>
            </div>
          </div>

          {/* What gets connected */}
          <div style={{ marginBottom: "24px" }}>
            {[
              { icon: "📧", label: "Gmail", desc: "Read, summarize, and draft emails", done: gmailConnected },
              { icon: "📅", label: "Google Calendar", desc: "Schedule meetings and view events", done: calendarConnected },
            ].map(item => (
              <div key={item.label} style={{
                display: "flex", alignItems: "center", gap: "12px",
                padding: "10px 14px", borderRadius: "10px",
                background: item.done ? "rgba(16,185,129,0.06)" : "rgba(255,255,255,0.02)",
                border: item.done ? "1px solid rgba(16,185,129,0.15)" : "1px solid rgba(255,255,255,0.04)",
                marginBottom: "8px",
                transition: "all 0.3s ease",
              }}>
                <span style={{ fontSize: "20px" }}>{item.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: item.done ? "#10B981" : "#D1D5DB" }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: "11px", color: "#6B7280", marginTop: "1px" }}>{item.desc}</div>
                </div>
                {item.done && (
                  <span style={{ color: "#10B981", fontSize: "16px", fontWeight: 700 }}>✓</span>
                )}
              </div>
            ))}
          </div>

          {/* Connect Button */}
          {!bothConnected ? (
            <button
              id="onboarding-connect-google"
              onClick={handleConnect}
              disabled={connecting || loading}
              style={{
                width: "100%",
                background: connecting ? "rgba(16,185,129,0.3)" : "linear-gradient(135deg, #10B981, #059669)",
                color: "#fff",
                border: "none",
                padding: "14px 20px",
                borderRadius: "12px",
                fontSize: "15px",
                fontWeight: 700,
                cursor: (connecting || loading) ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                gap: "10px",
                transition: "all 0.2s ease",
                opacity: loading ? 0.6 : 1,
              }}
              onMouseEnter={(e) => {
                if (!connecting && !loading) e.currentTarget.style.transform = "translateY(-1px)"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)"
              }}
            >
              {connecting ? (
                <>
                  <div style={{
                    width: "16px", height: "16px", borderRadius: "50%",
                    border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff",
                    animation: "spin 0.8s linear infinite",
                  }} />
                  Redirecting to Google…
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="white"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="white"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="white"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="white"/>
                  </svg>
                  {gmailConnected ? "Reconnect to sync Calendar" : "Connect Google Account"}
                </>
              )}
            </button>
          ) : (
            <div style={{
              width: "100%", padding: "14px 20px", borderRadius: "12px",
              background: "rgba(16,185,129,0.1)",
              border: "1px solid rgba(16,185,129,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              gap: "10px",
              color: "#10B981", fontWeight: 700, fontSize: "15px",
            }}>
              ✓ Google Workspace Connected
            </div>
          )}

          {connectError && (
            <div style={{
              marginTop: "12px", padding: "10px 14px",
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "8px", color: "#F87171", fontSize: "13px", textAlign: "center",
            }}>
              {connectError}
            </div>
          )}
        </div>

        {/* Footer: Skip or Go to Dashboard */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 20px",
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: "12px",
        }}>
          <div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#D1D5DB" }}>
              {bothConnected ? "You're all set! 🎉" : "Ready to explore?"}
            </div>
            <div style={{ fontSize: "11px", color: "#6B7280", marginTop: "2px" }}>
              {bothConnected
                ? "Your workspace is connected and syncing."
                : "You can always connect later from Integrations."}
            </div>
          </div>
          <button
            id="onboarding-go-to-dashboard"
            onClick={handleContinue}
            style={{
              background: bothConnected
                ? "linear-gradient(135deg, #10B981, #059669)"
                : "rgba(255,255,255,0.06)",
              color: bothConnected ? "#fff" : "#9CA3AF",
              border: bothConnected ? "none" : "1px solid rgba(255,255,255,0.1)",
              padding: "10px 18px",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              if (bothConnected) e.currentTarget.style.transform = "translateY(-1px)"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)"
            }}
          >
            {bothConnected ? "Go to Dashboard →" : "Skip for now →"}
          </button>
        </div>

        {/* Privacy note */}
        <p style={{
          textAlign: "center", color: "#4B5563", fontSize: "11px",
          marginTop: "20px", lineHeight: 1.6,
        }}>
          🔒 Engram only reads your data — it never sends emails or events on your behalf without explicit instruction.
        </p>
      </div>

      {/* Spinner keyframe */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
