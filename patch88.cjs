var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var pH = F + `app` + F + `src` + F + `Host.jsx`;
var pC = F + `app` + F + `src` + F + `styles.css`;
var s = fs.readFileSync(pH, String.fromCharCode(117,116,102,56));
var c = fs.readFileSync(pC, String.fromCharCode(117,116,102,56));
if (s.indexOf(`teleCmd`) !== -1) { console.log(`DEJA APPLIQUEE (repliage telecommande)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var A1O = `  const [allowQ, setAllowQ] = useState(true);`;
A1O = dec(A1O);
var A1W = `  const [allowQ, setAllowQ] = useState(true);
  const [teleCmd, setTeleCmd] = useState(true);`;
A1W = dec(A1W);
if (s.indexOf(A1O) === -1) { console.log(`ANCRE A1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A1O) !== s.lastIndexOf(A1O)) { console.log(`ANCRE A1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A1O, A1W);
var A2O = `        <div className=~row gap wrap ctrlbar~>
          <div className=~grp grp-q~>`;
A2O = dec(A2O);
var A2W = `        <div className=~row gap wrap ctrlbar~>
          <button className=~btn slim~ onClick={() => setTeleCmd(!teleCmd)}>{teleCmd ? ~Cacher~ : ~Commandes~}</button>
          {teleCmd && (
            <>
          <div className=~grp grp-q~>`;
A2W = dec(A2W);
if (s.indexOf(A2O) === -1) { console.log(`ANCRE A2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A2O) !== s.lastIndexOf(A2O)) { console.log(`ANCRE A2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A2O, A2W);
var A3O = `          <span className=~muted small~ style={{ whiteSpace: ~nowrap~, flexShrink: 0 }}>Clavier : Espace = Afficher/Masquer, V = Verrouiller/Ouvrir, M = Musique, P = Pause, fleches = Defile</span>
        </div>
      )}`;
A3O = dec(A3O);
var A3W = `          <span className=~muted small~ style={{ whiteSpace: ~nowrap~, flexShrink: 0 }}>Clavier : Espace = Afficher/Masquer, V = Verrouiller/Ouvrir, M = Musique, P = Pause, fleches = Defile</span>
            </>
          )}
        </div>
      )}`;
A3W = dec(A3W);
if (s.indexOf(A3O) === -1) { console.log(`ANCRE A3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A3O) !== s.lastIndexOf(A3O)) { console.log(`ANCRE A3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A3O, A3W);
var C8O = `.hostwrap { padding-bottom: 170px; }`;
C8O = dec(C8O);
var C8W = `.hostwrap { padding-bottom: 170px; }
.row.wrap.ctrlbar { flex-wrap: nowrap; overflow-x: auto; }`;
C8W = dec(C8W);
if (c.indexOf(C8O) === -1) { console.log(`ANCRE C88OLD INTROUVABLE`); process.exit(1); }
if (c.indexOf(C8O) !== c.lastIndexOf(C8O)) { console.log(`ANCRE C88OLD NON UNIQUE`); process.exit(1); }
c = c.replace(C8O, C8W);
fs.writeFileSync(pH, s);
fs.writeFileSync(pC, c);
console.log(`PATCH OK (telecommande une ligne + repliage)`);
