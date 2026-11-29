var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`playOnce`) !== -1) { console.log(`DEJA APPLIQUEE (jingles)`); process.exit(0); }
var A1 = `const [music, setMusic] = useState(false);`;
var ADV = `advBusy.current = true;`;
var i1 = s.indexOf(A1);
var i2 = s.indexOf(ADV);
if (i1 === -1 || i2 === -1) { console.log(`ANCRE INTROUVABLE`); process.exit(1); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var NB = `  const dingRef = useRef(null);
  const playOnce = (notes, wave, gain) => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const c = new AC();
      notes.forEach((f, i) => {
        if (!f) return;
        const t = i * 0.15;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = wave;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + 0.14);
      });
      setTimeout(() => { try { c.close(); } catch (e) {} }, notes.length * 150 + 400);
    } catch (e) {}
  };
  const J_DEBUT = [523.25, 659.25, 783.99, 1046.5, 0, 783.99, 1046.5];
  const J_REFLEXION = [196, 0, 196, 0, 196, 0, 196, 0, 196];
  const J_REPONSE = [880, 1108.73, 1318.51, 1318.51, 1760, 0, 1318.51];`;
var DING = `    if (current && current.kind && String(current.kind).indexOf(~quiz~) === 0 && dingRef.current !== current.id) {
      dingRef.current = current.id;
      playOnce(J_REPONSE, ~triangle~, 0.1);
    }`;
NB = dec(NB); DING = dec(DING);
var BL = `          <button className=~btn~ onClick={toggleMusic}>{music ? ~Stop musique~ : ~Musique~}</button>`;
var BN = `          <button className=~btn~ onClick={toggleMusic}>{music ? ~Stop musique~ : ~Musique~}</button>
          <button className=~btn slim~ onClick={() => playOnce(J_DEBUT, ~triangle~, 0.12)}>Debut</button>
          <button className=~btn slim~ onClick={() => playOnce(J_REFLEXION, ~sine~, 0.14)}>Reflexion</button>
          <button className=~btn slim~ onClick={() => playOnce(J_REPONSE, ~triangle~, 0.12)}>Reponse</button>`;
BL = dec(BL); BN = dec(BN);
if (s.indexOf(BL) === -1) { console.log(`BOUTON INTROUVABLE`); process.exit(1); }
var out = s.slice(0, i1) + NB + String.fromCharCode(10) + s.slice(i1);
var i3 = out.indexOf(ADV);
out = out.slice(0, i3 + ADV.length) + String.fromCharCode(10) + DING + out.slice(i3 + ADV.length);
out = out.replace(BL, BN);
fs.writeFileSync(p, out);
console.log(`PATCH OK (jingles TV)`);
