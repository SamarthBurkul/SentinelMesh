import { useEffect } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Shield } from "lucide-react";

import DashboardPage from "./pages/DashboardPage";
import AlertsPage from "./pages/AlertsPage";
import MalwareDetectionPage from "./pages/MalwareDetectionPage";
import HoneypotPage from "./pages/HoneypotPage";
import LandingPage from "./pages/LandingPage";
import PhishingDetectionPage from "./pages/PhishingDetectionPage";
import RedTeamPage from "./pages/RedTeamPage";
import VulnerabilityPage from "./pages/VulnerabilityPage";
import PolicyChatPage from "./pages/PolicyChatPage";

const NAV_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/malware", label: "Malware" },
  { to: "/phishing", label: "Phishing" },
  { to: "/honeypot", label: "Honeypot" },
  { to: "/red-team", label: "Red Team" },
  { to: "/vulnerabilities", label: "Vulnerabilities" },
  { to: "/alerts", label: "Alerts" },
  { to: "/policy", label: "Policy" },
];

function App() {
  const location = useLocation();
  const isLanding = location.pathname === "/";

  useEffect(() => {
    console.log("✅ Route changed:", location.pathname);
  }, [location.pathname]);

  if (isLanding) {
    return (
      <div className="app-landing-root">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="*" element={<h2>Page Not Found</h2>} />
        </Routes>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#030712",
        color: "white",
        padding: "2rem",
      }}
    >
      <main style={{ maxWidth: 1300, margin: "0 auto" }}>
        
        {/* HUB NAVBAR */}
        <nav
          style={{
            padding: "1rem 1.5rem",
            marginBottom: "1.5rem",
            display: "flex",
            flexWrap: "wrap",
            gap: "20px",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#0a0a20",
            borderRadius: "16px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.4)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ background: "linear-gradient(135deg, #7C3AED, #4fe0b5)", padding: "10px", borderRadius: "12px" }}>
              <Shield size={20} color="white" />
            </div>
            <div>
              <p style={{ fontSize: 10, opacity: 0.5, letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 800 }}>SentinelMesh</p>
              <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Command Hub</h1>
            </div>
          </div>

          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", background: "rgba(255,255,255,0.03)", padding: "4px", borderRadius: "12px" }}>
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                style={({ isActive }) => ({
                  padding: "8px 18px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  background: isActive ? "#ffffff12" : "transparent",
                  color: isActive ? "#4fe0b5" : "rgba(255,255,255,0.5)",
                  border: isActive ? "1px solid rgba(79, 224, 181, 0.3)" : "1px solid transparent",
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                })}
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <NavLink to="/" style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.85rem", textDecoration: "none" }}>Back to Landing</NavLink>
        </nav>

        {/* HUB CONTENT */}
        <section
          style={{
            padding: "2rem",
            background: "#0a0a20",
            borderRadius: "20px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
            minHeight: '70vh'
          }}
        >
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/malware" element={<MalwareDetectionPage />} />
            <Route path="/phishing" element={<PhishingDetectionPage />} />
            <Route path="/honeypot" element={<HoneypotPage />} />
            <Route path="/red-team" element={<RedTeamPage />} />
            <Route path="/vulnerabilities" element={<VulnerabilityPage />} />
            <Route path="/policy" element={<PolicyChatPage />} />

            {/* fallback */}
            <Route
              path="*"
              element={<h2>Page Not Found</h2>}
            />
          </Routes>
        </section>

      </main>
    </div>
  );
}

export default App;
