const fs = require("fs"), os = require("os"), p = require("path");
const Q = String.fromCharCode(34);
const A = String.fromCharCode(39);
const R = p.join(os.homedir(), "app");
const PF = p.join(R, "src", "Participant.jsx");
const HF = p.join(R, "src", "Host.jsx");
const DF = p.join(R, "defiler.js");
const W = (f, s) => fs.writeFileSync(f, s);
const deja = fs.readFileSync(PF, "utf8").includes("setEnded(!!p.ended)");
if (deja) { console.log("DEJA APPLIQUE"); process.exit(0); }
const cB1 = `  const [ended, setEnded] = useState(false);`;
const cB2 = `.select("id, current_activity_id")`;
const cB3 = `.select("id, current_activity_id, ended")`;
const cB4 = `      setEnded(!!p.ended);`;
const cB5 = `{ended && (
          <div>
            <p className="muted big">Seance terminee !</p>
            <p className="muted">Merci d${A}avoir participe, {nickname || "cher participant"}.</p>
          </div>
        )}`;
const cB6 = `{activity && !ended && (`;
let c = fs.readFileSync(PF, "utf8");
if (!c.includes(cB2)) throw new Error("PB1");
c = c.replace(`  const [pres, setPres] = useState(null);`, `  const [pres, setPres] = useState(null);` + "\n" + cB1);
c = c.split(cB2).join(cB3);
if (!c.includes(`setPres(p);`)) throw new Error("PB2");
c = c.replace(`      setPres(p);`, `      setPres(p);` + "\n" + cB4);
if (!c.includes(`En attente du présentateur...`)) throw new Error("PB3");
c = c.replace(`{!activity && <p className="muted big waiting">En attente du présentateur...</p>}`, cB5 + "\n        " + `{!activity && !ended && <p className="muted big waiting">En attente du présentateur...</p>}`);
c = c.split(`{activity && (`).join(cB6);
W(PF, c);
const hB1 = `      if (!pres.defile) {
        if (Date.now() - playStart.current > 6000) setPlaying(false);
        return;
      }`;
const hB2 = `      if (!pres.defile) {
        if (current && current.status === "closed" && acts.length && acts[acts.length - 1].id === current.id) {
          await showBoard();
          await showStats();
          setEndRecap(true);
          setMsg("Defile termine : classement et stats affiches ci-dessous.");
          setPlaying(false);
          return;
        }
        if (Date.now() - playStart.current > 6000) setPlaying(false);
        return;
      }`;
let h = fs.readFileSync(HF, "utf8");
if (!h.includes(hB1)) throw new Error("PB4");
h = h.split(hB1).join(hB2);
W(HF, h);
const dB1 = `await jpatch(BASE + "/rest/v1/presentations?id=eq." + p.id, { current_activity_id: a0.id });`;
const dB2 = `await jpatch(BASE + "/rest/v1/presentations?id=eq." + p.id, { defile: false });`;
const dN1 = `await jpatch(BASE + "/rest/v1/presentations?id=eq." + p.id, { current_activity_id: a0.id, ended: false });`;
const dN2 = `await jpatch(BASE + "/rest/v1/presentations?id=eq." + p.id, { defile: false, ended: true });`;
const dV = `defiler NAS v5 demarre`;
const dVN = `defiler NAS v6 demarre`;
let d = fs.readFileSync(DF, "utf8");
if (!d.includes(dB1) || !d.includes(dB2)) throw new Error("PB5");
d = d.split(dB1).join(dN1);
d = d.split(dB2).join(dN2);
d = d.split(dV).join(dVN);
W(DF, d);
console.log("PATCH OK (Host + Participant + defiler v6)");
