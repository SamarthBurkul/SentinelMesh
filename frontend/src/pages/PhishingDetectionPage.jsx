import React, { useState } from "react";
import axios from "axios";
import { 
  Globe, 
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  AlertCircle, 
  ExternalLink, 
  RefreshCcw, 
  MapPin, 
  Clock, 
  Lock,
  Link2,
  Cpu
} from "lucide-react";

const API_BASE = "http://localhost:8000/scan/phishing";

const VERDICT_COLORS = {
  SAFE: { main: "#00F5A0", bg: "rgba(0, 245, 160, 0.1)", border: "rgba(0, 245, 160, 0.3)" },
  SUSPICIOUS: { main: "#FFB800", bg: "rgba(255, 184, 0, 0.1)", border: "rgba(255, 184, 0, 0.3)" },
  PHISHING: { main: "#FF0044", bg: "rgba(255, 0, 68, 0.1)", border: "rgba(255, 0, 68, 0.3)" },
};

export default function PhishingDetectionPage() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleScan = async (e) => {
    e.preventDefault();
    if (!url) return;
    
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(API_BASE, { url });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "FAILED TO ANALYZE URL. PLEASE CHECK THE FORMAT.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = () => {
    if (!result) return;
    
    const reportData = {
      report_id: `PH-RP-${Math.floor(Math.random() * 900000 + 100000)}`,
      timestamp: new Date().toISOString(),
      target_url: result.url,
      verdict: result.verdict,
      risk_score: result.risk_score,
      analysis: {
        ai_explanation: result.ai_explanation,
        domain_info: result.domain_info,
        breakdown: result.detection_breakdown
      }
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sentinelmesh_report_${result.verdict.toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="phish-page-container" style={{ padding: "24px", color: "#fff", fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>
      <style>{`
        /* .glass-panel global style inherited from styles.css */

        .input-box {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          padding: 12px 16px;
          color: #fff;
          font-family: 'Inter', 'Segoe UI', sans-serif;
          width: 100%;
          outline: none;
          font-size: 16px;
          transition: all 0.3s;
        }

        .input-box:focus {
          border-color: #6200ea;
          box-shadow: 0 0 15px rgba(98, 0, 234, 0.3);
          background: rgba(255, 255, 255, 0.08);
        }

        .scan-btn {
          background: #6200ea;
          border: 1px solid #6200ea;
          color: #fff;
          padding: 12px 24px;
          border-radius: 10px;
          cursor: pointer;
          font-family: 'Manrope', 'Segoe UI', sans-serif;
          font-weight: bold;
          display: flex;
          align-items: center;
          gap: 10px;
          box-shadow: 0 0 20px rgba(98, 0, 234, 0.4);
          transition: all 0.3s;
        }

        .scan-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 30px rgba(98, 0, 234, 0.6);
        }

        .scan-btn:disabled {
          background: rgba(255, 255, 255, 0.1);
          border-color: transparent;
          cursor: not-allowed;
          box-shadow: none;
        }

        .result-card {
          margin-top: 32px;
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 24px;
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .rotating {
          animation: rotate 2s linear infinite;
        }

        .verdict-badge {
          padding: 6px 16px;
          border-radius: 999px;
          font-family: 'Manrope', 'Segoe UI', sans-serif;
          font-weight: 800;
          font-size: 14px;
          letter-spacing: 1px;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
      `}</style>

      {/* Header Area */}
      <div style={{ marginBottom: "40px" }}>
        <h1 style={{ margin: 0, fontFamily: "'Manrope', 'Segoe UI', sans-serif", fontSize: "28px", letterSpacing: "1px" }}>
          PHISHING <span style={{ color: "#6200ea" }}>INTELLIGENCE</span>
        </h1>
        <p style={{ margin: "8px 0 0 0", color: "rgba(255, 255, 255, 0.45)", fontSize: "12px" }}>
          CROSS-MODAL URL ANALYSIS & HEURISTIC RECOGNITION ENGINE
        </p>
      </div>

      {/* Search Input Area */}
      <div className="glass-panel">
        <form onSubmit={handleScan} style={{ display: "flex", gap: "16px" }}>
          <div style={{ position: "relative", flex: 1 }}>
            <Globe className="input-icon" size={20} style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)" }} />
            <input 
              className="input-box" 
              style={{ paddingLeft: "48px" }}
              placeholder="ENTER URL TO SCAN (e.g. https://secure-login.verify.com)..." 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <button className="scan-btn" type="submit" disabled={loading || !url}>
            {loading ? <RefreshCcw className="rotating" size={20} /> : <Search size={20} />}
            {loading ? "ANALYZING..." : "RUN INTEL SCAN"}
          </button>
        </form>
        {error && <p style={{ color: "#FF0044", marginTop: "16px", fontSize: "12px", border: "1px solid rgba(255,0,68,0.2)", padding: "10px", borderRadius: "8px", background: "rgba(255,0,68,0.05)" }}>{error}</p>}
      </div>

      {/* Results Area */}
      {result && (
        <div className="result-card">
          <div className="glass-panel" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Verdict Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ 
                  width: "56px", 
                  height: "56px", 
                  borderRadius: "12px", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  background: VERDICT_COLORS[result.verdict].bg,
                  border: `1px solid ${VERDICT_COLORS[result.verdict].border}`,
                  boxShadow: `0 0 20px ${VERDICT_COLORS[result.verdict].border}`
                }}>
                  {result.verdict === "SAFE" ? <ShieldCheck color="#00F5A0" size={32} /> : result.verdict === "SUSPICIOUS" ? <AlertCircle color="#FFB800" size={32} /> : <ShieldAlert color="#FF0044" size={32} />}
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "1px" }}>SCAN RESULT</div>
                  <div style={{ 
                    fontSize: "24px", 
                    fontWeight: "800", 
                    fontFamily: "'Manrope', 'Segoe UI', sans-serif",
                    color: VERDICT_COLORS[result.verdict].main 
                  }}>
                    {result.verdict}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "1px" }}>RISK SCORE</div>
                <div style={{ 
                    fontSize: "32px", 
                    fontWeight: "800", 
                    fontFamily: "'Manrope', 'Segoe UI', sans-serif",
                    color: result.risk_score > 70 ? "#FF0044" : result.risk_score > 35 ? "#FFB800" : "#00F5A0"
                  }}>
                    {result.risk_score}<span style={{ fontSize: "16px" }}>/100</span>
                  </div>
              </div>
            </div>

            {/* AI Explanation */}
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "20px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", color: "#6200ea" }}>
                <Cpu size={18} />
                <span style={{ fontWeight: "bold", fontSize: "12px", letterSpacing: "1px" }}>AI ENGINE ANALYSIS</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "8px" }}>
                {result.ai_explanation.map((reason, idx) => (
                  <li key={idx} style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", lineHeight: "1.4" }}>{reason}</li>
                ))}
              </ul>
            </div>

            {/* Redirect Chain */}
            <div>
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "1px", marginBottom: "12px" }}>REDIRECT CHAIN ANALYSIS</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {result.redirect_chain.map((link, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "12px" }}>
                    <div style={{ 
                      width: "24px", 
                      height: "24px", 
                      borderRadius: "50%", 
                      background: idx === result.redirect_chain.length - 1 ? (result.verdict === "PHISHING" ? "#FF0044" : "#00F5A0") : "rgba(255,255,255,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "10px",
                      fontWeight: "bold"
                    }}>{idx + 1}</div>
                    <span style={{ color: idx === result.redirect_chain.length - 1 ? "#fff" : "rgba(255,255,255,0.4)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link}</span>
                    <Link2 size={12} style={{ color: "rgba(255,255,255,0.2)" }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Domain Info */}
            <div className="glass-panel">
               <div style={{ fontSize: "12px", color: "#6200ea", fontWeight: "bold", letterSpacing: "1px", marginBottom: "16px" }}>DOMAIN INTELLIGENCE</div>
               <div className="info-row">
                 <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>IP ADDRESS</span>
                 <span style={{ color: "#00F5FF", fontSize: "12px" }}>{result.domain_info.ip_address}</span>
               </div>
               <div className="info-row">
                 <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>LOCATION</span>
                 <span style={{ color: "#fff", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}><MapPin size={12} /> {result.domain_info.country}</span>
               </div>
               <div className="info-row">
                 <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>DOMAIN AGE</span>
                 <span style={{ color: "#fff", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}><Clock size={12} /> {result.domain_info.domain_age}</span>
               </div>
               <div className="info-row">
                 <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>SSL STATUS</span>
                 <span style={{ color: result.domain_info.ssl_status.includes("Valid") ? "#00F5A0" : "#FF0044", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}><Lock size={12} /> {result.domain_info.ssl_status}</span>
               </div>
            </div>

            {/* Detection Breakdown */}
            <div className="glass-panel">
               <div style={{ fontSize: "12px", color: "#6200ea", fontWeight: "bold", letterSpacing: "1px", marginBottom: "16px" }}>DETECTION CATEGORIES</div>
               {Object.entries(result.detection_breakdown).map(([key, val]) => (
                 <div key={key} style={{ marginBottom: "12px" }}>
                   <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "11px" }}>
                     <span style={{ color: "rgba(255,255,255,0.5)" }}>{key.replace(/_/g, " ").toUpperCase()}</span>
                     <span style={{ color: val > 50 ? "#FF0044" : "#00F5A0" }}>{val}%</span>
                   </div>
                   <div style={{ height: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", overflow: "hidden" }}>
                     <div style={{ height: "100%", width: `${val}%`, background: val > 50 ? "#FF0044" : "#00F5A0", boxShadow: `0 0 10px ${val > 50 ? "#FF0044" : "#00F5A0"}44` }} />
                   </div>
                 </div>
               ))}
            </div>

            {/* Action Card */}
            <div className="glass-panel" style={{ border: "1px solid rgba(0, 245, 255, 0.2)", background: "rgba(0, 245, 255, 0.03)" }}>
               <div style={{ fontSize: "12px", fontWeight: "bold", color: "#00F5FF", marginBottom: "10px" }}>QUICK ACTIONS</div>
               <button 
                 onClick={handleGenerateReport}
                 style={{ width: "100%", padding: "8px", borderRadius: "6px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", cursor: "pointer", fontSize: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                 <ExternalLink size={14} /> GENERATE REPORT
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div style={{ marginTop: "32px", display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.2)", fontSize: "10px", letterSpacing: "1px" }}>
        <span>SentinelMesh Phishing Radar v1.02</span>
        <span>ENGINE CLUSTER: OMEGA-42</span>
      </div>
    </div>
  );
}
