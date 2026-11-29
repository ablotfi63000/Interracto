var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var MU = `const [music, setMusic] = useState(false);`;
MU = dec(MU);
var EFF = `const [music, setMusic] = useState(false);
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
EFF = dec(EFF);
if (s.indexOf(EFF) !== -1) { console.log(`DEJA APPLIQUEE (correction TDZ clavier)`); process.exit(0); }
var OLD = `  useEffect(() => {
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
OLD = dec(OLD);
if (s.indexOf(OLD) !== -1) { s = s.replace(OLD, ``); console.log(`bloc 83 retire`); }
if (s.indexOf(MU) === -1) { console.log(`ANCRE MUSIC INTROUVABLE`); process.exit(1); }
s = s.replace(MU, EFF);
fs.writeFileSync(p, s);
console.log(`PATCH OK (correction TDZ clavier)`);
