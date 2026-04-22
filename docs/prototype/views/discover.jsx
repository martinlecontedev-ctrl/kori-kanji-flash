// Discover view — introduce 1 new kanji at a time

function DiscoverView({ setView }) {
  const K = window.KANJI;
  // Sequence of new kanji to learn today (fresh picks)
  const queue = [K[15], K[16], K[17], K[18], K[19], K[14]];
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState("intro"); // intro → breakdown → example → added
  const k = queue[idx];

  const next = () => {
    if (stage === "intro") setStage("breakdown");
    else if (stage === "breakdown") setStage("example");
    else if (stage === "example") setStage("added");
    else {
      if (idx < queue.length - 1) { setIdx(idx + 1); setStage("intro"); }
      else setView("home");
    }
  };

  const stageLabel = {
    intro: "Meaning",
    breakdown: "Readings",
    example: "In context",
    added: "Saved",
  }[stage];

  return (
    <div style={{padding:"48px 0 96px"}}>
      {/* Session header */}
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
        <div>
          <div className="eyebrow">Discover · session {idx + 1} of {queue.length}</div>
          <div className="h3" style={{marginTop:8, fontWeight:400}}>Meet a new kanji</div>
        </div>
        <button className="btn btn-ghost" onClick={() => setView("home")}>
          <span style={{color:"var(--muted)"}}>Esc</span>
          <span>End session</span>
        </button>
      </div>

      {/* Progress dots */}
      <div style={{display:"flex", gap:6, marginTop:32}}>
        {queue.map((_, i) => (
          <div key={i} style={{
            height:2, flex:1,
            background: i < idx ? "var(--ink)" : i === idx ? "var(--accent)" : "var(--hairline)",
            transition:"background 400ms",
          }} />
        ))}
      </div>

      {/* Stage tabs */}
      <div style={{display:"flex", gap:40, marginTop:40, borderBottom:"1px solid var(--hairline)"}}>
        {["intro","breakdown","example","added"].map((s, i) => {
          const active = s === stage;
          const done = ["intro","breakdown","example","added"].indexOf(stage) > i;
          return (
            <div key={s} style={{
              padding:"12px 0",
              borderBottom: active ? "1px solid var(--ink)" : "1px solid transparent",
              marginBottom: -1,
              fontSize:12,
              letterSpacing:"0.08em",
              textTransform:"uppercase",
              fontFamily:"var(--font-mono)",
              color: active ? "var(--ink)" : done ? "var(--muted)" : "var(--muted-2)",
              transition:"all 200ms",
            }}>
              0{i+1} · {s === "intro" ? "Meaning" : s === "breakdown" ? "Readings" : s === "example" ? "Example" : "Save"}
            </div>
          );
        })}
      </div>

      {/* Main stage */}
      <div style={{display:"grid", gridTemplateColumns:"1.1fr 1fr", gap:80, marginTop:64, minHeight:420}}>
        {/* Left — kanji hero */}
        <div style={{display:"flex", flexDirection:"column", alignItems:"flex-start", gap:24}}>
          <div style={{display:"flex", gap:12, alignItems:"center"}}>
            <LevelBadge level={k.level} />
            <div className="mono small" style={{fontSize:11}}>{k.strokes} strokes</div>
            <div className="mono small" style={{fontSize:11}}>· freq #{k.freq}</div>
          </div>
          <div key={idx + stage} style={{
            animation: "fadeSlide 600ms ease",
          }}>
            <KanjiGlyph ch={k.c} size={280} color={stage === "added" ? "var(--accent)" : "var(--ink)"} />
          </div>
          {stage === "added" && (
            <div style={{display:"flex", alignItems:"center", gap:10, color:"var(--accent)"}}>
              <div style={{width:16, height:1, background:"var(--accent)"}} />
              <span className="eyebrow" style={{color:"var(--accent)"}}>Added to review queue</span>
            </div>
          )}
        </div>

        {/* Right — info */}
        <div style={{paddingTop:20}}>
          {stage === "intro" && (
            <div style={{animation:"fadeSlide 500ms ease"}}>
              <div className="eyebrow">Meaning</div>
              <div className="h1" style={{marginTop:16, lineHeight:1.15, maxWidth:420}}>
                {k.meaning.split(",")[0]}
              </div>
              {k.meaning.includes(",") && (
                <div className="body" style={{marginTop:16, color:"var(--muted)"}}>
                  also: {k.meaning.split(",").slice(1).join(", ").trim()}
                </div>
              )}
              <div style={{marginTop:48, paddingTop:24, borderTop:"1px solid var(--hairline)"}}>
                <div className="small" style={{lineHeight:1.7, maxWidth:400}}>
                  Take a moment to absorb the shape. Notice its balance and proportions — kanji carry meaning through form before sound.
                </div>
              </div>
            </div>
          )}

          {stage === "breakdown" && (
            <div style={{animation:"fadeSlide 500ms ease"}}>
              <div className="eyebrow">Readings</div>
              <div style={{marginTop:24, display:"flex", flexDirection:"column", gap:28}}>
                <div>
                  <div className="mono small" style={{fontSize:11, color:"var(--muted-2)"}}>音読み · ON'YOMI</div>
                  <div className="jp" style={{fontSize:36, marginTop:8, letterSpacing:"0.05em"}}>{k.on}</div>
                  <div className="small" style={{marginTop:4, fontStyle:"italic"}}>Chinese-derived reading, used in compounds</div>
                </div>
                <div>
                  <div className="mono small" style={{fontSize:11, color:"var(--muted-2)"}}>訓読み · KUN'YOMI</div>
                  <div className="jp" style={{fontSize:36, marginTop:8, letterSpacing:"0.05em"}}>{k.kun}</div>
                  <div className="small" style={{marginTop:4, fontStyle:"italic"}}>Native Japanese reading, used alone</div>
                </div>
              </div>
            </div>
          )}

          {stage === "example" && (
            <div style={{animation:"fadeSlide 500ms ease"}}>
              <div className="eyebrow">In context</div>
              <div style={{marginTop:24, display:"flex", flexDirection:"column", gap:24}}>
                {getExamples(k).map((ex, i) => (
                  <div key={i} style={{borderLeft:"1px solid var(--hairline-strong)", paddingLeft:20}}>
                    <div className="jp" style={{fontSize:26, letterSpacing:"0.02em"}}>{ex.jp}</div>
                    <div className="mono small" style={{marginTop:6, color:"var(--muted)"}}>{ex.reading}</div>
                    <div className="body" style={{marginTop:6}}>{ex.en}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stage === "added" && (
            <div style={{animation:"fadeSlide 500ms ease"}}>
              <div className="eyebrow">Saved to queue</div>
              <div className="h2" style={{marginTop:16, fontWeight:400, lineHeight:1.3}}>
                You'll see <span className="jp">{k.c}</span> again in <span className="mono">10 minutes</span>, then tomorrow, then in 3 days.
              </div>
              <div className="body" style={{marginTop:20, maxWidth:420}}>
                Spaced repetition works best when you trust the schedule. Don't cram.
              </div>
              <div style={{marginTop:40, display:"flex", gap:16, fontSize:13}}>
                <div style={{flex:1, padding:"16px 0", borderTop:"1px solid var(--hairline)"}}>
                  <div className="eyebrow">Next review</div>
                  <div className="num" style={{marginTop:8, fontSize:18}}>+10 min</div>
                </div>
                <div style={{flex:1, padding:"16px 0", borderTop:"1px solid var(--hairline)"}}>
                  <div className="eyebrow">Then</div>
                  <div className="num" style={{marginTop:8, fontSize:18}}>+1 day</div>
                </div>
                <div style={{flex:1, padding:"16px 0", borderTop:"1px solid var(--hairline)"}}>
                  <div className="eyebrow">Then</div>
                  <div className="num" style={{marginTop:8, fontSize:18}}>+3 days</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer actions */}
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:80, paddingTop:32, borderTop:"1px solid var(--hairline)"}}>
        <div className="small">
          {stage === "added"
            ? (idx < queue.length - 1 ? `Next: kanji ${idx + 2} of ${queue.length}` : "Session complete")
            : `Step ${["intro","breakdown","example","added"].indexOf(stage) + 1} of 4`}
        </div>
        <div style={{display:"flex", gap:12}}>
          {stage !== "intro" && stage !== "added" && (
            <button className="btn" onClick={() => {
              const stages = ["intro","breakdown","example","added"];
              setStage(stages[stages.indexOf(stage) - 1]);
            }}>Back</button>
          )}
          <button className="btn btn-primary" onClick={next}>
            {stage === "intro" ? "Show readings" :
             stage === "breakdown" ? "See examples" :
             stage === "example" ? "Add to queue" :
             idx < queue.length - 1 ? "Next kanji →" : "Finish session"}
          </button>
        </div>
      </div>
    </div>
  );
}

function getExamples(k) {
  const map = {
    "静": [
      { jp: "静かな夜", reading: "しずかな よる", en: "a quiet night" },
      { jp: "冷静", reading: "れいせい", en: "composure, calmness" },
    ],
    "森": [
      { jp: "森の中", reading: "もり の なか", en: "inside the forest" },
      { jp: "森林", reading: "しんりん", en: "woods, forest (formal)" },
    ],
    "海": [
      { jp: "海の音", reading: "うみ の おと", en: "the sound of the sea" },
      { jp: "海岸", reading: "かいがん", en: "seashore, coast" },
    ],
    "空": [
      { jp: "青い空", reading: "あおい そら", en: "blue sky" },
      { jp: "空気", reading: "くうき", en: "air, atmosphere" },
    ],
    "雨": [
      { jp: "雨が降る", reading: "あめ が ふる", en: "rain falls" },
      { jp: "梅雨", reading: "つゆ", en: "the rainy season" },
    ],
    "道": [
      { jp: "細い道", reading: "ほそい みち", en: "a narrow path" },
      { jp: "道具", reading: "どうぐ", en: "tool, implement" },
    ],
  };
  return map[k.c] || [{ jp: "—", reading: "—", en: "Example coming soon" }];
}

window.DiscoverView = DiscoverView;
