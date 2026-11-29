var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var NL = String.fromCharCode(10);
var fs = require(String.fromCharCode(102,115));
var pH = F + `app` + F + `src` + F + `Host.jsx`;
var pC = F + `app` + F + `src` + F + `styles.css`;
var s = fs.readFileSync(pH, String.fromCharCode(117,116,102,56));
var c = fs.readFileSync(pC, String.fromCharCode(117,116,102,56));
if (s.indexOf(`grp-t`) !== -1) { console.log(`DEJA APPLIQUEE (groupes controles)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var O = `        <div className=~row gap wrap~>
          <button className=~btn primary~ onClick={() => toggleOpen(current)}>
            {current.status === ~open~ ? ~Verrouiller~ : ~Ouvrir~}
          </button>
          <button
            className=~btn~
            onClick={async () => {
              const v = !revealed;
              setRevealed(v);
              const { data: upd, error: rerr } = await supabase.from(~activities~).update({ revealed: v }).eq(~id~, current.id).select();
              setMsg(rerr ? ~Erreur Afficher : ~ + rerr.message : upd && upd.length ? ~Revele OK~ : ~Aucune ligne mise a jour~);
            }}
          >
            {revealed ? ~Masquer~ : ~Afficher~}
          </button>
          {!playing ? (
            <button className=~btn primary~ onClick={startRun}>Defiler</button>
          ) : (
            <button className=~btn primary~ onClick={stopRun}>Stop defilement</button>
           )}
          {playing && (
            <>
              <button className=~btn~ onClick={() => navRun(-1)}>←</button>
              <button className=~btn~ onClick={togglePause}>{paused ? ~Reprendre~ : ~Pause~}</button>
              <button className=~btn~ onClick={() => navRun(1)}>→</button>
            </>
          )}
          {current?.status === ~open~ && (
            <div className=~row gap~>
              {[15, 30, 60].map((s) => (
                <button key={s} className={~btn slim~ + (current.duration_sec === s ? ~ primary~ : ~~)} onClick={() => setDur(s)}>{s}s</button>
              ))}
            </div>
          )}
          <button className=~btn~ onClick={toggleMusic}>{music ? ~Stop musique~ : ~Musique~}</button>
          <button className=~btn slim~ onClick={() => playOnce(J_DEBUT, ~triangle~, 0.12)}>Debut</button>
          <button className=~btn slim~ onClick={() => playOnce(J_REFLEXION, ~sine~, 0.14)}>Reflexion</button>
          <button className=~btn slim~ onClick={() => playOnce(J_REPONSE, ~triangle~, 0.12)}>Reponse</button>
          <button className=~btn~ onClick={showBoard}>Classement</button>
          <button className=~btn~ onClick={showStats}>Stats eleves</button>
          <button className=~btn~ onClick={exportCSV}>Export CSV</button>
          <button className=~btn~ onClick={exportPDF}>Rapport PDF</button>
          {current.kind === ~quiz~ && revealed && totalVotes > 0 && (() => {
            const opts = current.options ?? [];
            const nbGood = current.multi ? opts.filter((o) => o.is_correct).length : 1;
            const okCount = current.multi
              ? opts.reduce((s, o) => s + (o.is_correct ? (counts[o.id] ?? 0) : 0), 0)
              : counts[current.correct_id] ?? 0;
            const pct = Math.round((okCount / (totalVotes * nbGood || 1)) * 100);
            return pct < 50 ? (
              <button className=~btn~ onClick={() => reprogram(current)}>
                Reviser cette question ({pct}% de reussite)
              </button>
            ) : null;
          })()}
        </div>
      )}`;
O = dec(O);
var W = `        <div className=~row gap wrap ctrlbar~>
          <div className=~grp grp-q~>
            <span className=~grp-t~>Question</span>
            <button className=~btn warm~ onClick={() => toggleOpen(current)}>
              {current.status === ~open~ ? ~Verrouiller~ : ~Ouvrir~}
            </button>
            <button
              className=~btn warm~
              onClick={async () => {
                const v = !revealed;
                setRevealed(v);
                const { data: upd, error: rerr } = await supabase.from(~activities~).update({ revealed: v }).eq(~id~, current.id).select();
                setMsg(rerr ? ~Erreur Afficher : ~ + rerr.message : upd && upd.length ? ~Revele OK~ : ~Aucune ligne mise a jour~);
              }}
            >
              {revealed ? ~Masquer~ : ~Afficher~}
            </button>
            {current?.status === ~open~ && (
              <>
                {[15, 30, 60].map((s) => (
                  <button key={s} className={~btn slim warm~ + (current.duration_sec === s ? ~ lit~ : ~~)} onClick={() => setDur(s)}>{s}s</button>
                ))}
              </>
            )}
          </div>
          <div className=~grp grp-d~>
            <span className=~grp-t~>Defile</span>
            {!playing ? (
              <button className=~btn run~ onClick={startRun}>Defiler</button>
            ) : (
              <button className=~btn run~ onClick={stopRun}>Stop defilement</button>
            )}
            {playing && (
              <>
                <button className=~btn run~ onClick={() => navRun(-1)}>←</button>
                <button className=~btn run~ onClick={togglePause}>{paused ? ~Reprendre~ : ~Pause~}</button>
                <button className=~btn run~ onClick={() => navRun(1)}>→</button>
              </>
            )}
          </div>
          <div className=~grp grp-a~>
            <span className=~grp-t~>Ambiance</span>
            <button className=~btn amb~ onClick={toggleMusic}>{music ? ~Stop musique~ : ~Musique~}</button>
            <button className=~btn slim amb~ onClick={() => playOnce(J_DEBUT, ~triangle~, 0.12)}>Debut</button>
            <button className=~btn slim amb~ onClick={() => playOnce(J_REFLEXION, ~sine~, 0.14)}>Reflexion</button>
            <button className=~btn slim amb~ onClick={() => playOnce(J_REPONSE, ~triangle~, 0.12)}>Reponse</button>
          </div>
          <div className=~grp grp-b~>
            <span className=~grp-t~>Bilan</span>
            <button className=~btn bilan~ onClick={showBoard}>Classement</button>
            <button className=~btn bilan~ onClick={showStats}>Stats eleves</button>
            <button className=~btn bilan~ onClick={exportCSV}>Export CSV</button>
            <button className=~btn bilan~ onClick={exportPDF}>Rapport PDF</button>
            {current.kind === ~quiz~ && revealed && totalVotes > 0 && (() => {
              const opts = current.options ?? [];
              const nbGood = current.multi ? opts.filter((o) => o.is_correct).length : 1;
              const okCount = current.multi
                ? opts.reduce((s, o) => s + (o.is_correct ? (counts[o.id] ?? 0) : 0), 0)
                : counts[current.correct_id] ?? 0;
              const pct = Math.round((okCount / (totalVotes * nbGood || 1)) * 100);
              return pct < 50 ? (
                <button className=~btn bilan~ onClick={() => reprogram(current)}>
                  Reviser cette question ({pct}% de reussite)
                </button>
              ) : null;
            })()}
          </div>
        </div>
      )}`;
W = dec(W);
if (s.indexOf(O) === -1) { console.log(`ANCRE CONTROLES INTROUVABLE`); process.exit(1); }
s = s.replace(O, W);
var CA = `.btn.full { width: 100%; }`;
if (c.indexOf(CA) === -1) { console.log(`ANCRE CSS INTROUVABLE`); process.exit(1); }
c = c.replace(CA, CA + NL + `.btn.warm { background: #b45309; border-color: #f59e0b; }
.btn.warm:hover { background: #d97706; }
.btn.run { background: #15803d; border-color: #22c55e; }
.btn.run:hover { background: #16a34a; }
.btn.amb { background: #7e22ce; border-color: #a855f7; }
.btn.amb:hover { background: #9333ea; }
.btn.bilan { background: #0369a1; border-color: #0ea5e9; }
.btn.bilan:hover { background: #0284c7; }
.btn.lit { background: #d97706; }
.grp { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 10px; border: 1px solid #334155; border-radius: 14px; }
.grp-t { font-size: 11px; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; opacity: 0.85; }
.grp-q { border-color: rgba(245, 158, 11, 0.45); } .grp-q .grp-t { color: #f59e0b; }
.grp-d { border-color: rgba(34, 197, 94, 0.45); } .grp-d .grp-t { color: #22c55e; }
.grp-a { border-color: rgba(168, 85, 247, 0.45); } .grp-a .grp-t { color: #a855f7; }
.grp-b { border-color: rgba(14, 165, 233, 0.45); } .grp-b .grp-t { color: #0ea5e9; }`);
fs.writeFileSync(pH, s);
fs.writeFileSync(pC, c);
console.log(`PATCH OK (groupes de controles + couleurs)`);
