const fs = require(`fs`);
const Q = String.fromCharCode(34);
const HOST = `/app/src/Host.jsx`;
const CSS = `/app/src/styles.css`;
let h = fs.readFileSync(HOST, `utf8`);
let s = fs.readFileSync(CSS, `utf8`);
if (h.includes(`setThm(`)) { console.log(`HOST : DEJA APPLIQUEE`); }
else {
  const a1 = `.select(` + Q + `id, current_activity_id, allow_questions, title` + Q + `)`;
  const b1 = `.select(` + Q + `id, current_activity_id, allow_questions, title, theme` + Q + `)`;
  const a2 = `  const [allowQ, setAllowQ] = useState(true);`;
  const b2 = a2 + `
  const [theme, setTheme] = useState(` + Q + `classique` + Q + `);
  const setThm = async (v) => { const { error } = await supabase.from(` + Q + `presentations` + Q + `).update({ theme: v }).eq(` + Q + `id` + Q + `, presId); if (error) { setMsg(` + Q + `Erreur theme : ` + Q + ` + error.message); return; } setTheme(v); };`;
  const a3 = `    setAllowQ(pres.allow_questions !== false);`;
  const b3 = a3 + `
    if (pres.theme && pres.theme !== theme) setTheme(pres.theme);`;
  const a4 = `    <div className=` + Q + `wrap hostwrap` + Q + `>`;
  const b4 = `    <div className={` + Q + `wrap hostwrap theme-` + Q + ` + (theme || ` + Q + `classique` + Q + `)}>`;
  const a5 = `            <button className=` + Q + `btn amb` + Q + ` onClick={toggleMusic}>{music ? ` + Q + `Stop musique` + Q + ` : ` + Q + `Musique` + Q + `}</button>`;
  const b5 = a5 + `
            {[` + Q + `Classique` + Q + `, ` + Q + `Kahoot` + Q + `, ` + Q + `Pastel` + Q + `, ` + Q + `Neon` + Q + `, ` + Q + `Clair` + Q + `].map((t) => { const v = t.toLowerCase(); return (<button key={t} className={` + Q + `btn slim` + Q + ` + (theme === v ? ` + Q + ` lit` + Q + ` : ` + Q + Q + `)} onClick={() => setThm(v)}>{t}</button>); })}`;
  const checks = [[a1, `ANCRE 1`], [a2, `ANCRE 2`], [a3, `ANCRE 3`], [a4, `ANCRE 4`], [a5, `ANCRE 5`]];
  for (const [anc, nom] of checks) { if (!h.includes(anc)) { console.log(nom + ` INTROUVABLE - RIEN MODIFIE`); process.exit(1); } }
  h = h.split(a1).join(b1);
  h = h.replace(a2, b2);
  h = h.replace(a3, b3);
  h = h.replace(a4, b4);
  h = h.replace(a5, b5);
  fs.writeFileSync(HOST, h);
  console.log(`PATCH OK themes Host (5 ancres)`);
}
if (s.includes(`.theme-kahoot`)) { console.log(`CSS : DEJA APPLIQUEE`); }
else {
  s = s + `

/* Themes visuels (rustine 141) */
.theme-kahoot { background: #46217e; }
.theme-kahoot .card { background: #2f1d52; border-color: #7c4dff; color: #ffffff; }
.theme-kahoot h2, .theme-kahoot h3 { color: #ffe300; }
.theme-kahoot .muted { color: #c9b8ff; }
.theme-kahoot .btn { background: #ffe300; color: #3a0d73; border-color: #ffe300; }
.theme-kahoot .btn:hover { background: #fff176; }
.theme-kahoot .btn.lit { background: #ff9e00; border-color: #ff9e00; color: #3a0d73; }
.theme-pastel { background: #f3ecfb; color: #4c1d95; }
.theme-pastel .card { background: #ffffff; border-color: #e2d5f7; color: #3b2d5f; }
.theme-pastel h2, .theme-pastel h3 { color: #7c3aed; }
.theme-pastel .muted { color: #8b7bab; }
.theme-pastel .btn { background: #ede4fb; color: #4c1d95; border-color: #c9b3ef; }
.theme-pastel .btn:hover { background: #e0d0f8; }
.theme-pastel .btn.lit { background: #a78bfa; border-color: #a78bfa; color: #ffffff; }
.theme-neon { background: #06010f; }
.theme-neon .card { background: #120425; border-color: #ff2bd6; color: #f0f9ff; }
.theme-neon h2, .theme-neon h3 { color: #00e5ff; }
.theme-neon .muted { color: #7dd3fc; }
.theme-neon .btn { background: #ff2bd6; color: #120425; border-color: #ff2bd6; }
.theme-neon .btn:hover { background: #ff6ce1; }
.theme-neon .btn.lit { background: #00e5ff; border-color: #00e5ff; color: #120425; }
.theme-clair { background: #e7ebf2; color: #1e293b; }
.theme-clair .card { background: #ffffff; border-color: #cdd5e0; color: #1e293b; }
.theme-clair h2, .theme-clair h3 { color: #0f4c81; }
.theme-clair .muted { color: #64748b; }
.theme-clair .btn { background: #ffffff; color: #1e293b; border-color: #9aa8bd; }
.theme-clair .btn:hover { background: #eef2f7; }
.theme-clair .btn.lit { background: #0f4c81; border-color: #0f4c81; color: #ffffff; }`;
  fs.writeFileSync(CSS, s);
  console.log(`PATCH OK themes CSS`);
}
