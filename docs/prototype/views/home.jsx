// Home view — stats dashboard

function HomeView({ setView }) {
  const U = window.USER;
  const K = window.KANJI;
  const dailyProgress = Math.min(1, U.learnedToday / U.dailyGoal);
  const recentKanji = U.recent.map(i => K[i]);

  const levels = ["N5","N4","N3","N2","N1"];

  return (
    <div>
      {/* Hero greeting */}
      <section style={{padding:"64px 0 40px"}}>
        <div className="eyebrow">2026年4月22日 · 水曜日</div>
        <div style={{display:"grid", gridTemplateColumns:"1.3fr 1fr", gap:64, alignItems:"end", marginTop:16}}>
          <div>
            <h1 className="h1" style={{margin:0}}>
              おかえり, Akira.
            </h1>
            <p className="body" style={{marginTop:12, maxWidth:520}}>
              You have <strong style={{color:"var(--ink)"}}>{U.dueReviews} cards</strong> waiting to be reviewed
              and <strong style={{color:"var(--ink)"}}>{U.dailyGoal - U.learnedToday} new kanji</strong> left in today's goal.
              Take your time.
            </p>
          </div>
          <div style={{display:"flex", justifyContent:"flex-end"}}>
            <Enso size={180} stroke={2} progress={dailyProgress} color="var(--accent)">
              <div className="eyebrow" style={{fontSize:10}}>Today</div>
              <div className="num" style={{fontSize:32, marginTop:6}}>
                {U.learnedToday}<span style={{color:"var(--muted)"}}>/{U.dailyGoal}</span>
              </div>
              <div className="small" style={{marginTop:2}}>learned</div>
            </Enso>
          </div>
        </div>
      </section>

      <hr className="hr" />

      {/* Primary CTAs */}
      <section style={{padding:"40px 0"}}>
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:0, border:"1px solid var(--hairline)"}}>
          <button onClick={() => setView("discover")}
            style={{padding:"48px 40px", textAlign:"left", borderRight:"1px solid var(--hairline)", background:"var(--paper)", transition:"background 200ms"}}
            onMouseEnter={e => e.currentTarget.style.background = "var(--paper-2)"}
            onMouseLeave={e => e.currentTarget.style.background = "var(--paper)"}
          >
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start"}}>
              <div>
                <div className="eyebrow">Discover</div>
                <div className="h2" style={{marginTop:8}}>Learn new kanji</div>
                <div className="body" style={{marginTop:8}}>
                  {U.dailyGoal - U.learnedToday} remaining in your daily goal
                </div>
              </div>
              <KanjiGlyph ch="新" size={72} color="var(--accent)" />
            </div>
            <div style={{marginTop:32, display:"flex", alignItems:"center", gap:8, color:"var(--accent)", fontSize:13, fontWeight:500}}>
              Begin session
              <span style={{letterSpacing:"0.2em"}}>→</span>
            </div>
          </button>

          <button onClick={() => setView("review")}
            style={{padding:"48px 40px", textAlign:"left", background:"var(--paper)", transition:"background 200ms"}}
            onMouseEnter={e => e.currentTarget.style.background = "var(--paper-2)"}
            onMouseLeave={e => e.currentTarget.style.background = "var(--paper)"}
          >
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start"}}>
              <div>
                <div className="eyebrow">Review</div>
                <div className="h2" style={{marginTop:8}}>Strengthen memory</div>
                <div className="body" style={{marginTop:8}}>
                  {U.dueReviews} cards scheduled for today
                </div>
              </div>
              <KanjiGlyph ch="復" size={72} color="var(--ink)" />
            </div>
            <div style={{marginTop:32, display:"flex", alignItems:"center", gap:8, color:"var(--ink)", fontSize:13, fontWeight:500}}>
              Start review
              <span style={{letterSpacing:"0.2em"}}>→</span>
            </div>
          </button>
        </div>
      </section>

      {/* Stats row */}
      <section style={{padding:"0 0 40px"}}>
        <div style={{display:"grid", gridTemplateColumns:"repeat(4, 1fr)", borderTop:"1px solid var(--hairline)", borderBottom:"1px solid var(--hairline)"}}>
          <div style={{padding:"32px 0", borderRight:"1px solid var(--hairline)", paddingRight:24}}>
            <div style={{display:"flex", alignItems:"baseline", gap:12}}>
              <div className="num" style={{fontSize:48, lineHeight:1}}>{U.streak}</div>
              <div style={{width:8, height:8, borderRadius:"50%", background:"var(--seal)"}} />
            </div>
            <div className="eyebrow" style={{marginTop:12}}>Day streak</div>
            <div className="small" style={{marginTop:6}}>Since 2026.03.06</div>
          </div>

          <div style={{padding:"32px 24px", borderRight:"1px solid var(--hairline)"}}>
            <div className="num" style={{fontSize:48, lineHeight:1}}>{U.totalLearned}</div>
            <div className="eyebrow" style={{marginTop:12}}>Kanji learned</div>
            <div className="small" style={{marginTop:6}}>of 2,136 jōyō</div>
          </div>

          <div style={{padding:"32px 24px", borderRight:"1px solid var(--hairline)"}}>
            <div className="num" style={{fontSize:48, lineHeight:1}}>{U.dueReviews}</div>
            <div className="eyebrow" style={{marginTop:12}}>Due today</div>
            <div className="small" style={{marginTop:6}}>Next wave: tomorrow 06:00</div>
          </div>

          <div style={{padding:"32px 0 32px 24px"}}>
            <div className="num" style={{fontSize:48, lineHeight:1}}>94<span style={{fontSize:24, color:"var(--muted)"}}>%</span></div>
            <div className="eyebrow" style={{marginTop:12}}>Retention · 30d</div>
            <div className="small" style={{marginTop:6}}>+2.1 vs last month</div>
          </div>
        </div>
      </section>

      {/* Two columns: level progress + recent */}
      <section style={{padding:"24px 0 96px", display:"grid", gridTemplateColumns:"1.2fr 1fr", gap:80}}>
        <div>
          <div className="eyebrow">JLPT progress</div>
          <div className="h3" style={{marginTop:8, marginBottom:24, fontWeight:400}}>Currently studying · <span className="mono">{U.level}</span></div>
          <div style={{display:"flex", flexDirection:"column", gap:20}}>
            {levels.map(lv => {
              const done = U.levelProgress[lv];
              const total = U.levelTotals[lv];
              const pct = done / total;
              const active = lv === U.level;
              return (
                <div key={lv} style={{display:"grid", gridTemplateColumns:"48px 1fr 120px", alignItems:"center", gap:24}}>
                  <div className="mono" style={{fontSize:13, color: active ? "var(--ink)" : "var(--muted-2)", fontWeight: active ? 600 : 400}}>{lv}</div>
                  <div style={{position:"relative", height:2, background:"var(--hairline)"}}>
                    <div style={{
                      position:"absolute", left:0, top:0, bottom:0,
                      width: `${pct * 100}%`,
                      background: active ? "var(--accent)" : "var(--ink-soft)",
                      transition: "width 800ms ease",
                    }} />
                  </div>
                  <div className="num" style={{fontSize:12, textAlign:"right", color: active ? "var(--ink)" : "var(--muted)"}}>
                    {done} / {total}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="eyebrow">Recently learned</div>
          <div className="h3" style={{marginTop:8, marginBottom:24, fontWeight:400}}>Last six kanji</div>
          <div style={{display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:1, background:"var(--hairline)", border:"1px solid var(--hairline)"}}>
            {recentKanji.map((k, i) => (
              <button key={i} onClick={() => setView("detail")}
                style={{
                  background:"var(--paper)", padding:"20px 16px",
                  display:"flex", flexDirection:"column", alignItems:"flex-start", gap:8,
                  transition:"background 200ms", textAlign:"left",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "var(--paper-2)"}
                onMouseLeave={e => e.currentTarget.style.background = "var(--paper)"}
              >
                <KanjiGlyph ch={k.c} size={42} />
                <div className="small" style={{fontSize:11}}>{k.meaning.split(",")[0]}</div>
                <LevelBadge level={k.level} size="sm" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

window.HomeView = HomeView;
