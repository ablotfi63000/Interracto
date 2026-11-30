var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`demoRecap`) !== -1) { console.log(`DEJA APPLIQUEE (mode demo)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var F1O = `    setRecapData({ quiz: rq(~quiz~), poll: rq(~poll~), rank: rq(~rank~), cloud: rq(~cloud~), open: rq(~open~), rating: rq(~rating~) });
    setRecapView(~general~);
    setRecapFocus(null);
  }`;
F1O = dec(F1O);
var F1W = `    setRecapData({ quiz: rq(~quiz~), poll: rq(~poll~), rank: rq(~rank~), cloud: rq(~cloud~), open: rq(~open~), rating: rq(~rating~) });
    setRecapView(~general~);
    setRecapFocus(null);
  }
  const demoRecap = async () => {
    if (!acts.length) { setMsg(~Aucune question dans la seance.~); return; }
    const ids = acts.map((a) => a.id);
    const { data: allOpts } = await supabase.from(~options~).select(~*~).in(~activity_id~, ids);
    const rnd = (n) => Math.floor(Math.random() * n);
    const NICKS = [~Alice~, ~Bilal~, ~Chloe~, ~David~, ~Emma~, ~Farid~, ~Gaby~, ~Hugo~, ~Ines~, ~Jules~, ~Karim~, ~Lea~];
    const quizzes = acts.filter((a) => a.kind === ~quiz~);
    const tot = quizzes.length;
    const pp = [];
    const rdata = { quiz: [], poll: [], rank: [], cloud: [], open: [], rating: [] };
    const tmS = new Map();
    let maxp = 1;
    for (const a of acts) {
      const opts = (allOpts ?? []).filter((o) => o.activity_id === a.id).sort((x, y) => (x.position ?? 0) - (y.position ?? 0));
      const nRep = 8 + rnd(5);
      maxp = Math.max(maxp, nRep);
      let extra = ~~;
      if (a.kind === ~quiz~) {
        let ok = 0;
        const cnt = {};
        for (let i = 0; i < nRep; i++) {
          const good = Math.random() < 0.55;
          if (a.multi) {
            const cs = opts.filter((o) => o.is_correct).map((o) => o.id);
            const picks = good ? cs : opts.map((o) => o.id).filter(() => Math.random() < 0.4);
            picks.forEach((pid) => { cnt[pid] = (cnt[pid] ?? 0) + 1; });
            if (good) ok++;
          } else {
            const pick = good ? (opts.find((o) => o.id === a.correct_id) ?? opts[0]) : opts[rnd(Math.max(1, opts.length))];
            cnt[pick.id] = (cnt[pick.id] ?? 0) + 1;
            if (good) ok++;
          }
        }
        extra = Math.round((ok / nRep) * 100) + ~% de reussite~;
        rdata.quiz.push({ question: a.question, pct: Math.round((ok / nRep) * 100), options: opts.map((o) => ({ label: o.label, n: cnt[o.id] ?? 0, correct: a.multi ? o.is_correct : o.id === a.correct_id })) });
      } else if (a.kind === ~poll~) {
        const cnt = {};
        for (let i = 0; i < nRep; i++) { const o = opts[rnd(Math.max(1, opts.length))]; cnt[o.id] = (cnt[o.id] ?? 0) + 1; }
        let bl = null; let bn = 0;
        opts.forEach((o) => { if ((cnt[o.id] ?? 0) > bn) { bn = cnt[o.id]; bl = o.label; } });
        extra = bl ? ~Top : ~ + bl : ~~;
        rdata.poll.push({ question: a.question, options: opts.map((o) => ({ label: o.label, n: cnt[o.id] ?? 0, correct: false })) });
      } else if (a.kind === ~rank~) {
        const sums = {}; const nums = {};
        for (let i = 0; i < nRep; i++) {
          const order = [...opts].sort(() => Math.random() - 0.5);
          order.forEach((o, idx) => { sums[o.id] = (sums[o.id] ?? 0) + idx + 1; nums[o.id] = (nums[o.id] ?? 0) + 1; });
        }
        extra = nRep + ~ classements~;
        rdata.rank.push({ question: a.question, items: opts.map((o) => ({ label: o.label, avg: (sums[o.id] ?? 0) / Math.max(1, nums[o.id] ?? 1) })) });
      } else if (a.kind === ~rating~) {
        const hist = [0, 0, 0, 0, 0];
        for (let i = 0; i < nRep; i++) { hist[rnd(5)]++; }
        const avg = hist.reduce((s2, n, i) => s2 + n * (i + 1), 0) / nRep;
        extra = ~Moyenne : ~ + avg.toFixed(1) + ~/5~;
        rdata.rating.push({ question: a.question, avg, hist });
      } else {
        const POOL = [~liberte~, ~art~, ~science~, ~reforme~, ~humanisme~, ~peinture~, ~florence~, ~genie~, ~decouverte~, ~imprimerie~, ~europe~, ~lumieres~];
        const cnt = {};
        const nb = 6 + rnd(6);
        for (let i = 0; i < nb; i++) { const w = POOL[rnd(POOL.length)]; cnt[w] = (cnt[w] ?? 0) + 1; }
        const words = Object.entries(cnt).sort((x, y) => y[1] - x[1]);
        extra = words.length ? ~Dominant : ~ + words[0][0] : ~~;
        (rdata[a.kind] ?? []).push({ question: a.question, words });
      }
      pp.push({ kind: a.kind, question: a.question, n: nRep, extra });
    }
    const st = NICKS.map((nm, i) => {
      const answered = Math.max(1, acts.length - rnd(3));
      const correct = Math.max(0, Math.min(tot, Math.round(tot * (0.3 + Math.random() * 0.6))));
      const team = 1 + (i % 4);
      const k = String(team);
      const p = tmS.get(k) || { nb: 0, correct: 0 };
      p.nb++;
      p.correct += correct > 0 ? 1 : 0;
      tmS.set(k, p);
      return [nm, answered, correct, tot];
    }).sort((x, y) => y[2] - x[2] || y[1] - x[1]).slice(0, 20);
    setStats(st);
    setTstats([...tmS.entries()].sort((x, y) => y[1].correct - x[1].correct).map(([k, p]) => [parseInt(k, 10), p.nb, p.correct, tot]));
    setPstats([pp, maxp]);
    setRecapData(rdata);
    setRecapView(~general~);
    setRecapFocus(null);
    setEndRecap(true);
    setMsg(~Apercu demo genere : reponses simulees, aucune donnee reelle modifiee.~);
  };`;
F1W = dec(F1W);
if (s.indexOf(F1O) === -1) { console.log(`ANCRE F1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(F1O) !== s.lastIndexOf(F1O)) { console.log(`ANCRE F1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(F1O, F1W);
var F2O = `            <button className=~btn bilan~ onClick={showStats}>Stats eleves</button>`;
F2O = dec(F2O);
var F2W = `            <button className=~btn bilan~ onClick={showStats}>Stats eleves</button>
            <button className=~btn bilan~ onClick={demoRecap}>Demo</button>`;
F2W = dec(F2W);
if (s.indexOf(F2O) === -1) { console.log(`ANCRE F2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(F2O) !== s.lastIndexOf(F2O)) { console.log(`ANCRE F2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(F2O, F2W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (mode demo pour bilan)`);
