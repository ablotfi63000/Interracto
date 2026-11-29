var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var pH = F + `app` + F + `src` + F + `Host.jsx`;
var pP = F + `app` + F + `src` + F + `Participant.jsx`;
var s = fs.readFileSync(pH, String.fromCharCode(117,116,102,56));
var t = fs.readFileSync(pP, String.fromCharCode(117,116,102,56));
if (s.indexOf(`pcol(q.nickname`) !== -1) { console.log(`DEJA APPLIQUEE (couleurs questions eleves)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var H1O = `          <div key={q.id} className=~row gap~ style={{ alignItems: ~center~, marginBottom: ~6px~ }}>
            <span className=~btn slim~ style={{ cursor: ~default~ }}>▲ {q.votes ?? 0}</span>
            <span style={{ flex: 1, opacity: q.answered ? 0.5 : 1, textDecoration: q.answered ? ~line-through~ : ~none~ }}>
              {q.body}{q.nickname ? <span className=~muted small~> - {q.nickname}</span> : null}
            </span>`;
H1O = dec(H1O);
var H1W = `          <div key={q.id} className=~row gap~ style={{ alignItems: ~center~, marginBottom: ~6px~, borderLeft: ~4px solid ~ + pcol(q.nickname || ~?~), paddingLeft: ~10px~ }}>
            <span className=~btn slim~ style={{ cursor: ~default~ }}>▲ {q.votes ?? 0}</span>
            <span style={{ flex: 1, opacity: q.answered ? 0.5 : 1, textDecoration: q.answered ? ~line-through~ : ~none~ }}>
              {q.body}{q.nickname ? <span className=~small~ style={{ color: pcol(q.nickname), fontWeight: 700 }}> - {q.nickname}</span> : null}
            </span>`;
H1W = dec(H1W);
if (s.indexOf(H1O) === -1) { console.log(`ANCRE H1OLD INTROUVABLE`); process.exit(1); }
s = s.replace(H1O, H1W);
var P1O = `  const [qSent, setQSent] = useState(false);`;
P1O = dec(P1O);
var P1W = `  const [qSent, setQSent] = useState(false);
  const WCOL = [~#f472b6~, ~#60a5fa~, ~#34d399~, ~#fbbf24~, ~#a78bfa~, ~#fb7185~, ~#2dd4bf~, ~#fb923c~];
  const pcol = (nm) => WCOL[(nm || ~~).split(~~).reduce((s2, ch) => s2 + ch.charCodeAt(0), 0) % WCOL.length];`;
P1W = dec(P1W);
if (t.indexOf(P1O) === -1) { console.log(`ANCRE P1OLD INTROUVABLE`); process.exit(1); }
t = t.replace(P1O, P1W);
var P2O = `                  <div key={q.id} className=~row gap~ style={{ alignItems: ~center~, marginBottom: ~6px~ }}>
                    <button className=~btn slim~ onClick={() => upvoteQ(q)}>▲ {q.votes ?? 0}</button>
                    <span style={{ flex: 1, opacity: q.answered ? 0.5 : 1, textDecoration: q.answered ? ~line-through~ : ~none~ }}>{q.body}</span>`;
P2O = dec(P2O);
var P2W = `                  <div key={q.id} className=~row gap~ style={{ alignItems: ~center~, marginBottom: ~6px~, borderLeft: ~4px solid ~ + pcol(q.nickname || ~?~), paddingLeft: ~10px~ }}>
                    <button className=~btn slim~ onClick={() => upvoteQ(q)}>▲ {q.votes ?? 0}</button>
                    <span style={{ flex: 1, opacity: q.answered ? 0.5 : 1, textDecoration: q.answered ? ~line-through~ : ~none~ }}>{q.body}{q.nickname ? <span className=~small~ style={{ color: pcol(q.nickname), fontWeight: 700 }}> - {q.nickname}</span> : null}</span>`;
P2W = dec(P2W);
if (t.indexOf(P2O) === -1) { console.log(`ANCRE P2OLD INTROUVABLE`); process.exit(1); }
t = t.replace(P2O, P2W);
fs.writeFileSync(pH, s);
fs.writeFileSync(pP, t);
console.log(`PATCH OK (couleurs par eleve sur les questions)`);
