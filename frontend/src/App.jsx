import { useEffect } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";

import DashboardPage from "./pages/DashboardPage";
import AlertsPage from "./pages/AlertsPage";
import MalwareDetectionPage from "./pages/MalwareDetectionPage";
import HoneypotPage from "./pages/HoneypotPage";
import PhishingDetectionPage from "./pages/PhishingDetectionPage";
import RedTeamPage from "./pages/RedTeamPage";
import VulnerabilityPage from "./pages/VulnerabilityPage";
import PolicyChatPage from "./pages/PolicyChatPage";

const NAV_LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/malware", label: "Malware" },
  { to: "/phishing", label: "Phishing" },
  { to: "/honeypot", label: "Honeypot" },
  { to: "/red-team", label: "Red Team" },
  { to: "/vulnerabilities", label: "Vulnerabilities" },
  { to: "/alerts", label: "Alerts" },
  { to: "/policy", label: "Policy Chat" },
];

function App() {
  const location = useLocation();

  useEffect(() => {
    console.log("✅ Route changed:", location.pathname);
  }, [location.pathname]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f0f1a",
        color: "white",
        padding: "2rem",
      }}
    >
      <main style={{ maxWidth: 1200, margin: "0 auto" }}>
        
        {/* NAVBAR */}
        <nav
          style={{
            padding: "1rem",
            marginBottom: "1.5rem",
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            justifyContent: "space-between",
            background: "#1a1a2e",
            borderRadius: "12px",
          }}
        >
          <div>
            <p style={{ fontSize: 12, opacity: 0.6 }}>SentinelMesh</p>
            <h1 style={{ margin: 0 }}>Cybersecurity Command Hub</h1>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                style={({ isActive }) => ({
                  padding: "6px 12px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  background: isActive ? "#7C3AED" : "#2a2a40",
                  color: "white",
                })}
                end={link.to === "/"}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* CONTENT */}
        <section
          style={{
            padding: "1.5rem",
            background: "#1a1a2e",
            borderRadius: "12px",
          }}
        >
          <Routes>
            <Route path="/" element={<DashboardPage />} />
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