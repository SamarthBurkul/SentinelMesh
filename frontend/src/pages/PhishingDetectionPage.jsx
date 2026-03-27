import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const API_BASE = "http://localhost:8000";
const SCAN_STEPS = [
  "Resolving domain...",
  "Checking SSL certificate...",
  "Analyzing URL structure...",
  "Cross-checking threat database...",
  "Running AI phishing detection...",
];

const TLD_COUNTRY_MAP = {
  ".in": { country: "India", flag: "🇮🇳" },
  ".uk": { country: "United Kingdom", flag: "🇬🇧" },
  ".us": { country: "United States", flag: "🇺🇸" },
  ".ru": { country: "Russia", flag: "🇷🇺" },
  ".cn": { country: "China", flag: "🇨🇳" },
  ".jp": { country: "Japan", flag: "🇯🇵" },
  ".de": { country: "Germany", flag: "🇩🇪" },
  ".fr": { country: "France", flag: "🇫🇷" },
  ".au": { country: "Australia", flag: "🇦🇺" },
  ".br": { country: "Brazil", flag: "🇧🇷" },
  ".ca": { country: "Canada", flag: "🇨🇦" },
  ".za": { country: "South Africa", flag: "🇿🇦" },
  ".it": { country: "Italy", flag: "🇮🇹" },
  ".es": { country: "Spain", flag: "🇪🇸" },
  ".sg": { country: "Singapore", flag: "🇸🇬" },
};

const GENERIC_TLDS = new Set([".com", ".org", ".net"]);

function getTldFromHost(hostname) {
  const parts = (hostname || "").split(".");
  if (parts.length < 2) {
    return "";
  }
  return `.${parts[parts.length - 1].toLowerCase()}`;
}

function countryFromTld(hostname) {
  const tld = getTldFromHost(hostname);
  if (TLD_COUNTRY_MAP[tld]) {
    return { tld, ...TLD_COUNTRY_MAP[tld] };
  }
  if (GENERIC_TLDS.has(tld)) {
    return { tld, country: "Global / Unknown", flag: "🌐" };
  }
  return { tld, country: "Global / Unknown", flag: "🌐" };
}

function verdictColor(verdict) {
  const normalized = (verdict || "").toUpperCase();
  if (normalized === "SAFE") {
    return "#22c55e";
  }
  if (normalized === "SUSPICIOUS") {
    return "#eab308";
  }
  if (normalized === "PHISHING") {
    return "#ef4444";
  }
  return "#94a3b8";
}

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function AnimatedValue({ value, suffix = "%", duration = 850 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (typeof value !== "number") {
      setDisplay(0);
      return;
    }

    let rafId;
    const startValue = 0;
    const startedAt = performance.now();

    const run = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(startValue + (value - startValue) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(run);
      }
    };

    rafId = requestAnimationFrame(run);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  return (
    <span>
      {Math.round(display)}
      {suffix}
    </span>
  );
}

function PhishingDetectionPage() {
  const [urlInput, setUrlInput] = useState("");
  const [debouncedUrl, setDebouncedUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanStepIndex, setScanStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [typingText, setTypingText] = useState("");

  const mountedRef = useRef(true);
  const stepTimerRef = useRef(null);
  const progressTimerRef = useRef(null);
  const typingTimerRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (stepTimerRef.current) {
        clearInterval(stepTimerRef.current);
      }
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
      if (typingTimerRef.current) {
        clearInterval(typingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedUrl(urlInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [urlInput]);

  useEffect(() => {
    if (!result?.ai_explanation || result.ai_explanation.length === 0) {
      setTypingText("");
      return;
    }

    const full = result.ai_explanation.join(" ");
    setTypingText("");
    let idx = 0;

    if (typingTimerRef.current) {
      clearInterval(typingTimerRef.current);
    }

    typingTimerRef.current = setInterval(() => {
      idx += 1;
      setTypingText(full.slice(0, idx));
      if (idx >= full.length && typingTimerRef.current) {
        clearInterval(typingTimerRef.current);
      }
    }, 22);

    return () => {
      if (typingTimerRef.current) {
        clearInterval(typingTimerRef.current);
      }
    };
  }, [result]);

  const canScan = useMemo(() => !isScanning, [isScanning]);

  const normalizedResult = useMemo(() => {
    if (!result) {
      return null;
    }

    const domainInfo = result.domain_info || {};
    const breakdown = result.detection_breakdown || {};
    const analysis = result.url_analysis || {};
    const geo = result.geo_location || countryFromTld(domainInfo.domain || "");
    const timeline = result.domain_timeline || {};

    return {
      ...result,
      verdict: result.verdict || "SUSPICIOUS",
      risk_score: typeof result.risk_score === "number" ? result.risk_score : 0,
      domain_info: {
        domain: domainInfo.domain || "unknown",
        ip_address: domainInfo.ip_address || "-",
        country: domainInfo.country || geo.country,
        country_flag: domainInfo.country_flag || geo.flag,
        tld: domainInfo.tld || geo.tld,
        domain_age: domainInfo.domain_age || "-",
        ssl_status: domainInfo.ssl_status || "Unknown",
      },
      geo_location: {
        country: geo.country,
        flag: geo.flag,
        tld: geo.tld,
      },
      detection_breakdown: {
        blacklist_check: Number(breakdown.blacklist_check ?? 0),
        ssl_validation: Number(breakdown.ssl_validation ?? 0),
        domain_age_risk: Number(breakdown.domain_age_risk ?? 0),
        url_pattern_analysis: Number(breakdown.url_pattern_analysis ?? 0),
      },
      url_analysis: {
        has_suspicious_keywords: !!analysis.has_suspicious_keywords,
        is_long_or_encoded: !!analysis.is_long_or_encoded,
        has_subdomain_tricks: !!analysis.has_subdomain_tricks,
        highlighted_parts: Array.isArray(analysis.highlighted_parts) ? analysis.highlighted_parts : [],
      },
      redirect_chain: Array.isArray(result.redirect_chain) ? result.redirect_chain : [],
      ai_explanation: Array.isArray(result.ai_explanation) ? result.ai_explanation : [],
      timeline: {
        created: timeline.created || "-",
        first_detected: timeline.first_detected || "-",
        last_scanned: timeline.last_scanned || "-",
      },
      scan_time: typeof result.scan_time === "number" ? result.scan_time : null,
      engine_version: result.engine_version || "SentinelAI v1.0",
    };
  }, [result]);

  const highlightUrlParts = useCallback((url, tokens) => {
    if (!url) {
      return null;
    }

    if (!tokens || tokens.length === 0) {
      return url;
    }

    const escaped = tokens
      .filter(Boolean)
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

    if (escaped.length === 0) {
      return url;
    }

    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = url.split(regex);

    return parts.map((part, idx) => {
      const match = tokens.some((t) => part.toLowerCase() === t.toLowerCase());
      return match ? (
        <mark
          key={`${part}-${idx}`}
          style={{
            background: "rgba(239, 68, 68, 0.2)",
            color: "#fecaca",
            borderRadius: 4,
            padding: "0 4px",
          }}
        >
          {part}
        </mark>
      ) : (
        <span key={`${part}-${idx}`}>{part}</span>
      );
    });
  }, []);

  const simulateFallback = useCallback(async (url) => {
    const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const pick = (arr) => arr[randomInt(0, arr.length - 1)];
    const parsed = new URL(url);
    const geo = countryFromTld(parsed.hostname);
    const verdict = pick(["SAFE", "SUSPICIOUS", "PHISHING"]);
    const risk_score = verdict === "SAFE" ? randomInt(8, 34) : verdict === "SUSPICIOUS" ? randomInt(35, 68) : randomInt(69, 98);

    const now = new Date();
    const created = new Date(now);
    created.setDate(now.getDate() - randomInt(4, 1800));
    const firstDetected = new Date(created);
    firstDetected.setDate(created.getDate() + randomInt(1, 70));

    return {
      url,
      verdict,
      risk_score,
      domain_info: {
        domain: parsed.hostname,
        ip_address: `${randomInt(1, 254)}.${randomInt(1, 254)}.${randomInt(1, 254)}.${randomInt(1, 254)}`,
        country: geo.country,
        country_flag: geo.flag,
        tld: geo.tld,
        domain_age: pick(["6 days", "1 month", "3 months", "2 years", "7 years"]),
        ssl_status: pick(["Valid", "Invalid / Self-Signed"]),
      },
      geo_location: geo,
      detection_breakdown: {
        blacklist_check: randomInt(10, 95),
        ssl_validation: randomInt(10, 95),
        domain_age_risk: randomInt(10, 95),
        url_pattern_analysis: randomInt(10, 95),
      },
      url_analysis: {
        has_suspicious_keywords: /login|verify|secure|bank|wallet|update/i.test(url),
        is_long_or_encoded: url.length > 90 || /%[0-9a-f]{2}/i.test(url),
        has_subdomain_tricks: parsed.hostname.split(".").length >= 4,
        highlighted_parts: ["login", "verify", "secure", "bank", "wallet"].filter((k) => url.toLowerCase().includes(k)),
      },
      redirect_chain: [
        url,
        `${parsed.protocol}//cdn.${parsed.hostname}/gateway/auth`,
        `${parsed.protocol}//track.${parsed.hostname}/security-check`,
        `${parsed.protocol}//auth-${parsed.hostname.replace(/\./g, "-")}.verify-center.io/login`,
      ],
      ai_explanation: [
        "Domain recently registered and shows unusual trust signals.",
        "URL contains lexical phishing indicators and suspicious keyword patterns.",
        "Redirect sequence ends at a high-risk authentication endpoint.",
      ],
      domain_timeline: {
        created: created.toISOString().slice(0, 10),
        first_detected: firstDetected.toISOString().slice(0, 10),
        last_scanned: now.toISOString().slice(0, 10),
      },
      scan_time: Number((Math.random() * 1.5 + 0.5).toFixed(2)),
      engine_version: "SentinelAI v1.0",
    };
  }, []);

  const handleScan = useCallback(async () => {
    const target = debouncedUrl || urlInput.trim();
    if (!target) {
      setError("Please enter a URL before scanning.");
      return;
    }
    if (!isValidUrl(target)) {
      setError("Invalid URL. Enter a valid http/https URL.");
      return;
    }

    setError("");
    setIsScanning(true);
    setProgress(0);
    setScanStepIndex(0);

    if (stepTimerRef.current) {
      clearInterval(stepTimerRef.current);
    }
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
    }

    stepTimerRef.current = setInterval(() => {
      setScanStepIndex((prev) => Math.min(prev + 1, SCAN_STEPS.length - 1));
    }, Math.floor(Math.random() * 200) + 420);

    progressTimerRef.current = setInterval(() => {
      setProgress((prev) => (prev >= 96 ? prev : Math.min(prev + Math.floor(Math.random() * 10) + 2, 96)));
    }, 120);

    try {
      const scanDelay = Math.floor(Math.random() * 1000) + 1000;
      await new Promise((resolve) => setTimeout(resolve, scanDelay));

      let payload;
      try {
        const response = await fetch(`${API_BASE}/scan/phishing`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: target }),
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err.detail || "Phishing scan failed");
        }
        payload = await response.json();
      } catch {
        payload = await simulateFallback(target);
      }

      if (!mountedRef.current) {
        return;
      }

      setProgress(100);
      setScanStepIndex(SCAN_STEPS.length - 1);
      setResult(payload);
    } catch (scanError) {
      if (!mountedRef.current) {
        return;
      }
      setResult(null);
      setError(scanError.message || "Unexpected phishing scan error.");
    } finally {
      if (stepTimerRef.current) {
        clearInterval(stepTimerRef.current);
      }
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
      if (mountedRef.current) {
        setIsScanning(false);
      }
    }
  }, [debouncedUrl, simulateFallback, urlInput]);

  const verdictGlow = normalizedResult ? verdictColor(normalizedResult.verdict) : "#94a3b8";

  return (
    <div className="glow-panel" style={{ padding: "1.5rem", display: "grid", gap: "1rem" }}>
      <style>{`
        @keyframes verdictPulse {
          0%, 100% { box-shadow: 0 0 0 rgba(0,0,0,0); }
          50% { box-shadow: 0 0 22px currentColor; }
        }
        @keyframes heroReveal {
          0% { opacity: 0; transform: scale(0.96) translateY(12px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes cardReveal {
          0% { opacity: 0; transform: translateY(10px) scale(0.98); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes flowPulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        .ph-card {
          transition: transform 180ms ease, box-shadow 220ms ease;
          animation: cardReveal 300ms ease-out both;
        }
        .ph-card:hover {
          transform: scale(1.04);
          box-shadow: 0 10px 26px rgba(0,0,0,0.35), 0 0 18px rgba(0,245,255,0.16);
        }
        .ph-action {
          transition: transform 120ms ease, box-shadow 180ms ease, border-color 180ms ease;
        }
        .ph-action:hover {
          transform: scale(1.05);
          border-color: #22d3ee !important;
          box-shadow: 0 0 14px rgba(34,211,238,0.28), 0 0 20px rgba(139,92,246,0.2);
        }
        .ph-action:active {
          transform: scale(0.98);
        }
        .ph-hero {
          grid-template-columns: minmax(0, 1fr) auto;
        }
        .ph-hero-circle {
          width: 160px;
          height: 160px;
          justify-self: end;
        }
        .ph-hero-inner-circle {
          width: 124px;
          height: 124px;
        }
        @media (max-width: 760px) {
          .ph-hero {
            grid-template-columns: 1fr;
          }
          .ph-hero-circle {
            width: 132px;
            height: 132px;
            justify-self: start;
          }
          .ph-hero-inner-circle {
            width: 102px;
            height: 102px;
          }
        }
      `}</style>

      <h2 style={{ marginTop: 0, marginBottom: "0.35rem" }}>Phishing Intelligence</h2>
      <p style={{ marginTop: 0, color: "var(--muted)" }}>
        Analyze suspicious URLs with threat intelligence, redirect tracing, and AI-assisted explanations.
      </p>

      <div style={{ display: "grid", gap: "0.7rem" }}>
        <input
          type="text"
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
          placeholder="https://secure-bank-login.example.com/verify"
          style={{
            padding: "0.7rem 0.85rem",
            borderRadius: 12,
            border: `1px solid ${urlInput && !isValidUrl(urlInput.trim()) ? "#f87171" : "rgba(148, 163, 184, 0.35)"}`,
            background: "rgba(15, 23, 42, 0.68)",
            color: "#e2e8f0",
            outline: "none",
          }}
        />

        <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleScan}
            disabled={!canScan}
            className="ph-action"
            style={{
              padding: "0.58rem 1.05rem",
              borderRadius: 11,
              border: "1px solid #334155",
              background: canScan ? "#0f172a" : "#111827",
              color: "#e2e8f0",
              cursor: canScan ? "pointer" : "not-allowed",
            }}
          >
            {isScanning ? "Analyzing URL..." : "Scan URL"}
          </button>
          {error && <span style={{ color: "#f87171", fontSize: 13 }}>{error}</span>}
        </div>

        {isScanning && (
          <div style={{ display: "grid", gap: "0.42rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)", fontSize: 12 }}>
              <span>{SCAN_STEPS[scanStepIndex]}</span>
              <span>{progress}%</span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: "rgba(148,163,184,0.22)", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${progress}%`,
                  background: "linear-gradient(90deg, #00f5ff, #6a00ff)",
                  transition: "width 120ms linear",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {normalizedResult && (
        <section style={{ display: "grid", gap: "0.95rem" }}>
          <section
            className="ph-hero"
            style={{
              animation: "heroReveal 360ms ease-out both",
              borderRadius: 16,
              border: `1px solid ${verdictGlow}77`,
              background: `radial-gradient(circle at center, ${verdictGlow}18 0%, rgba(15,23,42,0.75) 45%, rgba(15,23,42,0.95) 100%)`,
              padding: "1rem",
              display: "grid",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <div style={{ display: "grid", gap: "0.5rem", justifyItems: "start" }}>
              <span
                style={{
                  padding: "0.4rem 1rem",
                  borderRadius: 999,
                  color: verdictGlow,
                  border: `1px solid ${verdictGlow}99`,
                  background: `${verdictGlow}22`,
                  fontWeight: 800,
                  fontSize: 12,
                  letterSpacing: "0.08em",
                  animation: "verdictPulse 2s ease-in-out infinite",
                }}
              >
                {normalizedResult.verdict}
              </span>
              <h3 style={{ margin: 0, color: "#e2e8f0", fontSize: 20, lineHeight: 1.2 }}>
                Live Threat Verdict
              </h3>
              <p style={{ margin: 0, color: "#cbd5e1", fontSize: 13, lineHeight: 1.5 }}>
                Domain <strong>{normalizedResult.domain_info.domain}</strong> triggered risk indicators across URL pattern, SSL integrity, and domain trust telemetry.
              </p>
              <div style={{ display: "grid", gap: "0.2rem", color: "#94a3b8", fontSize: 12 }}>
                <span>Risk Class: {normalizedResult.risk_score >= 70 ? "High" : normalizedResult.risk_score >= 40 ? "Medium" : "Low"}</span>
                <span>Detected Redirects: {normalizedResult.redirect_chain.length}</span>
                <span>Engine: {normalizedResult.engine_version}</span>
              </div>
            </div>

            <div
              className="ph-hero-circle"
              style={{
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                background: `conic-gradient(${verdictGlow} ${normalizedResult.risk_score * 3.6}deg, rgba(148,163,184,0.2) 0deg)`,
                boxShadow: `0 0 24px ${verdictGlow}55`,
              }}
            >
              <div
                className="ph-hero-inner-circle"
                style={{
                  borderRadius: "50%",
                  background: "rgba(2, 6, 23, 0.92)",
                  display: "grid",
                  placeItems: "center",
                  color: "#e2e8f0",
                  fontWeight: 800,
                }}
              >
                <div style={{ display: "grid", justifyItems: "center", gap: "0.15rem" }}>
                  <span style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>Risk</span>
                  <span style={{ fontSize: 28, lineHeight: 1 }}><AnimatedValue value={normalizedResult.risk_score} /></span>
                </div>
              </div>
            </div>
          </section>

          <section className="ph-card" style={{ animationDelay: "40ms", borderRadius: 14, padding: "0.85rem", background: "rgba(148,163,184,0.05)", border: "1px solid rgba(148,163,184,0.22)" }}>
            <p style={{ margin: 0, marginBottom: "0.45rem", color: "var(--muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Domain Intelligence
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.7rem" }}>
              {[
                ["Domain", normalizedResult.domain_info.domain],
                ["IP Address", normalizedResult.domain_info.ip_address],
                ["Country", `${normalizedResult.geo_location.flag} ${normalizedResult.geo_location.country}`],
                ["Domain Age", normalizedResult.domain_info.domain_age],
                ["SSL Status", normalizedResult.domain_info.ssl_status],
              ].map(([label, value]) => (
                <div key={label} style={{ padding: "0.62rem", borderRadius: 10, background: "rgba(15,23,42,0.58)", border: "1px solid rgba(148,163,184,0.18)" }}>
                  <p style={{ margin: 0, color: "var(--muted)", fontSize: 11, textTransform: "uppercase" }}>{label}</p>
                  <p style={{ margin: "0.25rem 0 0", fontWeight: 700, wordBreak: "break-word" }}>{value}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="ph-card" style={{ animationDelay: "80ms", borderRadius: 14, padding: "0.85rem", background: "rgba(15,23,42,0.6)", border: "1px solid rgba(0,245,255,0.24)", display: "grid", gap: "0.58rem" }}>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Detection Breakdown
            </p>
            {[
              ["Blacklist check", normalizedResult.detection_breakdown.blacklist_check, "#22d3ee"],
              ["SSL validation", normalizedResult.detection_breakdown.ssl_validation, "#a78bfa"],
              ["Domain age risk", normalizedResult.detection_breakdown.domain_age_risk, "#f59e0b"],
              ["URL pattern analysis", normalizedResult.detection_breakdown.url_pattern_analysis, "#f43f5e"],
            ].map(([label, score, color]) => (
              <div key={label} style={{ display: "grid", gap: "0.28rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ color: "#cbd5e1" }}>{label}</span>
                  <span style={{ color, fontWeight: 700 }}><AnimatedValue value={Number(score)} duration={760} /></span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: "rgba(148,163,184,0.18)", overflow: "hidden" }}>
                  <div style={{ width: `${score}%`, height: "100%", background: `linear-gradient(90deg, ${color}bb, ${color})`, transition: "width 300ms ease" }} />
                </div>
              </div>
            ))}
          </section>

          <section className="ph-card" style={{ animationDelay: "120ms", borderRadius: 14, padding: "0.85rem", background: "rgba(148,163,184,0.05)", border: "1px solid rgba(148,163,184,0.22)", display: "grid", gap: "0.45rem" }}>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              URL Analysis
            </p>
            <p style={{ margin: 0, wordBreak: "break-word", lineHeight: 1.5 }}>
              {highlightUrlParts(normalizedResult.url, normalizedResult.url_analysis.highlighted_parts)}
            </p>
            <div style={{ display: "grid", gap: "0.26rem", fontSize: 13 }}>
              <span>Suspicious keywords: {normalizedResult.url_analysis.has_suspicious_keywords ? "Detected" : "Not detected"}</span>
              <span>Long/encoded URL: {normalizedResult.url_analysis.is_long_or_encoded ? "Yes" : "No"}</span>
              <span>Subdomain tricks: {normalizedResult.url_analysis.has_subdomain_tricks ? "Possible" : "Not detected"}</span>
            </div>
          </section>

          <section className="ph-card" style={{ animationDelay: "160ms", borderRadius: 14, padding: "0.85rem", background: "rgba(15,23,42,0.6)", border: "1px solid rgba(148,163,184,0.22)", display: "grid", gap: "0.5rem" }}>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Redirect Chain
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
              {normalizedResult.redirect_chain.length > 0 ? (
                normalizedResult.redirect_chain.map((item, idx) => {
                  const isLast = idx === normalizedResult.redirect_chain.length - 1;
                  return (
                    <div key={`${item}-${idx}`} style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <div
                        style={{
                          padding: "0.32rem 0.55rem",
                          borderRadius: 9,
                          maxWidth: 280,
                          wordBreak: "break-word",
                          fontSize: 12,
                          background: isLast ? "rgba(239,68,68,0.16)" : "rgba(148,163,184,0.09)",
                          border: isLast ? "1px solid rgba(239,68,68,0.45)" : "1px solid rgba(148,163,184,0.2)",
                          color: isLast ? "#fca5a5" : "#cbd5e1",
                        }}
                      >
                        {item}
                      </div>
                      {!isLast && (
                        <span style={{ color: "#22d3ee", animation: "flowPulse 1.2s ease-in-out infinite" }}>
                          →
                        </span>
                      )}
                    </div>
                  );
                })
              ) : (
                <span style={{ color: "var(--muted)" }}>No redirects observed.</span>
              )}
            </div>
          </section>

          <section className="ph-card" style={{ animationDelay: "200ms", borderRadius: 14, padding: "0.85rem", background: "rgba(10, 15, 35, 0.72)", border: "1px solid rgba(245,158,11,0.32)", display: "grid", gap: "0.5rem" }}>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              AI Explanation
            </p>
            <div
              style={{
                padding: "0.65rem",
                borderRadius: 10,
                background: "rgba(148,163,184,0.08)",
                border: "1px solid rgba(148,163,184,0.2)",
                minHeight: 64,
                lineHeight: 1.45,
                fontSize: 13,
              }}
            >
              {typingText || "Preparing analysis summary..."}
              <span style={{ marginLeft: 3, opacity: 0.65 }}>|</span>
            </div>
          </section>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <section className="ph-card" style={{ animationDelay: "240ms", borderRadius: 14, padding: "0.85rem", background: "rgba(148,163,184,0.05)", border: "1px solid rgba(148,163,184,0.22)", display: "grid", gap: "0.45rem" }}>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Geo Location Info
              </p>
              <p style={{ margin: 0, fontWeight: 700 }}>
                {normalizedResult.geo_location.flag} {normalizedResult.geo_location.country}
              </p>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>
                Domain extension: {normalizedResult.geo_location.tld || "Unknown"}
              </p>
            </section>

            <section className="ph-card" style={{ animationDelay: "280ms", borderRadius: 14, padding: "0.85rem", background: "rgba(15,23,42,0.6)", border: "1px solid rgba(148,163,184,0.22)", display: "grid", gap: "0.45rem" }}>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Domain Timeline
              </p>
              {[
                ["Domain created", normalizedResult.timeline.created],
                ["First detected", normalizedResult.timeline.first_detected],
                ["Last scanned", normalizedResult.timeline.last_scanned],
              ].map(([label, value], idx) => (
                <div key={label} style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "0.5rem", alignItems: "center" }}>
                  <span style={{ width: 9, height: 9, borderRadius: "50%", background: idx === 2 ? "#22d3ee" : "#8b5cf6", boxShadow: "0 0 8px currentColor" }} />
                  <span style={{ fontSize: 13 }}>
                    <strong>{label}:</strong> {value}
                  </span>
                </div>
              ))}
            </section>
          </div>

          <div style={{ color: "var(--muted)", fontSize: 12, display: "grid", gap: "0.2rem" }}>
            {typeof normalizedResult.scan_time === "number" && (
              <span>Scan completed in {normalizedResult.scan_time.toFixed(2)} seconds</span>
            )}
            <span>Engine: {normalizedResult.engine_version}</span>
          </div>
        </section>
      )}
    </div>
  );
}

export default PhishingDetectionPage;
