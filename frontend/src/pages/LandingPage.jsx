import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Shield, Lock, Zap, MousePointer2, Cpu, Globe, Activity, Terminal, ChevronRight } from "lucide-react";

const APPROACH_CARDS = [
  {
    num: "01",
    title: "Vulnerability Radar",
    copy: "Continuous real-time scanning of your digital perimeter for zero-day threats and misconfigurations.",
  },
  {
    num: "02",
    title: "AI Response Engine",
    copy: "Automated threat intelligence processing to identify and neutralize phishing before it reaches your team.",
  },
  {
    num: "03",
    title: "Active Deception",
    copy: "Lure adversaries into hardened honeypots to capture their TTPs and protect your crown jewels.",
  },
];

const HELP_CARDS = [
  {
    title: "Immediate Response",
    icon: <Zap size={24} />,
    bullets: ["24/7 Monitoring", "Rapid Incident Triage", "Forensic Analysis"],
  },
  {
    title: "Strategic Defense",
    icon: <Shield size={24} />,
    bullets: ["Phishing Intel", "Malware Deep Analysis", "Risk Scoring"],
  },
  {
    title: "Red Team Simulations",
    icon: <Terminal size={24} />,
    bullets: ["Adversary Emulation", "Compromise Assessment", "Control Validation"],
  },
];

function LandingPage() {
  const [isSplashing, setIsSplashing] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSplashing(false);
    }, 4000);

    const revealElements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting) {
          entry.target.classList.add("reveal-active");
        }
      });
    }, { threshold: 0.1 });

    revealElements.forEach(el => observer.observe(el));

    return () => {
      clearTimeout(timer);
      revealElements.forEach(el => observer.unobserve(el));
    };
  }, []);

  return (
    <div className="landing-wrapper">
      <div className="bg-noise"></div>
      <div className="bg-grid"></div>
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .landing-wrapper {
          font-family: 'Plus Jakarta Sans', sans-serif;
          background-color: #020617;
          color: #f8fafc;
          overflow-x: hidden;
          margin: -2rem; /* Negate the App.jsx padding */
          position: relative;
        }

        /* --- Visual Depth & Shapes --- */
        .bg-grid {
          position: absolute;
          inset: 0;
          background-image: 
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
          background-size: 60px 60px;
          z-index: 0;
          pointer-events: none;
          mask-image: radial-gradient(circle at center, black, transparent 80%);
        }

        .bg-blob {
          position: absolute;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          filter: blur(120px);
          z-index: 0;
          pointer-events: none;
          opacity: 0.6;
        }

        .blob-1 { top: -10%; left: -10%; background: rgba(79, 224, 181, 0.15); animation: floatBlob 20s infinite alternate; }
        .blob-2 { bottom: 10%; right: -10%; background: rgba(127, 93, 255, 0.15); animation: floatBlob 25s infinite alternate-reverse; }

        .bg-noise {
          position: fixed;
          inset: 0;
          background-image: url('https://grainy-gradients.vercel.app/noise.svg');
          opacity: 0.15;
          z-index: 10;
          pointer-events: none;
          mix-blend-mode: overlay;
        }

        .reveal {
          opacity: 0;
          transform: translateY(40px);
          transition: all 1.2s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .reveal-active {
          opacity: 1;
          transform: translateY(0);
        }

        @keyframes floatBlob {
          from { transform: translate(0, 0) scale(1) rotate(0deg); }
          to { transform: translate(150px, 80px) scale(1.3) rotate(5deg); }
        }

        /* --- Splash Suite --- */
        .splash-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: #020617;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: splashExit 1s forwards 3s;
        }

        .splash-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          animation: splashEntrance 4s ease-in-out forwards;
        }

        .splash-logo-wrap {
          margin-bottom: 4rem;
          color: #4fe0b5;
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        /* --- Tech Ring System --- */
        .splash-logo-wrap::before {
          content: "";
          position: absolute;
          width: 280px;
          height: 280px;
          border: 2px solid rgba(79, 224, 181, 0.15);
          border-radius: 50%;
          border-top-color: #4fe0b5;
          animation: techRotate 3s linear infinite;
        }

        .splash-logo-wrap::after {
          content: "";
          position: absolute;
          width: 220px;
          height: 220px;
          border: 1px dashed rgba(127, 93, 255, 0.4);
          border-radius: 50%;
          animation: techRotate 6s linear reverse infinite;
        }

        /* --- Digital Scan Line --- */
        .scan-line {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, transparent, #4fe0b5, transparent);
          box-shadow: 0 0 15px #4fe0b5;
          animation: scanLine 2s linear infinite;
          opacity: 0.5;
        }

        @keyframes techRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes scanLine {
          0% { top: 0; opacity: 0; }
          50% { opacity: 0.8; }
          100% { top: 100%; opacity: 0; }
        }

        .splash-text-wrap {
          position: relative;
          display: inline-block;
        }

        .splash-underline {
          height: 4px;
          background: linear-gradient(90deg, #4fe0b5, #7f5dff);
          width: 0%;
          margin: 10px auto 0;
          border-radius: 999px;
          animation: underlineGrow 1.5s ease-out forwards 0.8s;
        }

        @keyframes underlineGrow {
          from { width: 0%; opacity: 0; }
          to { width: 100%; opacity: 1; }
        }

        @keyframes splashEntrance {
          0% { opacity: 0; transform: scale(0.9) translateY(20px); filter: blur(10px); }
          15% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); }
          85% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); }
          100% { opacity: 0; transform: scale(1.05) translateY(-20px); filter: blur(10px); }
        }

        @keyframes splashExit {
          0% { visibility: visible; }
          100% { visibility: hidden; pointer-events: none; }
        }

        /* --- Custom Navbar --- */
        .landing-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem 6%;
          position: fixed;
          top: 0;
          width: 100%;
          z-index: 100;
          background: rgba(2, 6, 23, 0.7);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .landing-logo {
          font-family: 'Outfit', sans-serif;
          font-size: 1.5rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 10px;
          background: linear-gradient(135deg, #4fe0b5, #7f5dff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .nav-links {
          display: flex;
          gap: 2.5rem;
          font-size: 0.95rem;
          font-weight: 500;
          color: #94a3b8;
        }

        .nav-link:hover { color: #4fe0b5; cursor: pointer; }

        .nav-cta {
          background: #4fe0b5;
          color: #020617;
          padding: 0.6rem 1.4rem;
          border-radius: 999px;
          font-weight: 700;
          text-decoration: none;
          transition: 0.3s;
        }
        .nav-cta:hover { transform: scale(1.05); box-shadow: 0 0 20px rgba(79, 224, 181, 0.4); }

        /* --- Hero Section --- */
        .hero {
          padding: 10rem 6% 6rem;
          min-height: 95vh;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: radial-gradient(circle at 10% 20%, rgba(127, 93, 255, 0.1) 0%, transparent 40%),
                      radial-gradient(circle at 90% 80%, rgba(79, 224, 181, 0.1) 0%, transparent 40%);
        }

        .hero-content { max-width: 600px; }

        .hero-title {
          font-family: 'Outfit', sans-serif;
          font-size: 4.2rem;
          font-weight: 800;
          line-height: 1.1;
          margin-bottom: 1.5rem;
          letter-spacing: -0.02em;
        }

        .hero-title span {
          background: linear-gradient(135deg, #4fe0b5 0%, #7f5dff 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-subtitle {
          font-size: 1.15rem;
          color: #94a3b8;
          line-height: 1.6;
          margin-bottom: 2.5rem;
          max-width: 500px;
        }

        .hero-btn {
          background: linear-gradient(135deg, #4fe0b5, #22c55e);
          color: #020617;
          padding: 1.1rem 2.4rem;
          border-radius: 12px;
          font-size: 1.1rem;
          font-weight: 700;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 12px;
          transition: 0.3s;
          box-shadow: 0 10px 25px rgba(34, 197, 94, 0.2);
        }

        .hero-btn:hover { transform: translateY(-4px); box-shadow: 0 15px 35px rgba(34, 197, 94, 0.3); }

        .hero-image-wrap {
          flex: 1;
          display: flex;
          justify-content: flex-end;
          position: relative;
        }

        .hero-image {
          width: 550px;
          height: auto;
          filter: drop-shadow(0 0 50px rgba(79, 224, 181, 0.15));
          animation: float 6s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }

        /* --- Approach Section --- */
        .section-label {
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 0.3em;
          color: #4fe0b5;
          font-weight: 700;
          font-size: 0.85rem;
          margin-bottom: 3rem;
        }

        .approach { padding: 8rem 6%; }
        .approach-header {
           display: flex;
           justify-content: space-between;
           align-items: flex-end;
           margin-bottom: 4rem;
        }
        .approach-title { font-family: 'Outfit', sans-serif; font-size: 3rem; max-width: 500px; }

        .approach-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .approach-card {
          padding: 3rem 2rem;
          border: 1px solid rgba(255, 255, 255, 0.05);
          background: rgba(255, 255, 255, 0.02);
          border-radius: 20px;
          transition: 0.3s;
        }
        .approach-card:hover { 
          background: rgba(255, 255, 255, 0.05); 
          border-color: #4fe0b5;
          transform: translateY(-8px);
        }

        .card-num { font-size: 1.2rem; font-weight: 800; color: #4fe0b5; margin-bottom: 1.5rem; display: block; }
        .card-title { font-size: 1.4rem; font-weight: 700; margin-bottom: 1rem; }
        .card-copy { color: #94a3b8; line-height: 1.6; font-size: 1rem; }

        /* --- How We Help --- */
        .help { padding: 8rem 6%; background: #010410; }
        .help-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }
        .help-card {
           background: #020617;
           border: 1px solid rgba(255, 255, 255, 0.08);
           padding: 2.5rem;
           border-radius: 24px;
        }
        .help-icon { color: #4fe0b5; margin-bottom: 1.5rem; }
        .help-title { font-size: 1.5rem; font-weight: 700; margin-bottom: 1.5rem; }
        .help-list { list-style: none; padding: 0; }
        .help-item {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
          color: #94a3b8;
          font-size: 0.95rem;
        }
        .help-dot { width: 6px; height: 6px; border-radius: 50%; background: #4fe0b5; }

        /* --- CTA Footer --- */
        .footer {
          padding: 6rem 6% 3rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4rem;
        }
        .footer-logo { font-size: 2.5rem; font-weight: 800; }
        .copyright { color: #64748b; font-size: 0.9rem; }

        @media (max-width: 1024px) {
          .hero { flex-direction: column; text-align: center; padding-top: 8rem; }
          .hero-image { width: 100%; max-width: 400px; margin-top: 3rem; }
          .approach-grid, .help-grid { grid-template-columns: 1fr; }
          .hero-title { font-size: 3rem; }
        }
      `}</style>

      {/* SPLASH SCREEN */}
      {isSplashing && (
        <div className="splash-overlay">
          <div className="splash-content">
            <div className="splash-logo-wrap">
              <Shield size={180} strokeWidth={1} style={{ filter: "drop-shadow(0 0 30px rgba(79, 224, 181, 0.4))" }} />
              <div className="scan-line"></div>
            </div>
            <div className="splash-text-wrap">
               <div style={{
                 fontFamily: "'Outfit', sans-serif",
                 fontSize: "4.5rem",
                 fontWeight: 800,
                 letterSpacing: "0.25em",
                 background: "linear-gradient(135deg, #4fe0b5, #7f5dff)",
                 WebkitBackgroundClip: "text",
                 WebkitTextFillColor: "transparent",
                 textTransform: "uppercase"
               }}>SentinelMesh</div>
               <div className="splash-underline"></div>
            </div>
          </div>
        </div>
      )}

      {/* NAV */}
      <nav className="landing-nav">
        <div className="landing-logo">
          <Shield size={28} /> SENTINEL MESH
        </div>
        <div className="nav-links">
          <span className="nav-link">Solutions</span>
          <span className="nav-link">Frameworks</span>
          <span className="nav-link">Intelligence</span>
          <span className="nav-link">Company</span>
        </div>
        <Link to="/dashboard" className="nav-cta">Go to Command Hub</Link>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content reveal">
          <h1 className="hero-title">
            Secure Your Assets With <span>Intelligent</span> Resilience
          </h1>
          <p className="hero-subtitle">
            SentinelMesh is an autonomous cybersecurity command hub designed to detect, 
            deceive, and defend against the next generation of digital adversaries.
          </p>
          <Link to="/dashboard" className="hero-btn">
            Get Started Now <ChevronRight size={20} />
          </Link>
        </div>
        <div className="hero-image-wrap reveal" style={{ transitionDelay: '0.2s' }}>
          <img 
            src="/cybersecurity_hero_graphic_1774641203871.png" 
            alt="Cyber Security Shield" 
            className="hero-image"
          />
        </div>
      </section>

      {/* APPROACH */}
      <section className="approach">
        <div className="section-label reveal">Our Approach</div>
        <div className="approach-header reveal">
           <h2 className="approach-title">Why Do You Need A Unified Hub?</h2>
           <Link to="/dashboard" className="hero-btn" style={{ padding: '0.8rem 1.6rem', fontSize: '0.9rem' }}>Learn More</Link>
        </div>
        <div className="approach-grid">
          {APPROACH_CARDS.map((card, idx) => (
            <div key={card.num} className="approach-card reveal" style={{ transitionDelay: `${idx * 0.15}s` }}>
              <span className="card-num">{card.num}</span>
              <h3 className="card-title">{card.title}</h3>
              <p className="card-copy">{card.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES / HELP */}
      <section className="help reveal">
        <div className="section-label">Capabilities</div>
        <h2 style={{ textAlign: 'center', fontSize: '3rem', marginBottom: '4rem', fontFamily: 'Outfit' }}>How We Can Help</h2>
        <div className="help-grid">
          {HELP_CARDS.map((card, idx) => (
            <div key={card.title} className="help-card reveal" style={{ transitionDelay: `${idx * 0.15}s` }}>
              <div className="help-icon">{card.icon}</div>
              <h3 className="help-title">{card.title}</h3>
              <ul className="help-list">
                {card.bullets.map(bullet => (
                  <li key={bullet} className="help-item">
                    <div className="help-dot"></div> {bullet}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="landing-logo footer-logo">
          <Shield size={42} /> SENTINEL MESH
        </div>
        <div className="nav-links">
          <span className="nav-link">Privacy Policy</span>
          <span className="nav-link">Terms of Service</span>
          <span className="nav-link">Cookie Policy</span>
        </div>
        <p className="copyright">© 2026 SentinelMesh Cyber Solutions. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default LandingPage;
