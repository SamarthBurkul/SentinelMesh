import { useState, useEffect } from "react";

const API_BASE = "http://localhost:8000/api";

// ─────────────────────────────────────────────────────────────────────────────
// useCountUp  —  smooth animated counter
// ─────────────────────────────────────────────────────────────────────────────
function useCountUp(target, duration = 1800) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

// ─────────────────────────────────────────────────────────────────────────────
// StatCard
// ─────────────────────────────────────────────────────────────────────────────
function StatCard({ label, value, suffix = "", icon, color, subtext }) {
  const count = useCountUp(value);
  const rgbMap = {
    "#6A00FF": "106,0,255",
    "#00F5FF": "0,245,255",
    "#FF006E": "255,0,110",
    "#FFB800": "255,184,0",
  };
  const rgb = rgbMap[color] || "106,0,255";

  return (
    <div
      className="stat-card"
      style={{
        background: "rgba(255,255,255,0.03)",
        backdropFilter: "blur(20px)",
        border: `1px solid rgba(${rgb},0.25)`,
        borderRadius: 16,
        padding: "22px 24px",
        transition: "all 0.3s",
        cursor: "default",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -20,
          right: -20,
          width: 90,
          height: 90,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color}22 0%, transparent 70%)`,
        }}
      />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div
            style={{
              color: "rgba(255,255,255,0.45)",
              fontSize: 11,
              fontFamily: "'Share Tech Mono', monospace",
              letterSpacing: 1.5,
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontFamily: "'Orbitron', monospace",
              fontWeight: 800,
              fontSize: 32,
              color: "#fff",
              textShadow: `0 0 20px ${color}88`,
            }}
          >
            {count.toLocaleString()}
            {suffix}
          </div>
          {subtext && (
            <div
              style={{
                color: "rgba(255,255,255,0.3)",
                fontSize: 11,
                fontFamily: "monospace",
                marginTop: 4,
              }}
            >
              {subtext}
            </div>
          )}
        </div>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: `linear-gradient(135deg,${color}33,${color}11)`,
            border: `1px solid ${color}44`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            boxShadow: `0 0 20px ${color}33`,
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LineChart  —  receives `data` prop: [{time, threats}, ...]
// ─────────────────────────────────────────────────────────────────────────────
function LineChart({ data = [] }) {
  const [tooltip, setTooltip] = useState(null);
  const W = 600;
  const H = 180;
  const PAD = { t: 20, r: 20, b: 40, l: 40 };
  const chartW = W - PAD.l - PAD.r;
  const chartH = H - PAD.t - PAD.b;

  if (!data.length) return null;

  const maxV = Math.max(...data.map((d) => d.threats), 1);
  const pts = data.map((d, i) => ({
    x: PAD.l + (i / (data.length - 1)) * chartW,
    y: PAD.t + chartH - (d.threats / maxV) * chartH,
    ...d,
  }));
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaD = `${pathD} L${pts[pts.length - 1].x},${PAD.t + chartH} L${pts[0].x},${PAD.t + chartH} Z`;

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.03)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(106,0,255,0.2)",
        borderRadius: 16,
        padding: "20px 24px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <div
            style={{
              fontFamily: "'Orbitron', monospace",
              fontWeight: 700,
              color: "#fff",
              fontSize: 14,
              marginBottom: 2,
            }}
          >
            Threat Activity Over Time
          </div>
          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, fontFamily: "monospace" }}>
            Last 24 hours · Live data
          </div>
        </div>
        <div
          style={{
            padding: "4px 12px",
            borderRadius: 20,
            background: "rgba(106,0,255,0.15)",
            border: "1px solid rgba(106,0,255,0.3)",
            color: "#a16bff",
            fontSize: 11,
            fontFamily: "'Share Tech Mono', monospace",
          }}
        >
          {data.length} data points
        </div>
      </div>
      <div style={{ position: "relative", width: "100%" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", overflow: "visible" }}>
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6A00FF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#00F5FF" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6A00FF" />
              <stop offset="100%" stopColor="#00F5FF" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
            <line
              key={i}
              x1={PAD.l}
              y1={PAD.t + chartH * t}
              x2={PAD.l + chartW}
              y2={PAD.t + chartH * t}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
              strokeDasharray={t === 1 ? "none" : "4,4"}
            />
          ))}

          <path d={areaD} fill="url(#areaGrad)" />

          <path
            d={pathD}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth="2.5"
            filter="url(#glow)"
            style={{ strokeLinejoin: "round", strokeLinecap: "round" }}
          />

          {pts.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={4}
              fill={p.threats > 80 ? "#FF006E" : "#6A00FF"}
              stroke="#0D0D0D"
              strokeWidth="2"
              filter="url(#glow)"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setTooltip(p)}
              onMouseLeave={() => setTooltip(null)}
            />
          ))}

          {pts
            .filter((_, i) => i % Math.floor(data.length / 6) === 0)
            .map((p, i) => (
              <text
                key={i}
                x={p.x}
                y={H - 8}
                textAnchor="middle"
                fill="rgba(255,255,255,0.3)"
                fontSize="9"
                fontFamily="monospace"
              >
                {p.time}
              </text>
            ))}

          {tooltip && (
            <g>
              <rect
                x={tooltip.x - 38}
                y={tooltip.y - 42}
                width={76}
                height={34}
                rx={6}
                fill="rgba(13,13,13,0.95)"
                stroke="rgba(106,0,255,0.5)"
                strokeWidth="1"
              />
              <text
                x={tooltip.x}
                y={tooltip.y - 25}
                textAnchor="middle"
                fill="#00F5FF"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
              >
                {tooltip.threats} threats
              </text>
              <text
                x={tooltip.x}
                y={tooltip.y - 14}
                textAnchor="middle"
                fill="rgba(255,255,255,0.5)"
                fontSize="9"
                fontFamily="monospace"
              >
                {tooltip.time}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AttackDistribution  —  receives `data` prop: { Malware: 40, Phishing: 25, … }
// ─────────────────────────────────────────────────────────────────────────────
const SLICE_COLORS = ["#FF006E", "#6A00FF", "#00F5FF", "#FFB800", "#00F5A0"];

function AttackDistribution({ data = {} }) {
  const entries = Object.entries(data);
  if (!entries.length) return null;

  const attackTypes = entries.map(([name, value], i) => ({
    name,
    value,
    color: SLICE_COLORS[i % SLICE_COLORS.length],
  }));

  const total = attackTypes.reduce((s, d) => s + d.value, 0) || 1;
  let cumulAngle = -Math.PI / 2;
  const R = 60;
  const cx = 85;
  const cy = 85;

  const slices = attackTypes.map((d) => {
    const angle = (d.value / total) * 2 * Math.PI;
    const startAngle = cumulAngle;
    cumulAngle += angle;
    const x1 = cx + R * Math.cos(startAngle);
    const y1 = cy + R * Math.sin(startAngle);
    const x2 = cx + R * Math.cos(cumulAngle);
    const y2 = cy + R * Math.sin(cumulAngle);
    const large = angle > Math.PI ? 1 : 0;
    return { ...d, path: `M${cx},${cy} L${x1},${y1} A${R},${R} 0 ${large} 1 ${x2},${y2} Z` };
  });

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.03)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(0,245,255,0.2)",
        borderRadius: 16,
        padding: "20px 24px",
      }}
    >
      <div
        style={{
          fontFamily: "'Orbitron', monospace",
          fontWeight: 700,
          color: "#fff",
          fontSize: 14,
          marginBottom: 4,
        }}
      >
        Attack Distribution
      </div>
      <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, fontFamily: "monospace", marginBottom: 16 }}>
        By category · This month
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <svg viewBox="0 0 170 170" style={{ width: 130, flexShrink: 0 }}>
          <defs>
            {attackTypes.map((_, i) => (
              <filter key={i} id={`glowAt${i}`}>
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            ))}
          </defs>
          {slices.map((s, i) => (
            <path key={i} d={s.path} fill={s.color} opacity="0.85" stroke="#0D0D0D" strokeWidth="2" filter={`url(#glowAt${i})`} />
          ))}
          <circle cx={cx} cy={cy} r={32} fill="rgba(13,13,13,0.95)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <text x={cx} y={cy - 4} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800" fontFamily="'Orbitron', monospace">
            {total}
          </text>
          <text x={cx} y={cy + 10} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="7" fontFamily="monospace">
            TOTAL
          </text>
        </svg>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          {attackTypes.map((d, i) => (
            <div key={i}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "'Share Tech Mono', monospace" }}>{d.name}</span>
                <span style={{ color: d.color, fontSize: 12, fontWeight: 700, fontFamily: "monospace" }}>{d.value}%</span>
              </div>
              <div style={{ height: 5, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    borderRadius: 3,
                    width: `${d.value}%`,
                    background: `linear-gradient(90deg, ${d.color}, ${d.color}88)`,
                    boxShadow: `0 0 8px ${d.color}66`,
                    transition: "width 1s ease",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ThreatMap  —  purely decorative / static visual
// ─────────────────────────────────────────────────────────────────────────────
const MAP_DOTS = [
  { x: 25, y: 35, size: 8, delay: 0 },
  { x: 48, y: 28, size: 6, delay: 0.4 },
  { x: 62, y: 45, size: 10, delay: 0.8 },
  { x: 78, y: 30, size: 7, delay: 0.2 },
  { x: 35, y: 60, size: 9, delay: 0.6 },
  { x: 55, y: 55, size: 6, delay: 1.0 },
  { x: 70, y: 65, size: 8, delay: 0.3 },
  { x: 20, y: 70, size: 5, delay: 0.7 },
  { x: 85, y: 50, size: 7, delay: 0.5 },
];

function ThreatMap() {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.03)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(0,245,255,0.2)",
        borderRadius: 16,
        padding: "20px 24px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: "'Orbitron', monospace", fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 2 }}>
            Live Threat Map
          </div>
          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, fontFamily: "monospace" }}>
            Global attack origin tracking
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {[{ c: "#FF006E", l: "High" }, { c: "#FFB800", l: "Mid" }, { c: "#6A00FF", l: "Low" }].map((b) => (
            <div key={b.l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: b.c, boxShadow: `0 0 6px ${b.c}` }} />
              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, fontFamily: "monospace" }}>{b.l}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          height: 200,
          borderRadius: 10,
          overflow: "hidden",
          background: "linear-gradient(180deg, rgba(0,10,30,0.8) 0%, rgba(0,5,20,0.9) 100%)",
          border: "1px solid rgba(0,245,255,0.1)",
        }}
      >
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.15 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={`${i * 10}%`} x2="100%" y2={`${i * 10}%`} stroke="#00F5FF" strokeWidth="0.5" />
          ))}
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={`v${i}`} x1={`${i * 5.56}%`} y1="0" x2={`${i * 5.56}%`} y2="100%" stroke="#00F5FF" strokeWidth="0.5" />
          ))}
        </svg>

        {MAP_DOTS.map((dot, i) => (
          <div key={i} style={{ position: "absolute", left: `${dot.x}%`, top: `${dot.y}%`, transform: "translate(-50%,-50%)" }}>
            <div
              style={{
                position: "absolute",
                width: dot.size * 4,
                height: dot.size * 4,
                borderRadius: "50%",
                background: i % 3 === 0 ? "#FF006E" : i % 3 === 1 ? "#6A00FF" : "#00F5FF",
                opacity: 0,
                transform: "translate(-50%,-50%)",
                animation: `mapPulse 2s ${dot.delay}s infinite`,
              }}
            />
            <div
              style={{
                width: dot.size,
                height: dot.size,
                borderRadius: "50%",
                background: i % 3 === 0 ? "#FF006E" : i % 3 === 1 ? "#6A00FF" : "#00F5FF",
                boxShadow: `0 0 ${dot.size * 2}px ${i % 3 === 0 ? "#FF006E" : i % 3 === 1 ? "#6A00FF" : "#00F5FF"}`,
                position: "relative",
              }}
            />
          </div>
        ))}

        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          {MAP_DOTS.slice(0, 6).map((dot, i) => (
            <line
              key={i}
              x1={`${dot.x}%`}
              y1={`${dot.y}%`}
              x2={`${MAP_DOTS[(i + 3) % MAP_DOTS.length].x}%`}
              y2={`${MAP_DOTS[(i + 3) % MAP_DOTS.length].y}%`}
              stroke="rgba(106,0,255,0.2)"
              strokeWidth="1"
              strokeDasharray="4,4"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// IncidentsTable  —  receives `data` prop and `total` count
// ─────────────────────────────────────────────────────────────────────────────
function IncidentsTable({ data = [] }) {
  const statusStyle = (s) =>
    ({
      Blocked:  { bg: "rgba(0,245,160,0.12)",  color: "#00F5A0", border: "rgba(0,245,160,0.3)"  },
      Detected: { bg: "rgba(255,184,0,0.12)",   color: "#FFB800", border: "rgba(255,184,0,0.3)"  },
      Failed:   { bg: "rgba(255,0,110,0.12)",   color: "#FF006E", border: "rgba(255,0,110,0.3)"  },
    }[s] ?? { bg: "rgba(255,255,255,0.07)", color: "#fff", border: "rgba(255,255,255,0.2)" });

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.03)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(106,0,255,0.2)",
        borderRadius: 16,
        padding: "20px 24px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <div style={{ fontFamily: "'Orbitron', monospace", fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 2 }}>
            Recent Incidents
          </div>
          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, fontFamily: "monospace" }}>
            {data.length} events shown
          </div>
        </div>
        <button
          style={{
            padding: "6px 14px",
            borderRadius: 8,
            cursor: "pointer",
            background: "rgba(106,0,255,0.15)",
            border: "1px solid rgba(106,0,255,0.3)",
            color: "#a16bff",
            fontSize: 11,
            fontFamily: "'Share Tech Mono', monospace",
          }}
        >
          View All →
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Time", "Attack Type", "Source IP", "Status"].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: "left",
                    padding: "8px 12px",
                    color: "rgba(255,255,255,0.3)",
                    fontSize: 10,
                    fontFamily: "'Share Tech Mono', monospace",
                    letterSpacing: 1.5,
                    textTransform: "uppercase",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => {
              const st = statusStyle(row.status);
              return (
                <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }} className="table-row">
                  <td style={{ padding: "11px 12px", fontFamily: "monospace", fontSize: 12, color: "rgba(255,255,255,0.45)" }}>{row.time}</td>
                  <td style={{ padding: "11px 12px", fontFamily: "'Share Tech Mono', monospace", fontSize: 12, color: "#fff" }}>{row.type}</td>
                  <td style={{ padding: "11px 12px", fontFamily: "monospace", fontSize: 12, color: "#00F5FF" }}>{row.source}</td>
                  <td style={{ padding: "11px 12px" }}>
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: 20,
                        fontSize: 10,
                        fontFamily: "'Share Tech Mono', monospace",
                        fontWeight: 700,
                        background: st.bg,
                        color: st.color,
                        border: `1px solid ${st.border}`,
                        boxShadow: `0 0 8px ${st.color}33`,
                      }}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CircularProgress
// ─────────────────────────────────────────────────────────────────────────────
function CircularProgress({ value, label, color, size = 80 }) {
  const r = 28;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} style={{ width: size, height: size, transform: "rotate(-90deg)" }}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: "stroke-dashoffset 1.2s ease" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "'Orbitron', monospace",
            fontWeight: 700,
            fontSize: 13,
            color: "#fff",
          }}
        >
          {value}%
        </div>
      </div>
      <div
        style={{
          color: "rgba(255,255,255,0.5)",
          fontSize: 10,
          fontFamily: "'Share Tech Mono', monospace",
          letterSpacing: 0.5,
          textAlign: "center",
        }}
      >
        {label}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SystemHealth  —  static decorative component (no external data needed)
// ─────────────────────────────────────────────────────────────────────────────
function SystemHealth() {
  const metrics = [
    { label: "Firewall",   value: 97, color: "#00F5A0" },
    { label: "AI Engine",  value: 84, color: "#6A00FF"  },
    { label: "Network",    value: 72, color: "#00F5FF"  },
    { label: "Protection", value: 91, color: "#FFB800"  },
  ];

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.03)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(0,245,255,0.2)",
        borderRadius: 16,
        padding: "20px 24px",
      }}
    >
      <div style={{ fontFamily: "'Orbitron', monospace", fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 4 }}>
        System Health
      </div>
      <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, fontFamily: "monospace", marginBottom: 20 }}>
        Core subsystems status
      </div>
      <div style={{ display: "flex", justifyContent: "space-around" }}>
        {metrics.map((m) => (
          <CircularProgress key={m.label} {...m} />
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LoadingSpinner
// ─────────────────────────────────────────────────────────────────────────────
function LoadingSpinner() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 300,
        gap: 16,
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          border: "3px solid rgba(106,0,255,0.2)",
          borderTop: "3px solid #6A00FF",
          borderRadius: "50%",
          animation: "spin 0.9s linear infinite",
        }}
      />
      <div style={{ color: "rgba(0,245,255,0.7)", fontFamily: "'Share Tech Mono', monospace", fontSize: 13 }}>
        Loading dashboard data…
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DashboardContent  —  fetches all data, wires props
// ─────────────────────────────────────────────────────────────────────────────
function DashboardContent() {
  const [stats, setStats] = useState({
    total_threats: 0,
    active_alerts: 0,
    blocked_ips: 0,
    risk_score: 0,
  });
  const [threats, setThreats] = useState([]);        // [{time, threats}]
  const [attackTypes, setAttackTypes] = useState({}); // {Malware: 40, …}
  const [incidents, setIncidents] = useState([]);    // [{time, type, source, status}]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAll() {
      try {
        setLoading(true);
        setError(null);

        const [statsRes, threatRes, attackRes, recentRes] = await Promise.all([
          fetch(`${API_BASE}/dashboard/stats`),
          fetch(`${API_BASE}/dashboard/threats`),
          fetch(`${API_BASE}/dashboard/attack-types`),
          fetch(`${API_BASE}/dashboard/recent`),
        ]);

        if (!statsRes.ok || !threatRes.ok || !attackRes.ok || !recentRes.ok) {
          throw new Error("One or more API endpoints returned an error.");
        }

        const [statsData, threatData, attackData, recentData] = await Promise.all([
          statsRes.json(),
          threatRes.json(),
          attackRes.json(),
          recentRes.json(),
        ]);

        setStats(statsData);
        setThreats(threatData.data ?? []);
        setAttackTypes(attackData.data ?? {});
        setIncidents(recentData.data ?? []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setError(err.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }

    fetchAll();
  }, []);

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div
        style={{
          padding: "24px",
          borderRadius: 12,
          background: "rgba(255,0,110,0.08)",
          border: "1px solid rgba(255,0,110,0.3)",
          color: "#FF006E",
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: 13,
          textAlign: "center",
        }}
      >
        ⚠ {error}
        <div style={{ color: "rgba(255,255,255,0.4)", marginTop: 8, fontSize: 11 }}>
          Make sure the backend is running at <code>http://localhost:8000</code>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-content">
      {/* ── Stats row ────────────────────────────────── */}
      <div className="stats-grid">
        <StatCard label="Total Threats"  value={stats.total_threats} icon="🛡"  color="#6A00FF" />
        <StatCard label="Active Alerts"  value={stats.active_alerts} icon="⚠️" color="#FF006E" />
        <StatCard label="Blocked IPs"    value={stats.blocked_ips}   icon="🚫" color="#00F5FF" />
        <StatCard label="AI Risk Score"  value={stats.risk_score}    icon="🤖" color="#FFB800" suffix="%" />
      </div>

      {/* ── Charts row ───────────────────────────────── */}
      <div className="charts-grid">
        <LineChart data={threats} />
        <AttackDistribution data={attackTypes} />
      </div>

      {/* ── Map + Health row ─────────────────────────── */}
      <div className="map-health-grid">
        <ThreatMap />
        <SystemHealth />
      </div>

      {/* ── Incidents table ──────────────────────────── */}
      <IncidentsTable data={incidents} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DashboardPage  —  root export
// ─────────────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;800;900&family=Share+Tech+Mono&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .dashboard-wrapper {
          width: 100%;
          max-width: 1280px;
          margin: 0 auto;
          padding: 20px;
          font-family: 'Share Tech Mono', monospace;
        }

        .dashboard-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 340px;
          gap: 16px;
        }

        .map-health-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 340px;
          gap: 16px;
        }

        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: rgba(255,255,255,0.03); }
        ::-webkit-scrollbar-thumb { background: rgba(106,0,255,0.4); border-radius: 3px; }

        @keyframes mapPulse {
          0%   { transform: translate(-50%,-50%) scale(0); opacity: 0.7; }
          100% { transform: translate(-50%,-50%) scale(4); opacity: 0; }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .stat-card:hover {
          transform: translateY(-3px) scale(1.01);
          box-shadow: 0 8px 40px rgba(106,0,255,0.2), 0 0 0 1px rgba(0,245,255,0.15);
        }

        .table-row:hover {
          background: rgba(106,0,255,0.06);
        }

        @media (max-width: 1100px) {
          .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .charts-grid, .map-health-grid { grid-template-columns: 1fr; }
        }

        @media (max-width: 640px) {
          .dashboard-wrapper { padding: 12px; }
          .stats-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <section className="dashboard-wrapper">
        <DashboardContent />
      </section>
    </>
  );
}
