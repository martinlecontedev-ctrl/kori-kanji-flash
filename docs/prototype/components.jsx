// Shared UI components for Kanji Flash

const { useState, useEffect, useMemo, useRef } = React;

// ============ NAV ============
function Nav({ view, setView }) {
  const links = [
    { id: "home", label: "Home" },
    { id: "discover", label: "Discover" },
    { id: "review", label: "Review" },
    { id: "detail", label: "Browse" },
  ];
  return (
    <nav className="nav">
      <div className="nav-brand" onClick={() => setView("home")} style={{cursor:"pointer"}}>
        <div className="nav-seal jp">氷</div>
        <div className="nav-title">Kōri<span className="jp">氷 · kanji flash</span></div>
      </div>
      <div className="nav-links">
        {links.map(l => (
          <a key={l.id}
             className={view === l.id ? "active" : ""}
             onClick={() => setView(l.id)}
             style={{cursor:"pointer"}}>
            {l.label}
          </a>
        ))}
      </div>
      <div className="nav-user">
        <span style={{color:"var(--muted)"}}>Akira</span>
        <div className="avatar">A</div>
      </div>
    </nav>
  );
}

// ============ ENSŌ RING ============
function Enso({ size = 180, stroke = 3, progress = 0.6, color = "var(--ink)", track = "var(--hairline)", children }) {
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * progress;
  // Start at top, rotate so there's a small "opening" like ensō
  return (
    <div className="enso-wrap" style={{width: size, height: size}}>
      <svg width={size} height={size} style={{display:"block", transform:"rotate(-90deg)"}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
          style={{transition: "stroke-dasharray 600ms ease"}}
        />
      </svg>
      <div className="enso-label">{children}</div>
    </div>
  );
}

// ============ STAT TILE ============
function Stat({ eyebrow, value, unit, footer }) {
  return (
    <div style={{padding:"24px 0"}}>
      <div className="eyebrow">{eyebrow}</div>
      <div style={{display:"flex", alignItems:"baseline", gap:8, marginTop:12}}>
        <div className="num" style={{fontSize:48, lineHeight:1, color:"var(--ink)"}}>{value}</div>
        {unit && <div className="mono" style={{color:"var(--muted)", fontSize:14}}>{unit}</div>}
      </div>
      {footer && <div className="small" style={{marginTop:12}}>{footer}</div>}
    </div>
  );
}

// ============ LEVEL BADGE ============
function LevelBadge({ level, size = "md" }) {
  const sizes = {
    sm: { p: "2px 8px", fs: 10 },
    md: { p: "4px 10px", fs: 11 },
    lg: { p: "6px 14px", fs: 13 },
  };
  const s = sizes[size];
  return (
    <span className="mono" style={{
      display:"inline-flex", alignItems:"center",
      padding: s.p, fontSize: s.fs,
      border:"1px solid var(--hairline-strong)",
      letterSpacing:"0.1em", color:"var(--ink-soft)",
      borderRadius: 2,
    }}>{level}</span>
  );
}

// ============ KANJI GLYPH ============
function KanjiGlyph({ ch, size = 120, color = "var(--ink)" }) {
  return (
    <span className="jp" style={{
      fontSize: size,
      lineHeight: 1,
      color,
      fontWeight: 400,
      display: "inline-block",
    }}>{ch}</span>
  );
}

// Export to global
Object.assign(window, { Nav, Enso, Stat, LevelBadge, KanjiGlyph });
