var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`Espace = Afficher`) !== -1) { console.log(`DEJA APPLIQUEE (pilotage clavier)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var K1O = `  const [allowQ, setAllowQ] = useState(true);`;
K1O = dec(K1O);
var K1W = `  const [allowQ, setAllowQ] = useState(true);
  useEffect(() => {
    const onKey = (e) => {
      const tg = e.target;
      if (tg && (tg.tagName === ~INPUT~ || tg.tagName === ~TEXTAREA~ || tg.isContentEditable)) return;
      if (tg && tg.closest && tg.closest(~button~)) return;
      if (!current) return;
      if (e.code === ~Space~) {
        e.preventDefault();
        const v = !revealed;
        setRevealed(v);
        supabase.from(~activities~).update({ revealed: v }).eq(~id~, current.id).select().then(({ data: upd, error: rerr }) => setMsg(rerr ? ~Erreur Afficher : ~ + rerr.message : upd && upd.length ? ~Revele OK~ : ~Aucune ligne mise a jour~));
      } else if (e.key === ~ArrowLeft~ && playing) {
        e.preventDefault();
        navRun(-1);
      } else if (e.key === ~ArrowRight~ && playing) {
        e.preventDefault();
        navRun(1);
      } else if (playing && (e.key === ~p~ || e.key === ~P~)) {
        togglePause();
      } else if (e.key === ~m~ || e.key === ~M~) {
        toggleMusic();
      } else if (e.key === ~v~ || e.key === ~V~) {
        toggleOpen(current);
      }
    };
    window.addEventListener(~keydown~, onKey);
    return () => window.removeEventListener(~keydown~, onKey);
  }, [current, playing, revealed, paused, music]);`;
K1W = dec(K1W);
if (s.indexOf(K1O) === -1) { console.log(`ANCRE K1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(K1O) !== s.lastIndexOf(K1O)) { console.log(`ANCRE K1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(K1O, K1W);
var K2O = `            })()}
          </div>
        </div>
      )}`;
K2O = dec(K2O);
var K2W = `            })()}
          </div>
          <span className=~muted small~ style={{ width: ~100%~ }}>Clavier : Espace = Afficher/Masquer, V = Verrouiller/Ouvrir, M = Musique, P = Pause, fleches = Defile</span>
        </div>
      )}`;
K2W = dec(K2W);
if (s.indexOf(K2O) === -1) { console.log(`ANCRE K2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(K2O) !== s.lastIndexOf(K2O)) { console.log(`ANCRE K2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(K2O, K2W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (pilotage clavier)`);
