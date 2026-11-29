const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const OS = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
const CS = String.fromCharCode(47,97,112,112,47,115,114,99,47,115,116,121,108,101,115,46,99,115,115);
let os = fs.readFileSync(OS, String.fromCharCode(117,116,102,56));
let cs = fs.readFileSync(CS, String.fromCharCode(117,116,102,56));
if (os.includes(`cloudword`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const a1 = `  const TCOL = [${Q}#ef4444${Q}, ${Q}#3b82f6${Q}, ${Q}#22c55e${Q}, ${Q}#f59e0b${Q}, ${Q}#8b5cf6${Q}, ${Q}#ec4899${Q}, ${Q}#14b8a6${Q}, ${Q}#6b7280${Q}];`;
const b1 = `  const TCOL = [${Q}#ef4444${Q}, ${Q}#3b82f6${Q}, ${Q}#22c55e${Q}, ${Q}#f59e0b${Q}, ${Q}#8b5cf6${Q}, ${Q}#ec4899${Q}, ${Q}#14b8a6${Q}, ${Q}#6b7280${Q}];
  const WCOL = [${Q}#f472b6${Q}, ${Q}#60a5fa${Q}, ${Q}#34d399${Q}, ${Q}#fbbf24${Q}, ${Q}#a78bfa${Q}, ${Q}#fb7185${Q}, ${Q}#2dd4bf${Q}, ${Q}#fb923c${Q}];`;
const n1 = os.split(a1).length - 1;
if (n1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
os = os.split(a1).join(b1);
const a2 = `                    <span key={w} style={{ fontSize: (0.9 + n * 0.35) + ${Q}rem${Q}, color: TCOL[(parseInt(tcol[w], 10) || 0) - 1] || undefined }}>{forms[w] || w} </span>`;
const b2 = `                    <span key={w} className=${Q}cloudword${Q} style={{ fontSize: (0.9 + n * 0.35) + ${Q}rem${Q}, color: (parseInt(tcol[w], 10) || 0) >= 1 ? TCOL[(parseInt(tcol[w], 10) || 0) - 1] : WCOL[w.split(${Q}${Q}).reduce((s2, ch) => s2 + ch.charCodeAt(0), 0) % WCOL.length] }}>{forms[w] || w} </span>`;
const n2 = os.split(a2).length - 1;
if (n2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
os = os.split(a2).join(b2);
const a3 = `.pauseribbon { position: fixed; top: 1vh; left: 2vw; font-size: 4vw; font-weight: 900; color: #fbbf24; background: rgba(0,0,0,0.45); padding: 0.5vh 2vw; border-radius: 2vw; z-index: 60; }`;
const b3 = `.pauseribbon { position: fixed; top: 1vh; left: 2vw; font-size: 4vw; font-weight: 900; color: #fbbf24; background: rgba(0,0,0,0.45); padding: 0.5vh 2vw; border-radius: 2vw; z-index: 60; }
.cloudword { display: inline-block; margin: 4px; transition: font-size 0.8s ease, color 0.6s ease; animation: cloudpop 0.6s ease; }
@keyframes cloudpop { from { transform: scale(0.5) rotate(-6deg); opacity: 0; } to { transform: scale(1) rotate(0deg); opacity: 1; } }`;
const n3 = cs.split(a3).length - 1;
if (n3 !== 1) { console.log(`BLOC 3 INTROUVABLE (` + n3 + `)`); process.exit(1); }
cs = cs.split(a3).join(b3);
fs.writeFileSync(OS, os);
fs.writeFileSync(CS, cs);
console.log(`PATCH OK (nuage anime et colore)`);
