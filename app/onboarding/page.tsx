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
    <>
      <style>{`
        .onboarding-root {
          min-height: 100vh;
          display: flex;
          align-items: stretch;
          font-family: Inter, system-ui, sans-serif;
          background:
            radial-gradient(circle at top left, #fff8ee, #faf6f0 50%, #f3ece3 100%);
          color: #2b2118;
          position: relative;
          overflow: hidden;
          isolation: isolate;
        }

        .onboarding-root::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 0;
          background-image: url("/onboarding-washi-bg.png");
          background-size: cover;
          background-position: center;
          opacity: 0.46;
          pointer-events: none;
        }

        .onboarding-left {
          position: relative;
          z-index: 1;
          flex: 0 0 60%;
          padding: 56px 64px;
          display: flex;
          align-items: center;
        }

        .left-story {
          max-width: 720px;
        }

        .brand-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border-radius: 9999px;
          background: rgba(217,119,6,0.08);
          border: 1px solid rgba(217,119,6,0.2);
          color: #b45309;
          font-size: 10px;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          font-weight: 600;
          margin-bottom: 24px;
        }

        .brand-dot {
          width: 7px;
          height: 7px;
          border-radius: 9999px;
          background: #d97706;
          box-shadow: 0 0 0 6px rgba(217,119,6,0.12);
        }

        .story-title {
          font-size: clamp(40px, 5vw, 64px);
          font-weight: 800;
          line-height: 1;
          letter-spacing: -0.04em;
          margin: 0 0 16px 0;
          color: #2b2118;
        }

        .story-title-accent {
          color: #d97706;
        }

        .story-sub {
          margin: 0 0 24px 0;
          font-size: 17px;
          line-height: 1.7;
          color: #6b5b4b;
          max-width: 620px;
        }

        .story-quote {
          margin: 0;
          font-size: 14px;
          line-height: 1.5;
          font-style: italic;
          color: #9b8a7a;
        }

        .onboarding-right {
          position: relative;
          z-index: 1;
          flex: 0 0 40%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 28px;
          background: rgba(243,236,227,0.2);
          backdrop-filter: blur(0.5px);
        }

        .setup-card {
          width: 100%;
          max-width: 500px;
          background: rgba(255,253,249,0.9);
          border: 1px solid #e8dccb;
          border-radius: 32px;
          box-shadow: 0 30px 80px rgba(90,55,20,0.12);
          padding: 34px;
        }

        .step-indicator {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 26px;
          padding: 14px 16px;
          background: #fff8f2;
          border: 1px solid #e8dccb;
          border-radius: 16px;
          transition: transform 300ms ease;
        }

        .step-indicator:hover {
          transform: translateY(-2px);
        }

        .step-circle {
          width: 32px;
          height: 32px;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          flex-shrink: 0;
          background: #f3ece3;
          border: 1px solid #e8dccb;
          color: #6b5b4b;
          font-weight: 700;
        }

        .step-circle.active {
          background: #d97706;
          border-color: #d97706;
          color: #fff;
        }

        .step-title {
          font-size: 13px;
          font-weight: 700;
          color: #2b2118;
        }

        .step-sub {
          font-size: 12px;
          color: #8b7355;
          margin-top: 2px;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          border: 2px solid rgba(217,119,6,0.25);
          border-top-color: #d97706;
          animation: spin 0.8s linear infinite;
        }

        .connected-pill {
          background: #fff1e0;
          color: #b45309;
          border: 1px solid rgba(217,119,6,0.25);
          font-size: 11px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 9999px;
        }

        .integration-card {
          background: #fff8f2;
          border: 1px solid #e8dccb;
          border-radius: 20px;
          padding: 24px;
          margin-bottom: 16px;
          transition: transform 300ms ease;
        }

        .integration-card:hover {
          transform: translateY(-3px);
        }

        .google-header {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 18px;
        }

        .google-logo-wrap {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border: 1px solid #e8dccb;
        }

        .google-title {
          font-size: 17px;
          font-weight: 700;
          color: #2b2118;
        }

        .google-sub {
          font-size: 13px;
          color: #8b7355;
          margin-top: 2px;
        }

        .integration-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          border-radius: 12px;
          margin-bottom: 8px;
          background: #fffdf9;
          border: 1px solid #e8dccb;
          transition: all 300ms ease;
        }

        .integration-item.done {
          background: #fff1e0;
          border-color: rgba(217,119,6,0.25);
        }

        .integration-item-label {
          font-size: 13px;
          font-weight: 700;
          color: #6b5b4b;
        }

        .integration-item-label.done {
          color: #b45309;
        }

        .integration-item-desc {
          font-size: 11px;
          color: #9b8a7a;
          margin-top: 1px;
        }

        .connect-btn {
          width: 100%;
          background: #d97706;
          color: #fff;
          border: none;
          padding: 14px 20px;
          border-radius: 9999px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 300ms ease;
          opacity: 1;
        }

        .connect-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          background: #b45309;
        }

        .connect-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .connected-banner {
          width: 100%;
          padding: 14px 20px;
          border-radius: 9999px;
          background: #fff1e0;
          border: 1px solid rgba(217,119,6,0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #b45309;
          font-weight: 700;
          font-size: 15px;
        }

        .error-box {
          margin-top: 12px;
          padding: 10px 14px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 10px;
          color: #991b1b;
          font-size: 13px;
          text-align: center;
        }

        .footer-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          background: #fff8f2;
          border: 1px solid #e8dccb;
          border-radius: 16px;
          margin-bottom: 14px;
        }

        .footer-title {
          font-size: 13px;
          font-weight: 700;
          color: #2b2118;
        }

        .footer-sub {
          font-size: 11px;
          color: #8b7355;
          margin-top: 2px;
        }

        .continue-btn {
          padding: 10px 18px;
          border-radius: 9999px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          transition: all 300ms ease;
          border: 1px solid #e8dccb;
          background: transparent;
          color: #6b5b4b;
        }

        .continue-btn.active {
          border-color: #d97706;
          background: #d97706;
          color: #fff;
        }

        .continue-btn.active:hover {
          transform: translateY(-2px);
          background: #b45309;
        }

        .privacy-note {
          text-align: center;
          color: #8b7355;
          font-size: 11px;
          line-height: 1.6;
          margin: 0;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1024px) {
          .onboarding-root {
            flex-direction: column;
          }

          .onboarding-left,
          .onboarding-right {
            flex: 1 1 auto;
            width: 100%;
          }

          .onboarding-left {
            padding: 44px 24px 12px;
          }

          .onboarding-right {
            padding: 20px 16px 28px;
            background: rgba(243,236,227,0.42);
          }

          .story-title {
            font-size: clamp(34px, 8vw, 48px);
          }

          .story-sub {
            font-size: 15px;
            line-height: 1.6;
          }

          .story-quote {
            margin-bottom: 6px;
          }

          .setup-card {
            border-radius: 24px;
            padding: 22px;
          }
        }
      `}</style>

      <div className="onboarding-root">
        <section className="onboarding-left">
          <div className="left-story">
            <div className="brand-badge">
              <span className="brand-dot" />
              ENGRAM MEMORY JOURNAL
            </div>
            <h1 className="story-title">
              Your <span className="story-title-accent">memories</span> begin here.
            </h1>
            <p className="story-sub">
              Connect your digital life and let Engram quietly organize your emails, meetings, and
              moments into a personal memory journal.
            </p>
            <p className="story-quote">
              &ldquo;Every conversation has a story worth remembering.&rdquo;
            </p>
          </div>
        </section>

        <section className="onboarding-right">
          <div className="setup-card">
            <div className="step-indicator">
              <div className={`step-circle ${anyConnected ? "active" : ""}`}>
                {anyConnected ? "✓" : "1"}
              </div>
              <div style={{ flex: 1 }}>
                <div className="step-title">Connect Google Account</div>
                <div className="step-sub">
                  {gmailConnected && calendarConnected
                    ? "Gmail & Calendar connected"
                    : gmailConnected
                    ? "Gmail connected — Calendar pending"
                    : "Required to unlock Engram"}
                </div>
              </div>
              {loading ? (
                <div className="spinner" />
              ) : bothConnected ? (
                <span className="connected-pill">Connected ✓</span>
              ) : null}
            </div>

            <div className="integration-card">
              <div className="google-header">
                <div className="google-logo-wrap">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                </div>
                <div>
                  <div className="google-title">Google Workspace</div>
                  <div className="google-sub">Gmail + Google Calendar</div>
                </div>
              </div>

              <div style={{ marginBottom: "24px" }}>
                {[
                  { icon: "📧", label: "Gmail", desc: "Read, summarize, and draft emails", done: gmailConnected },
                  { icon: "📅", label: "Google Calendar", desc: "Schedule meetings and view events", done: calendarConnected },
                ].map(item => (
                  <div key={item.label} className={`integration-item ${item.done ? "done" : ""}`}>
                    <span style={{ fontSize: "20px" }}>{item.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div className={`integration-item-label ${item.done ? "done" : ""}`}>
                        {item.label}
                      </div>
                      <div className="integration-item-desc">{item.desc}</div>
                    </div>
                    {item.done && (
                      <span style={{ color: "#d97706", fontSize: "16px", fontWeight: 700 }}>✓</span>
                    )}
                  </div>
                ))}
              </div>

              {!bothConnected ? (
                <button
                  id="onboarding-connect-google"
                  onClick={handleConnect}
                  disabled={connecting || loading}
                  className="connect-btn"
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
                <div className="connected-banner">
                  ✓ Google Workspace Connected
                </div>
              )}

              {connectError && (
                <div className="error-box">
                  {connectError}
                </div>
              )}
            </div>

            <div className="footer-card">
              <div>
                <div className="footer-title">
                  {bothConnected ? "You're all set! 🎉" : "Ready to explore?"}
                </div>
                <div className="footer-sub">
                  {bothConnected
                    ? "Your workspace is connected and syncing."
                    : "You can always connect later from Integrations."}
                </div>
              </div>
              <button
                id="onboarding-go-to-dashboard"
                onClick={handleContinue}
                className={`continue-btn ${bothConnected ? "active" : ""}`}
              >
                {bothConnected ? "Go to Dashboard →" : "Skip for now →"}
              </button>
            </div>

            <p className="privacy-note">
              🔒 Your memories remain yours. Engram only reads your information and never acts without your permission.
            </p>
          </div>
        </section>
      </div>
    </>
  )
}
