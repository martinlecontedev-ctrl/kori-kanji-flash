// Review view — SRS flashcards, tap to flip, rate Again/Hard/Good/Easy

function ReviewView({ setView }) {
  const K = window.KANJI;
  const queue = [K[0], K[2], K[7], K[12], K[13], K[17], K[14], K[11]];
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [results, setResults] = useState([]); // { rating: 'again'|'hard'|'good'|'easy' }

  const k = queue[idx];
  const done = idx >= queue.length;

  const rate = (rating) => {
    setResults([...results, { ch: k.c, rating }]);
    setFlipped(false);
    setIdx(idx + 1);
  };

  if (done) {
    return <ReviewSummary results={results} setView={setView} />;
  }

  const ratings = [
    { id: "again", label: "Again", interval: "10 min", color: "var(--seal)", key: "1" },
    { id: "hard", label: "Hard", interval: "1 day", color: "var(--warn)", key: "2" },
    { id: "good", label: "Good", interval: "4 days", color: "var(--accent)", key: "3" },
    { id: "easy", label: "Easy", interval: "10 days", color: "var(--ok)", key: "4" },
  ];

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === " ") { e.preventDefault(); setFlipped(f => !f); }
      else if (flipped && ["1","2","3","4"].includes(e.key)) {
        rate(ratings[parseInt(e.key) - 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, idx]);

  return (
    <div style={{padding:"48px 0 96px"}}>
      {/* Header */}
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
        <div>
          <div className="eyebrow">Review session</div>
          <div className="h3" style={{marginTop:8, fontWeight:400}}>
            <span className="num">{idx + 1}</span>
            <span style={{color:"var(--muted)"}}> / {queue.length}</span>
          </div>
        </div>
        <button className="btn btn-ghost" onClick={() => setView("home")}>
          <span style={{color:"var(--muted)"}}>Esc</span>
          <span>End session</span>
        </button>
      </div>

      {/* Thin progress */}
      <div style={{marginTop:24, height:1, background:"var(--hairline)", position:"relative"}}>
        <div style={{
          position:"absolute", left:0, top:-1, height:3,
          width:`${(idx / queue.length) * 100}%`,
          background:"var(--ink)",
          transition:"width 500ms ease",
        }} />
      </div>

      {/* Card */}
      <div style={{
        marginTop:56,
        display:"flex", flexDirection:"column", alignItems:"center",
      }}>
        <button
          onClick={() => setFlipped(!flipped)}
          style={{
            width:"100%", maxWidth:720,
            aspectRatio:"16/10",
            border:"1px solid var(--hairline-strong)",
            background: flipped ? "var(--paper-2)" : "var(--paper)",
            display:"flex", alignItems:"center", justifyContent:"center",
            position:"relative",
            cursor:"pointer",
            transition:"background 400ms",
          }}
        >
          {/* Corner marks */}
          <div style={{position:"absolute", top:16, left:16, display:"flex", gap:10, alignItems:"center"}}>
            <LevelBadge level={k.level} size="sm" />
            <div className="mono" style={{fontSize:10, color:"var(--muted-2)", letterSpacing:"0.1em"}}>
              {flipped ? "ANSWER" : "PROMPT"}
            </div>
          </div>
          <div style={{position:"absolute", top:16, right:16}}>
            <div className="mono" style={{fontSize:10, color:"var(--muted-2)", letterSpacing:"0.1em"}}>
              {k.strokes} 画
            </div>
          </div>

          {!flipped ? (
            <div style={{textAlign:"center", animation:"fadeSlide 400ms ease"}} key={`front-${idx}`}>
              <KanjiGlyph ch={k.c} size={200} />
              <div className="small" style={{marginTop:24, letterSpacing:"0.1em"}}>
                Space to reveal
              </div>
            </div>
          ) : (
            <div style={{textAlign:"center", padding:"0 32px", animation:"fadeSlide 400ms ease"}} key={`back-${idx}`}>
              <KanjiGlyph ch={k.c} size={80} color="var(--muted-2)" />
              <div className="h1" style={{marginTop:24, fontWeight:400}}>
                {k.meaning.split(",")[0]}
              </div>
              {k.meaning.includes(",") && (
                <div className="small" style={{marginTop:8}}>
                  {k.meaning.split(",").slice(1).join(", ").trim()}
                </div>
              )}
              <div style={{marginTop:32, display:"flex", justifyContent:"center", gap:48}}>
                <div>
                  <div className="mono" style={{fontSize:10, color:"var(--muted-2)", letterSpacing:"0.1em"}}>ON</div>
                  <div className="jp" style={{fontSize:22, marginTop:4}}>{k.on}</div>
                </div>
                <div style={{width:1, background:"var(--hairline)"}} />
                <div>
                  <div className="mono" style={{fontSize:10, color:"var(--muted-2)", letterSpacing:"0.1em"}}>KUN</div>
                  <div className="jp" style={{fontSize:22, marginTop:4}}>{k.kun}</div>
                </div>
              </div>
            </div>
          )}
        </button>

        {/* Rating buttons */}
        <div style={{
          width:"100%", maxWidth:720, marginTop:32,
          display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:12,
          opacity: flipped ? 1 : 0.35,
          pointerEvents: flipped ? "auto" : "none",
          transition: "opacity 300ms",
        }}>
          {ratings.map(r => (
            <button key={r.id} onClick={() => rate(r.id)}
              style={{
                padding:"20px 16px",
                border:"1px solid var(--hairline-strong)",
                background:"var(--paper)",
                textAlign:"left",
                transition:"all 200ms",
                cursor:"pointer",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = r.color; e.currentTarget.style.background = "var(--paper-2)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--hairline-strong)"; e.currentTarget.style.background = "var(--paper)"; }}
            >
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
                <div style={{fontSize:14, fontWeight:500}}>{r.label}</div>
                <div className="mono" style={{fontSize:10, color:"var(--muted-2)", border:"1px solid var(--hairline)", padding:"2px 6px"}}>{r.key}</div>
              </div>
              <div className="mono small" style={{marginTop:8, fontSize:11}}>
                +{r.interval}
              </div>
              <div style={{
                marginTop:12, height:2, width:"100%",
                background: r.color, opacity: 0.5,
              }} />
            </button>
          ))}
        </div>

        <div className="small" style={{marginTop:20, textAlign:"center"}}>
          {flipped ? "Rate honestly — the schedule depends on it." : "Try to recall the meaning before flipping."}
        </div>
      </div>
    </div>
  );
}

function ReviewSummary({ results, setView }) {
  const counts = results.reduce((a, r) => { a[r.rating] = (a[r.rating] || 0) + 1; return a; }, {});
  const correct = (counts.good || 0) + (counts.easy || 0) + (counts.hard || 0);
  const pct = Math.round((correct / results.length) * 100);
  return (
    <div style={{padding:"96px 0", display:"flex", flexDirection:"column", alignItems:"center", textAlign:"center"}}>
      <div className="eyebrow">Session complete</div>
      <div className="jp" style={{fontSize:120, marginTop:24, color:"var(--accent)"}}>完</div>
      <div className="h1" style={{marginTop:24, fontWeight:400}}>
        {results.length} cards reviewed
      </div>
      <div className="body" style={{marginTop:12}}>
        {pct}% retention today. Well done.
      </div>

      <div style={{marginTop:56, display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:0, minWidth:560, border:"1px solid var(--hairline)"}}>
        {[
          {id:"again", label:"Again", color:"var(--seal)"},
          {id:"hard", label:"Hard", color:"var(--warn)"},
          {id:"good", label:"Good", color:"var(--accent)"},
          {id:"easy", label:"Easy", color:"var(--ok)"},
        ].map((r, i) => (
          <div key={r.id} style={{padding:"20px", borderRight: i < 3 ? "1px solid var(--hairline)" : "none"}}>
            <div className="num" style={{fontSize:32}}>{counts[r.id] || 0}</div>
            <div className="eyebrow" style={{marginTop:8}}>{r.label}</div>
            <div style={{marginTop:10, height:2, background:r.color, opacity:0.5}} />
          </div>
        ))}
      </div>

      <div style={{marginTop:48, display:"flex", gap:12}}>
        <button className="btn" onClick={() => setView("home")}>Back to home</button>
        <button className="btn btn-primary" onClick={() => setView("discover")}>Learn new kanji →</button>
      </div>
    </div>
  );
}

window.ReviewView = ReviewView;
