// Detail / Browse view — full kanji info page

function DetailView({ setView }) {
  const K = window.KANJI;
  const [selected, setSelected] = useState(14); // 道 by default
  const k = K[selected];

  const levelFilter = ["All","N5","N4","N3","N2","N1"];
  const [filter, setFilter] = useState("All");
  const filtered = K.map((kk, i) => ({ ...kk, i })).filter(kk => filter === "All" || kk.level === filter);

  return (
    <div style={{padding:"48px 0 96px", display:"grid", gridTemplateColumns:"280px 1fr", gap:64}}>
      {/* Sidebar — kanji list */}
      <aside style={{borderRight:"1px solid var(--hairline)", paddingRight:32, minHeight:600}}>
        <div className="eyebrow">Browse</div>
        <div className="h3" style={{marginTop:8, fontWeight:400}}>Your kanji</div>

        <div style={{display:"flex", gap:4, marginTop:24, flexWrap:"wrap"}}>
          {levelFilter.map(lv => (
            <button key={lv} onClick={() => setFilter(lv)}
              className="mono"
              style={{
                fontSize:11, padding:"4px 10px",
                border: filter === lv ? "1px solid var(--ink)" : "1px solid var(--hairline)",
                color: filter === lv ? "var(--ink)" : "var(--muted)",
                letterSpacing:"0.1em",
                transition:"all 200ms",
              }}>{lv}</button>
          ))}
        </div>

        <div style={{marginTop:24, display:"flex", flexDirection:"column"}}>
          {filtered.map(kk => (
            <button key={kk.i} onClick={() => setSelected(kk.i)}
              style={{
                display:"flex", alignItems:"center", gap:16,
                padding:"12px 0",
                borderBottom:"1px solid var(--hairline)",
                textAlign:"left",
                background: selected === kk.i ? "var(--paper-2)" : "transparent",
                paddingLeft: selected === kk.i ? 12 : 0,
                marginLeft: selected === kk.i ? -12 : 0,
                paddingRight: selected === kk.i ? 12 : 0,
                marginRight: selected === kk.i ? -12 : 0,
                transition:"all 200ms",
              }}>
              <KanjiGlyph ch={kk.c} size={28} color={selected === kk.i ? "var(--ink)" : "var(--ink-soft)"} />
              <div style={{flex:1, minWidth:0}}>
                <div style={{fontSize:13, color: selected === kk.i ? "var(--ink)" : "var(--ink-soft)", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>
                  {kk.meaning.split(",")[0]}
                </div>
                <div className="mono" style={{fontSize:10, color:"var(--muted-2)", letterSpacing:"0.05em", marginTop:2}}>
                  {kk.on.split(",")[0].trim()}
                </div>
              </div>
              <LevelBadge level={kk.level} size="sm" />
            </button>
          ))}
        </div>
      </aside>

      {/* Main detail */}
      <main>
        {/* Header row */}
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start"}}>
          <div>
            <div style={{display:"flex", gap:12, alignItems:"center"}}>
              <LevelBadge level={k.level} size="lg" />
              <div className="mono small" style={{fontSize:11}}>Jōyō · frequency #{k.freq}</div>
            </div>
            <div className="h3" style={{marginTop:16, fontWeight:400, color:"var(--muted)"}}>
              {k.meaning}
            </div>
          </div>
          <div style={{display:"flex", gap:10}}>
            <button className="btn btn-ghost"><span style={{color:"var(--muted)"}}>☆</span> Star</button>
            <button className="btn">Review now</button>
          </div>
        </div>

        {/* Hero kanji + stroke panel */}
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:0, marginTop:40, border:"1px solid var(--hairline)"}}>
          <div style={{padding:"56px 40px", display:"flex", alignItems:"center", justifyContent:"center", borderRight:"1px solid var(--hairline)", background:"var(--paper-2)"}}>
            <KanjiGlyph ch={k.c} size={260} />
          </div>
          <div style={{padding:"32px 40px"}}>
            <div className="eyebrow">Stroke order</div>
            <div style={{marginTop:16, display:"grid", gridTemplateColumns:"repeat(6, 1fr)", gap:8}}>
              {Array.from({length: k.strokes}).map((_, i) => (
                <div key={i} style={{
                  aspectRatio:"1",
                  border:"1px solid var(--hairline)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  position:"relative",
                }}>
                  <KanjiGlyph ch={k.c} size={28} color={`rgba(20,25,60,${Math.min(1, (i+1)/k.strokes)})`} />
                  <div className="mono" style={{position:"absolute", top:4, left:4, fontSize:9, color:"var(--muted-2)"}}>{String(i+1).padStart(2,"0")}</div>
                </div>
              ))}
            </div>
            <div className="small" style={{marginTop:16, fontStyle:"italic"}}>
              {k.strokes} strokes · radical <span className="jp" style={{fontSize:16, color:"var(--ink)"}}>{k.radical}</span>
            </div>

            <div style={{marginTop:32, paddingTop:24, borderTop:"1px solid var(--hairline)"}}>
              <div className="eyebrow">SRS state</div>
              <div style={{marginTop:12, display:"flex", gap:24}}>
                <div>
                  <div className="num" style={{fontSize:20}}>12</div>
                  <div className="small">seen</div>
                </div>
                <div>
                  <div className="num" style={{fontSize:20}}>97<span style={{fontSize:12, color:"var(--muted)"}}>%</span></div>
                  <div className="small">accuracy</div>
                </div>
                <div>
                  <div className="num" style={{fontSize:20}}>8d</div>
                  <div className="small">next review</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Readings */}
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:0, marginTop:40}}>
          <div style={{padding:"0 40px 0 0", borderRight:"1px solid var(--hairline)"}}>
            <div className="mono small" style={{fontSize:11, color:"var(--muted-2)"}}>音読み · ON'YOMI</div>
            <div className="jp" style={{fontSize:42, marginTop:12, letterSpacing:"0.05em"}}>{k.on}</div>
            <div className="small" style={{marginTop:8, fontStyle:"italic", maxWidth:320}}>
              Chinese-derived reading, used in compound words with other kanji.
            </div>
          </div>
          <div style={{padding:"0 0 0 40px"}}>
            <div className="mono small" style={{fontSize:11, color:"var(--muted-2)"}}>訓読み · KUN'YOMI</div>
            <div className="jp" style={{fontSize:42, marginTop:12, letterSpacing:"0.05em"}}>{k.kun}</div>
            <div className="small" style={{marginTop:8, fontStyle:"italic", maxWidth:320}}>
              Native Japanese reading, usually when the kanji stands alone.
            </div>
          </div>
        </div>

        {/* Examples */}
        <div style={{marginTop:56, paddingTop:32, borderTop:"1px solid var(--hairline)"}}>
          <div className="eyebrow">Examples in use</div>
          <div className="h3" style={{marginTop:8, fontWeight:400, color:"var(--muted)"}}>Common words containing <span className="jp" style={{color:"var(--ink)"}}>{k.c}</span></div>
          <div style={{marginTop:24, display:"grid", gridTemplateColumns:"1fr 1fr", gap:1, background:"var(--hairline)", border:"1px solid var(--hairline)"}}>
            {getDetailExamples(k).map((ex, i) => (
              <div key={i} style={{padding:"24px 28px", background:"var(--paper)"}}>
                <div className="jp" style={{fontSize:32, letterSpacing:"0.02em"}}>{ex.jp}</div>
                <div className="mono small" style={{marginTop:8, color:"var(--muted)"}}>{ex.reading}</div>
                <div className="body" style={{marginTop:8}}>{ex.en}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

function getDetailExamples(k) {
  const map = {
    "道": [
      { jp: "道を歩く", reading: "みち を あるく", en: "to walk along the road" },
      { jp: "道路", reading: "どうろ", en: "road, highway" },
      { jp: "近道", reading: "ちかみち", en: "shortcut" },
      { jp: "北海道", reading: "ほっかいどう", en: "Hokkaidō (place name)" },
    ],
    "静": [
      { jp: "静かな夜", reading: "しずかな よる", en: "a quiet night" },
      { jp: "冷静", reading: "れいせい", en: "composure, calmness" },
      { jp: "静止", reading: "せいし", en: "stillness, at rest" },
      { jp: "静岡", reading: "しずおか", en: "Shizuoka (prefecture)" },
    ],
  };
  return map[k.c] || [
    { jp: k.c + "の日", reading: "—", en: "example pending" },
    { jp: k.c + "学", reading: "—", en: "example pending" },
    { jp: "小" + k.c, reading: "—", en: "example pending" },
    { jp: k.c + "気", reading: "—", en: "example pending" },
  ];
}

window.DetailView = DetailView;
