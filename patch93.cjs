var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var pH = F + `app` + F + `src` + F + `Host.jsx`;
var pC = F + `app` + F + `src` + F + `styles.css`;
var s = fs.readFileSync(pH, String.fromCharCode(117,116,102,56));
var c = fs.readFileSync(pC, String.fromCharCode(117,116,102,56));
if (s.indexOf(`fsq-body`) !== -1) { console.log(`DEJA APPLIQUEE (plein ecran question)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var H1O = `  const [stuQs, setStuQs] = useState([]);`;
H1O = dec(H1O);
var H1W = `  const [stuQs, setStuQs] = useState([]);
  const [fsQ, setFsQ] = useState(null);`;
H1W = dec(H1W);
if (s.indexOf(H1O) === -1) { console.log(`ANCRE H1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(H1O) !== s.lastIndexOf(H1O)) { console.log(`ANCRE H1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(H1O, H1W);
var H2O = `            <button className=~btn slim~ onClick={() => answerQ(q)}>{q.answered ? ~Reouvrir~ : ~Repondu~}</button>`;
H2O = dec(H2O);
var H2W = `            <button className=~btn slim~ onClick={() => setFsQ(q)}>Ecran</button>
            <button className=~btn slim~ onClick={() => answerQ(q)}>{q.answered ? ~Reouvrir~ : ~Repondu~}</button>`;
H2W = dec(H2W);
if (s.indexOf(H2O) === -1) { console.log(`ANCRE H2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(H2O) !== s.lastIndexOf(H2O)) { console.log(`ANCRE H2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(H2O, H2W);
var H3O = `      {board && (`;
H3O = dec(H3O);
var H3W = `      {fsQ && (
        <div className=~fsq~ onClick={() => setFsQ(null)}>
          <button className=~btn slim~ onClick={() => setFsQ(null)}>Fermer</button>
          <p className=~fsq-title~>Question des eleves</p>
          <p className=~fsq-body~>{fsQ.body}</p>
          <p className=~fsq-meta~>{(fsQ.votes ?? 0) > 0 ? fsQ.votes + ~ vote~ + (fsQ.votes > 1 ? ~s~ : ~~) : null}{fsQ.nickname ? ~ - ~ + fsQ.nickname : ~~}</p>
        </div>
      )}
      {board && (`;
H3W = dec(H3W);
if (s.indexOf(H3O) === -1) { console.log(`ANCRE H3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(H3O) !== s.lastIndexOf(H3O)) { console.log(`ANCRE H3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(H3O, H3W);
var C9O = `.row.wrap.ctrlbar { flex-direction: row; flex-wrap: nowrap; overflow-x: auto; }`;
C9O = dec(C9O);
var C9W = `.row.wrap.ctrlbar { flex-direction: row; flex-wrap: nowrap; overflow-x: auto; }
.fsq { position: fixed; inset: 0; background: #020617; z-index: 90; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px; padding: 40px; }
.fsq-title { color: #94a3b8; font-size: 1.1rem; margin: 0; letter-spacing: 3px; text-transform: uppercase; }
.fsq-body { font-size: 4.2vw; font-weight: 800; text-align: center; max-width: 88vw; margin: 0; white-space: pre-wrap; }
.fsq-meta { color: #fbbf24; font-size: 1.5rem; margin: 0; font-weight: 700; }
.fsq .btn { position: absolute; top: 16px; right: 16px; }`;
C9W = dec(C9W);
if (c.indexOf(C9O) === -1) { console.log(`ANCRE C93OLD INTROUVABLE`); process.exit(1); }
if (c.indexOf(C9O) !== c.lastIndexOf(C9O)) { console.log(`ANCRE C93OLD NON UNIQUE`); process.exit(1); }
c = c.replace(C9O, C9W);
fs.writeFileSync(pH, s);
fs.writeFileSync(pC, c);
console.log(`PATCH OK (plein ecran pour question eleve)`);
