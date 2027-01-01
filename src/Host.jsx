import Qr from "./Qr.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase, baseUrl } from "./lib/supabase.js";
import Login from "./Login.jsx";
import { APP_VERSION } from "./version";

const norm = (w) =>
  (w ?? "").toString().trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[.,;:!?'"«»()]/g, "").replace(/^(.{3,}[^s])s$/, "$1");

export default function Host(props) {
  const [me, setMe] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setMe(data.session ? data.session.user : null); });
    const sub = supabase.auth.onAuthStateChange((evt, s) => { setMe(s ? s.user : null); });
    return () => { sub.data.subscription.unsubscribe(); };
  }, []);
  if (me === undefined) return null;
  if (!me || window.location.hash.includes("type=recovery")) return <Login />;
  return <HostInner {...props} />;
}

function HostInner({ code }) {
  const [presId, setPresId] = useState(null);
  const [presTitle, setPresTitle] = useState("");
  const [acts, setActs] = useState([]);
  const [current, setCurrent] = useState(null);
  const [counts, setCounts] = useState({});
  const [forms, setForms] = useState({});
  const [tcol, setTcol] = useState({});
  const [ratings, setRatings] = useState([]);
  const TCOL = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#6b7280"];
  const WCOL = ["#f472b6", "#60a5fa", "#34d399", "#fbbf24", "#a78bfa", "#fb7185", "#2dd4bf", "#fb923c"];
  const [reactions, setReactions] = useState({});
  const [reactPulse, setReactPulse] = useState(0);
  const [reactTick, setReactTick] = useState(0);
  const qStartRef = useRef(0);
  const reactCountRef = useRef(0);
  useEffect(() => { setReactions({}); setReactPulse(0); qStartRef.current = Date.now(); reactCountRef.current = 0; }, [current?.id]);
  useEffect(() => {
    if (!reactPulse) return;
    const t = setInterval(() => setReactTick(Date.now()), 1000);
    return () => clearInterval(t);
  }, [reactPulse]);
  useEffect(() => {
    if (!presId) return;
    let alive = true;
    const poll = async () => {
      const since = new Date(qStartRef.current || (Date.now() - 600000)).toISOString();
      const { data: rs } = await supabase.from("reactions").select("emoji").eq("presentation_id", presId).gte("created_at", since);
      if (!alive) return;
      const agg = {};
      (rs ?? []).forEach((x) => { agg[x.emoji] = (agg[x.emoji] ?? 0) + 1; });
      setReactions(agg);
      const tot = (rs ?? []).length;
      if (tot > (reactCountRef.current || 0)) {
        const nnow = Date.now();
        setReactPulse(nnow);
        setReactTick(nnow);
      }
      reactCountRef.current = tot;
    };
    poll();
    const t = setInterval(poll, 3000);
    return () => { alive = false; clearInterval(t); };
  }, [presId, current?.id]);
  const [revealed, setRevealed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const playTimer = useRef(null);
  const playGap = useRef(null);
  useEffect(() => {
    if (playing) return;
    if (playTimer.current) { clearTimeout(playTimer.current); playTimer.current = null; }
    if (playGap.current) { clearTimeout(playGap.current); playGap.current = null; }
  }, [playing]);
  const [now, setNow] = useState(Date.now());
  const [online, setOnline] = useState(0);
  const [offline, setOffline] = useState(false);
  const [msg, setMsg] = useState("");
  const [board, setBoard] = useState(null);
  const [stats, setStats] = useState(null);
  const [tstats, setTstats] = useState(null);
  const [pstats, setPstats] = useState(null);
  const [endRecap, setEndRecap] = useState(false);
  const [podFinal, setPodFinal] = useState(false);
  const [showLobby, setShowLobby] = useState(false);
  const [recapView, setRecapView] = useState("general");
  const [recapData, setRecapData] = useState(null);
  const [recapFocus, setRecapFocus] = useState(null);
  const [flash, setFlash] = useState(false);
  const [flashKind, setFlashKind] = useState("quiz");
  const [flashQ, setFlashQ] = useState("");
  const [flashA, setFlashA] = useState("");
  const [flashB, setFlashB] = useState("");
  const [flashC, setFlashC] = useState("");
  const [flashD, setFlashD] = useState("");
  const [flashOK, setFlashOK] = useState(1);
  const [liveTeams, setLiveTeams] = useState(null);
  const [cold, setCold] = useState(false);
  const [paused, setPaused] = useState(false);
  const advFn = useRef(null);
  const advBusy = useRef(false);
  const playStart = useRef(0);
  const [rankData, setRankData] = useState(null);
  const [form, setForm] = useState({
    kind: "poll",
    question: "",
    options: ["", ""],
    correct: 0,
    multi: false,
    corrects: [],
    duration: Number(localStorage.getItem("interacto_durn")) || 30,
    tags: "",
  });

  const [importTxt, setImportTxt] = useState("");
  const [editId, setEditId] = useState(null);
  const [stuQs, setStuQs] = useState([]);
  const [fsQ, setFsQ] = useState(null);
  const [allowQ, setAllowQ] = useState(true);
  const [theme, setTheme] = useState("classique");
  const setThm = async (v) => { const { error } = await supabase.from("presentations").update({ theme: v }).eq("id", presId); if (error) { setMsg("Erreur theme : " + error.message); return; } setTheme(v); };
  const [teleCmd, setTeleCmd] = useState(true);
  const [biblio, setBiblio] = useState(null);
  const [biblioSearch, setBiblioSearch] = useState("");
  const [biblioSel, setBiblioSel] = useState(new Set());
  const [biblioScope, setBiblioScope] = useState("all");
  const [biblioDif, setBiblioDif] = useState(0);
  const [biblioTag, setBiblioTag] = useState("");
  const [biblioN, setBiblioN] = useState(15);
  const [editBiblioId, setEditBiblioId] = useState(null);
  const [impHelp, setImpHelp] = useState(false);
  const [barHelp, setBarHelp] = useState(false);
  const [dupOpen, setDupOpen] = useState(false);
  const [dups, setDups] = useState([]);
  const [biblioOrder, setBiblioOrder] = useState("ordre");
  const [meEmail, setMeEmail] = useState(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setMeEmail(data.session?.user?.email ?? null); });
  }, []);
  const [light, setLight] = useState(localStorage.getItem("interacto_theme") === "light");
  const [screenLight, setScreenLight] = useState(localStorage.getItem("interacto_screenlight") === "light");
  const [fsOn, setFsOn] = useState(false);
  const [barOpen, setBarOpen] = useState({ q: true, d: true, a: true, b: true });
  useEffect(() => { document.body.classList.toggle("light", light); }, [light]);

  const loadStuQs = useCallback(async () => {
    if (!presId) return;
    const { data: qs } = await supabase.from("questions").select("*").eq("presentation_id", presId).order("votes", { ascending: false });
    setStuQs(qs ?? []);
  }, [presId]);
  useEffect(() => {
    if (!presId) return;
    loadStuQs();
    const t = setInterval(loadStuQs, 3000);
    return () => clearInterval(t);
  }, [presId]);
  const answerQ = async (q) => { await supabase.from("questions").update({ answered: !q.answered }).eq("id", q.id); loadStuQs(); };
  const delQ = async (q) => { await supabase.from("questions").delete().eq("id", q.id); loadStuQs(); };
  const clearQs = async () => { if (!window.confirm("Effacer toutes les questions des étudiants de la seance ?")) return; const { error } = await supabase.from("questions").delete().eq("presentation_id", presId); if (error) { setMsg("Nettoyage impossible : " + error.message); return; } setMsg("Questions des étudiants nettoyees."); loadStuQs(); };
  const stuToActivity = async (q) => {
    if (!q?.body?.trim()) return;
    const { data: act, error } = await supabase
      .from("activities")
      .insert({
        presentation_id: presId,
        kind: "cloud",
        question: q.body.trim(),
        category: "Question des étudiants",
        position: acts.length,
        status: "closed",
      })
      .select()
      .single();
    if (error || !act) { setMsg("Conversion impossible : " + (error ? error.message : "inconnue")); return; }
    await supabase.from("questions").update({ answered: true }).eq("id", q.id);
    await loadSession();
    loadStuQs();
    setMsg("Question des étudiants transformee en nuage de mots, ajoutee en fin de seance.");
  };
  const joinUrl = baseUrl() + "#/j/" + code;

  const computeLiveTeams = useCallback(async () => {
    const quizzes = acts.filter((a) => (a.kind === "quiz" || a.kind === "vf") && a.status === "closed");
    if (!quizzes.length) { setLiveTeams((lt) => (lt === null ? null : [])); return; }
    const ids = quizzes.map((a) => a.id);
    const { data: allOpts } = await supabase.from("options").select("*").in("activity_id", ids);
    const { data: resps } = await supabase.from("responses").select("*").in("activity_id", ids);
    const actById = new Map(quizzes.map((a) => [a.id, a]));
    const seen = new Set();
    const tm = new Map();
    (resps ?? []).forEach((r) => {
      const a = actById.get(r.activity_id);
      if (!a) return;
      const key = mergeKey(r) + "|" + r.activity_id;
      if (seen.has(key)) return;
      seen.add(key);
      const tk = String(r.team || 0);
      if (tk === "0") return;
      const p = tm.get(tk) || { correct: 0, nb: 0 };
      let ok = false;
      if (a.multi) {
        const cs = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
        ok = r.option_ids?.length === cs.size && r.option_ids.every((x) => cs.has(x));
      } else {
        ok = r.option_id === (a.correct_id || (allOpts ?? []).find((o) => o.activity_id === a.id && o.is_correct)?.id);
      }
      if (ok) p.correct++;
      p.nb++;
      tm.set(tk, p);
    });
    setLiveTeams(
      [...tm.entries()]
        .map(([k, p]) => ({ team: parseInt(k, 10), correct: p.correct, nb: p.nb, pct: p.nb ? Math.round((100 * p.correct) / p.nb) : 0 }))
        .sort((x, y) => y.correct - x.correct)
    );
  }, [acts]);

  useEffect(() => {
    if (liveTeams === null) return;
    computeLiveTeams();
    const t = setInterval(computeLiveTeams, 5000);
    return () => clearInterval(t);
  }, [liveTeams === null, computeLiveTeams]);

  const toggleLiveTeams = () => setLiveTeams((lt) => (lt === null ? [] : null));
  const [soloRank, setSoloRank] = useState(null);
  const computeLiveSolo = useCallback(async () => { const quizzes = acts.filter((a) => (a.kind === "quiz" || a.kind === "vf") && a.status === "closed"); if (!quizzes.length) { setSoloRank((lt) => (lt === null ? null : [])); return; } const ids = quizzes.map((a) => a.id); const { data: allOpts } = await supabase.from("options").select("*").in("activity_id", ids); const { data: resps } = await supabase.from("responses").select("*").in("activity_id", ids); const actById = new Map(quizzes.map((a) => [a.id, a])); const seen = new Set(); const tm = new Map(); (resps ?? []).forEach((r) => { const a = actById.get(r.activity_id); if (!a) return; const key = mergeKey(r) + "|" + r.activity_id; if (seen.has(key)) return; seen.add(key); const mk = mergeKey(r); const p = tm.get(mk) || { name: r.nickname || mk || "Anonyme", correct: 0, nb: 0 }; let ok = false; if (a.multi) { const cs = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id)); ok = r.option_ids?.length === cs.size && r.option_ids.every((x) => cs.has(x)); } else { ok = r.option_id === (a.correct_id || (allOpts ?? []).find((o) => o.activity_id === a.id && o.is_correct)?.id); } if (ok) p.correct++; p.nb++; tm.set(mk, p); }); setSoloRank([...tm.values()].map((p) => ({ ...p, pct: p.nb ? Math.round((100 * p.correct) / p.nb) : 0 })).sort((x, y) => y.correct - x.correct || y.pct - x.pct).slice(0, 12)); }, [acts]);
  useEffect(() => { if (soloRank === null) return; computeLiveSolo(); const t = setInterval(computeLiveSolo, 5000); return () => clearInterval(t); }, [soloRank === null, computeLiveSolo]);
  const toggleSoloRank = () => setSoloRank((lt) => (lt === null ? [] : null));

  async function showActivity(activityId) {
    if (!activityId) {
      setCurrent(null);
      return;
    }
    setRevealed(false);
    supabase.from("activities").update({ revealed: false }).eq("id", activityId);
    const { data: act } = await supabase.from("activities").select("*").eq("id", activityId).single();
    const { data: opts } = await supabase.from("options").select("*").eq("activity_id", activityId).order("position");
    const { data: resps } = await supabase.from("responses").select("*").eq("activity_id", activityId);
    const c = {};
    const f = {};
    const tw = {};
    const ra = [];
    (resps ?? []).forEach((r) => {
      if (r.option_ids?.length) {
        r.option_ids.forEach((oid) => {
          c[oid] = (c[oid] ?? 0) + 1;
        });
      } else if (r.option_id) {
        c[r.option_id] = (c[r.option_id] ?? 0) + 1;
      } else if (r.rating != null) {
        ra.push(r.rating);
      } else {
        const k = norm(r.word);
        c[k] = (c[k] ?? 0) + 1;
        f[k] = f[k] || {};
        f[k][r.word] = (f[k][r.word] ?? 0) + 1;
        tw[k] = tw[k] || {};
        tw[k][String(r.team || 0)] = (tw[k][String(r.team || 0)] ?? 0) + 1;
      }
    });
    const best = {};
    Object.entries(f).forEach(([k, m]) => { best[k] = Object.entries(m).sort((x, y) => y[1] - x[1])[0][0]; });
    const tbest = {};
    Object.entries(tw).forEach(([k, m]) => { tbest[k] = Object.entries(m).sort((x, y) => y[1] - x[1])[0][0]; });
    setCounts(c);
    setForms(best);
    setTcol(tbest);
    setRatings(ra);
    setCurrent({ ...act, options: opts ?? [] });
  }

  useEffect(() => {
    const off = () => setOffline(true);
    const on = () => setOffline(false);
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => { window.removeEventListener("offline", off); window.removeEventListener("online", on); };
  }, []);
  const loadSession = useCallback(async () => {
    const { data: pres } = await supabase
      .from("presentations")
      .select("id, current_activity_id, allow_questions, title, theme, defile, paused, cold_mode")
      .eq("code", code)
      .single();
    if (!pres) {
      setMsg("Session introuvable. Créez-en une depuis l'accueil.");
      return;
    }
    setPresId(pres.id);
    setPresTitle(pres.title ?? "");
    setAllowQ(pres.allow_questions !== false);
    if (pres.theme && pres.theme !== theme) setTheme(pres.theme);
    if (pres.cold_mode) setCold(true);
    const { data } = await supabase
      .from("activities")
      .select("*")
      .eq("presentation_id", pres.id)
      .order("position");
    setActs(data ?? []);
    let wasRev = false;
    if (pres.current_activity_id) { const { data: cur } = await supabase.from("activities").select("revealed").eq("id", pres.current_activity_id).single(); wasRev = !!cur?.revealed; }
    await showActivity(pres.current_activity_id);
    if (wasRev) { await new Promise((r) => setTimeout(r, 800)); supabase.from("activities").update({ revealed: true }).eq("id", pres.current_activity_id); setRevealed(true); }
    if (pres.defile) { setPlaying(true); setPaused(!!pres.paused); setMsg("Seance reprise."); }
  }, [code]);

  useEffect(() => {
    loadSession();
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [loadSession]);

  useEffect(() => {
    if (!revealed || current?.kind !== "rank") {
      setRankData(null);
      return;
    }
    let alive = true;
    const compute = async () => {
      const { data: resps } = await supabase.from("responses").select("option_ids").eq("activity_id", current.id);
      if (!alive) return;
      const sums = {};
      const nums = {};
      (resps ?? []).forEach((r) => {
        (r.option_ids ?? []).forEach((oid, i) => {
          sums[oid] = (sums[oid] ?? 0) + i + 1;
          nums[oid] = (nums[oid] ?? 0) + 1;
        });
      });
      setRankData(
        (current.options ?? [])
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          .map((o, oi) => ({ label: o.label, ideal: oi, avg: nums[o.id] ? sums[o.id] / nums[o.id] : null }))
          .sort((a, b) => (a.avg ?? 99) - (b.avg ?? 99))
      );
    };
    compute();
    const t = setInterval(compute, 3000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [revealed, current?.id, current?.kind]);

  useEffect(() => {
    const ch = supabase.channel("presence-" + code, {
      config: { presence: { key: "host" } },
    });
    ch.on("presence", { event: "sync" }, () => {
      setOnline(Object.keys(ch.presenceState()).filter((k) => k !== "host" && k !== "tele").length);
    });
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") { ch.track({ role: "host" }); setOffline(false); } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") { setOffline(true); }
    });
    return () => {
      supabase.removeChannel(ch);
    };
  }, [code]);

  useEffect(() => {
    if (!presId) return;
    const channel = supabase
      .channel("host-" + code)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "responses" },
        (p) => {
          const r = p.new;
          if (current && r.activity_id === current.id) {
            if (r.option_ids?.length) {
              setCounts((c0) => {
                const c = { ...c0 };
                r.option_ids.forEach((oid) => {
                  c[oid] = (c[oid] ?? 0) + 1;
                });
                return c;
              });
            } else if (r.option_id) {
              setCounts((c) => ({ ...c, [r.option_id]: (c[r.option_id] ?? 0) + 1 }));
            } else if (r.rating != null) {
              setRatings((rr) => [...rr, r.rating]);
            } else {
              const k = norm(r.word);
              setCounts((c) => ({ ...c, [k]: (c[k] ?? 0) + 1 }));
              setForms((f0) => ({ ...f0, [k]: f0[k] || r.word }));
              if (r.team) setTcol((tc) => ({ ...tc, [k]: tc[k] || String(r.team) }));
            }
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "presentations" },
        (p) => {
          if (p.new.id !== presId) return;
          if (p.new.title !== undefined) setPresTitle(p.new.title ?? "");
          if (p.new.current_activity_id !== (current?.id ?? null)) {
            showActivity(p.new.current_activity_id);
          }
          if (p.new.paused !== undefined) setPaused(!!p.new.paused);
          if (p.new.defile && !playing) {
            setPlaying(true);
            playStart.current = Date.now();
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "activities" },
        (p) => {
          if (presId && p.new.presentation_id === presId && current && p.new.id === current.id) {
            setCurrent((c) => (c ? { ...c, status: p.new.status, revealed: p.new.revealed, duration_sec: p.new.duration_sec, opened_at: p.new.opened_at } : c));
            setRevealed(!!p.new.revealed);
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [presId, code, current?.id]);

  async function stopRun() {
    setPlaying(false);
    if (playTimer.current) { clearTimeout(playTimer.current); playTimer.current = null; }
    if (playGap.current) { clearTimeout(playGap.current); playGap.current = null; }
    if (presId) {
      const { error } = await supabase.from("presentations").update({ defile: false, paused: false }).eq("id", presId);
      if (error) setMsg("Arret impossible : " + error.message);
      if (current && current.status === "open") {
        await supabase.from("activities").update({ status: "closed", revealed: true }).eq("id", current.id);
      }
    }
  }

  async function togglePause() {
    if (!presId) return;
    const val = !paused;
    setPaused(val);
    const { error } = await supabase.from("presentations").update({ paused: val }).eq("id", presId);
    if (error) { setPaused(!val); setMsg("Pause impossible : " + error.message); return; }
    if (!val && current && current.status === "open") {
      await supabase.from("activities").update({ opened_at: new Date().toISOString() }).eq("id", current.id);
      setMsg("Reprise : chrono de la question relance.");
    } else {
      setMsg(val ? "Defile suspendu." : "Reprise du defile.");
    }
  }

  async function navRun(dir) {
    if (!playing || !current) return;
    const idx = acts.findIndex((a) => a.id === current.id);
    const tgt = acts[idx + dir];
    if (!tgt) { setMsg(dir < 0 ? "Premiere question du defile." : "Derniere question du defile."); return; }
    await supabase.from("activities").update({ status: "closed" }).eq("id", current.id);
    await supabase.from("activities").update(cold ? { status: "closed" } : { status: "open", opened_at: new Date().toISOString() }).eq("id", tgt.id);
    await supabase.from("presentations").update({ current_activity_id: tgt.id }).eq("id", presId);
    setMsg("Question " + (idx + dir + 1) + " / " + acts.length);
  }

  async function toggleChrono(a) {
    if (a.status !== "open") { setMsg("Ouvrez d abord la question pour changer le mode chrono."); return; }
    const s = a.duration_sec === 0 ? (Number(localStorage.getItem("interacto_durn")) || 30) : 0;
    const { error } = await supabase.from("activities").update({ duration_sec: s, opened_at: new Date().toISOString() }).eq("id", a.id);
    if (error) { setMsg("Erreur chrono : " + error.message); return; }
    setCurrent((c) => (c ? { ...c, duration_sec: s, opened_at: new Date().toISOString() } : c));
    setMsg(s === 0 ? "Sans chrono : verrouillez la question quand vous voulez." : "Chrono de " + s + " s relance.");
  }
  async function addTime(sec) {
    if (!current) return;
    if (current.status !== "open") { setMsg("Ouvrez d abord la question pour ajuster le chrono."); return; }
    const dur = Math.min(900, Math.max(5, (current.duration_sec || 30) + sec));
    const { error } = await supabase.from("activities").update({ duration_sec: dur }).eq("id", current.id);
    if (error) { setMsg("Erreur chrono : " + error.message); return; }
    setCurrent((c) => (c ? { ...c, duration_sec: dur } : c));
    setMsg("Chrono " + (sec > 0 ? "+" : "") + sec + "s (total " + dur + "s).");
  }

  async function setDur(s) {
    if (!current || current.status !== "open") return;
    await supabase.from("activities").update({ duration_sec: s, opened_at: new Date().toISOString() }).eq("id", current.id);
    try { await supabase.from("activities").update({ duration_sec: s }).eq("presentation_id", presId).is("opened_at", null); } catch (e) {}
    try { localStorage.setItem("interacto_durn", String(s)); } catch (e) {}
    setCurrent((c) => (c ? { ...c, duration_sec: s, opened_at: new Date().toISOString() } : c));
  }

  async function startRun() {
    if (!acts.length) { setMsg("Aucune question dans la seance."); return; }
    if (playTimer.current) { clearTimeout(playTimer.current); playTimer.current = null; }
    if (playGap.current) { clearTimeout(playGap.current); playGap.current = null; }
    setEndRecap(false);
    playStart.current = Date.now();
    const upd = await supabase.from("presentations").update({ defile: true, paused: false }).eq("id", presId);
    if (upd.error) { setMsg("Defile impossible : " + upd.error.message); return; }
    setPlaying(true);
    setPaused(false);
    setMsg("Defile NAS en route : il continue meme en arriere-plan.");
  }

  async function focusActivity(a) {
    setEndRecap(false);
    await supabase.from("presentations").update({ current_activity_id: a.id }).eq("id", presId);
    await showActivity(a.id);
  }

  async function poserFlash() {
    const q = flashQ.trim();
    if (!q) { setMsg("Flash : tapez la question."); return; }
    const kind = flashKind;
    const labels = [flashA, flashB, flashC, flashD].map((s) => (s || "").trim()).filter(Boolean);
    if ((kind === "quiz" || kind === "poll") && labels.length < 2) { setMsg("Flash : tapez au moins 2 reponses."); return; }
    if (kind === "quiz" && (flashOK < 1 || flashOK > labels.length)) { setMsg("Flash : cochez la bonne reponse."); return; }
    const durn = Number(localStorage.getItem("interacto_durn")) || 30;
    const { data: act, error: errF } = await supabase.from("activities").insert({
      presentation_id: presId,
      kind: kind,
      question: q,
      category: null,
      multi: false,
      duration_sec: kind === "quiz" ? durn : null,
      position: acts.reduce((m, x) => Math.max(m, x.position ?? 0), 0) + 1,
      status: (cold ? "closed" : "open"),
      opened_at: (cold ? null : new Date().toISOString()),
      image_url: null,
      explanation: null,
      keywords: null,
    }).select().single();
    if (!act || errF) { setMsg("Flash : " + (errF ? errF.message : "insertion echouee")); return; }
    if (kind === "quiz" || kind === "poll") {
      const { data: opts } = await supabase.from("options").insert(
        labels.map((label, i) => ({ activity_id: act.id, label: label, position: i, is_correct: kind === "quiz" && flashOK === i + 1 }))
      ).select();
      if (kind === "quiz" && opts && opts[flashOK - 1]) {
        await supabase.from("activities").update({ correct_id: opts[flashOK - 1].id }).eq("id", act.id);
      }
    }
    await supabase.from("presentations").update({ current_activity_id: act.id }).eq("id", presId);
    setFlash(false);
    setFlashQ("");
    setFlashA("");
    setFlashB("");
    setFlashC("");
    setFlashD("");
    setFlashOK(1);
    await loadSession();
    setMsg("Question flash posee : les eleves peuvent repondre.");
  }
  const [rejAsk, setRejAsk] = useState(false);
  async function rejouerTout(efface) {
    setRejAsk(false);
    if (acts.length === 0) { setMsg("Aucune question dans cette session."); return; }
    const ids = acts.map((a) => a.id);
    if (efface) { const { error } = await supabase.rpc("clear_responses", { p_code: code }); if (error) { setMsg("Erreur effacement : " + error.message); return; } }
    const { error } = await supabase.from("activities").update(cold ? { status: "closed", revealed: false } : { status: "open", opened_at: new Date().toISOString(), revealed: false }).eq("id", acts[0].id);
    if (error) { setMsg("Erreur ouverture : " + error.message); return; }
    const { error: errP } = await supabase.from("presentations").update({ current_activity_id: acts[0].id, defile: false, paused: false, ended: false }).eq("id", presId);
    if (errP) { setMsg("Erreur rejouer : " + errP.message); return; }
    await showActivity(acts[0].id);
  }
  async function reposer(a) {
    const { data: opts } = await supabase.from("options").select("*").eq("activity_id", a.id).order("position");
    const os = opts ?? [];
    const { data: act, error: errR } = await supabase.from("activities").insert({
      presentation_id: presId,
      kind: a.kind,
      question: a.question,
      category: a.category ?? null,
      multi: a.multi ?? false,
      duration_sec: a.duration_sec ?? null,
      position: acts.reduce((m, x) => Math.max(m, x.position ?? 0), 0) + 1,
      status: (cold ? "closed" : "open"),
      opened_at: (cold ? null : new Date().toISOString()),
      image_url: a.image_url ?? null,
      explanation: a.explanation ?? null,
      keywords: a.keywords ?? null,
    }).select().single();
    if (!act || errR) { setMsg("Reposer : " + (errR ? errR.message : "insertion echouee")); return; }
    if (os.length) {
      const { data: nos } = await supabase.from("options").insert(
        os.map((o, i) => ({ activity_id: act.id, label: o.label, position: i, is_correct: o.is_correct }))
      ).select();
      if (a.kind === "quiz" && !a.multi && a.correct_id) {
        const src = os.find((x) => x.id === a.correct_id);
        const good = src ? nos.find((x) => x.label === src.label) : null;
        if (good) await supabase.from("activities").update({ correct_id: good.id }).eq("id", act.id);
      }
    }
    await supabase.from("presentations").update({ current_activity_id: act.id }).eq("id", presId);
    await loadSession();
    setMsg("Question reposee : les eleves peuvent re-repondre.");
  }
  async function reuse(a) {
    const { data: opts } = await supabase.from("options").select("*").eq("activity_id", a.id).order("position");
    const os = opts ?? [];
    setForm({
      vf: false,
      kind: a.kind,
      question: a.question,
      image_url: a.image_url,
      explanation: a.explanation,
      options: a.kind === "cloud" ? ["", ""] : os.length ? os.map((o) => o.label) : ["", ""],
      correct: a.multi ? 0 : Math.max(0, os.findIndex((o) => o.id === a.correct_id)),
      corrects: os.map((o, i) => (o.is_correct ? i : -1)).filter((i) => i >= 0),
      multi: a.multi,
      duration: a.duration_sec ?? 30,
      category: a.category ?? "",
    });
    setMsg("Question reprise dans le formulaire : ajustez puis validez.");
  }

  async function reprogram(a) {
    const { data: act, error: errA } = await supabase
      .from("activities")
      .insert({
        presentation_id: presId,
        kind: a.kind,
        question: a.question,
      image_url: a.image_url,
      explanation: a.explanation,
        multi: a.multi,
        duration_sec: a.duration_sec,
        category: a.category ?? null,
        position: acts.length,
        status: "closed",
      })
      .select()
      .single();
    const { data: opts } = await supabase
      .from("options")
      .select("*")
      .eq("activity_id", a.id)
      .order("position");
    const os = opts ?? [];
    if (os.length) {
      const { data: newOpts } = await supabase
        .from("options")
        .insert(os.map((o) => ({ activity_id: act.id, label: o.label, position: o.position, is_correct: a.multi ? o.is_correct : false })))
        .select();
      if (!a.multi && a.correct_id) {
        const src = os.find((x) => x.id === a.correct_id)?.label ?? "";
        const good = newOpts?.find((o) => o.label === src);
        if (good) await supabase.from("activities").update({ correct_id: good.id }).eq("id", act.id);
      }
    }
    await loadSession();
    setMsg("Question reprogrammee en fin de seance.");
  }

  async function toggleCold() {
    const val = !cold;
    setCold(val);
    const { error } = await supabase.from("presentations").update({ cold_mode: val }).eq("id", presId);
    if (error) { setCold(!val); setMsg("Erreur mode froid."); return; }
    setMsg(val ? "Mode froid : questions projetees verrouillees, cliquez Ouvrir pour lancer les votes." : "Mode froid desactive.");
  }
  async function toggleOpen(a) {
    const status = a.status === "open" ? "closed" : "open";
    const patch = { status };
    if (status === "open") patch.opened_at = new Date().toISOString();
    await supabase.from("activities").update(patch).eq("id", a.id);
    setActs((prev) => prev.map((x) => (x.id === a.id ? { ...x, ...patch } : x)));
    if (current?.id === a.id) setCurrent((c) => ({ ...c, ...patch }));
  }
  function tsvGuess(oneLine) {
    const c = oneLine.split(/\t|\|/).map((x) => (x ?? "").trim());
    let q = (c[0] || "").replace(/;/g, ",");
    if (/^(question|questions)$/i.test(q)) return null;
    if (!q) return null;
    const opts = c.slice(1, 5).map((x) => (x || "").trim()).filter(Boolean).map((x) => x.replace(/;/g, ","));
    const goodRaw = (c[5] || "").trim();
    const cat = (c[6] || "").trim().replace(/;/g, ",");
    const img = (c[7] || "").trim();
    const exp = (c[8] || "").trim().replace(/;/g, ",");
    const dur = parseInt(c[9] || "", 10) || 0;
    const letters = ["A", "B", "C", "D"];
    const goods = [];
    goodRaw.split(/[,\s]+/).map((g) => g.trim().toUpperCase()).filter(Boolean).forEach((g) => {
      const li = letters.indexOf(g);
      if (li >= 0 && opts[li]) goods.push(opts[li]);
      else {
        const lbl = opts.find((o) => o.toUpperCase() === g);
        if (lbl) goods.push(lbl);
      }
    });
    let kind = "poll";
    if (opts.length === 2 && opts.every((o) => /^(vrai|faux)$/i.test(o))) kind = "vf";
    else if (!opts.length) kind = "cloud";
    else if (goods.length > 1) kind = "quizm";
    else if (goods.length === 1) kind = "quiz";
    const parts = [kind, q];
    opts.forEach((o) => parts.push(goods.includes(o) ? "*" + o : o));
    if (cat) parts.push("cat=" + cat);
    if (img) parts.push("img=" + img);
    if (exp) parts.push("exp=" + exp);
    if (dur > 0) parts.push("dur=" + dur);
    return parts.join(";");
  }

  function copyTemplate() {
    const tpl = "Question\tA\tB\tC\tD\tBonne(s) reponse(s)\tCategorie\tImage (URL)\tExplication\tDuree (s)\n";
    const ok = () => setMsg("Gabarit copie : ouvrez Numbers/Excel, touchez une cellule et collez.");
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(tpl).then(ok).catch(() => { setImportTxt(tpl); setMsg("Copie automatique refusee : gabarit place dans la zone, copiez-le a la main."); });
    } else { setImportTxt(tpl); setMsg("Gabarit place dans la zone : copiez-le, puis collez-le dans Numbers/Excel."); }
  }

  function biblioCSV() {
    if (!biblio?.length) { setMsg("Bibliotheque vide : rien a exporter."); return; }
    const src = biblioSel?.size ? biblio.filter((f) => biblioSel.has(f.id)) : biblio;
    const part = biblioSel?.size ? " selectionnee(s)" : "";
    const esc = (v) => { const t = (v ?? "").toString(); return /[",;\n\t]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    const rows = [["Question", "A", "B", "C", "D", "Bonne(s) reponse(s)", "Categorie", "Image (URL)", "Explication", "Duree (s)"]];
    src.forEach((f) => {
      const opts = f.options ?? [];
      const letters = opts.map((o, i) => (o.correct ? "ABCDEFGH"[i] : "")).filter(Boolean).join(",");
      rows.push([f.question, opts[0]?.label ?? "", opts[1]?.label ?? "", opts[2]?.label ?? "", opts[3]?.label ?? "", letters, f.category ?? "", f.image_url ?? "", f.explanation ?? "", f.duration_sec ?? ""]);
    });
    const csv = rows.map((r) => r.map(esc).join(";")).join("\r\n") + "\r\n";
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "interacto-biblio-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setMsg(src.length + " question(s)" + part + " exportee(s) en CSV (voir telechargements).");
  }

  function scanDuplicates() {
    if (!biblio?.length) { setMsg("Ouvrez d abord la bibliotheque."); return; }
    const norm = (t) => (t ?? "").toString().toLowerCase().replace(/[^a-z0-9\u00e0-\u00ff]/gi, "");
    const map = {};
    biblio.forEach((f) => { const k = norm(f.question); if (!k) return; (map[k] = map[k] || []).push(f); });
    const groups = Object.values(map).filter((g) => g.length > 1).map((g) => ({ question: g[0].question, items: g }));
    setDups(groups);
    setDupOpen(true);
    if (!groups.length) setMsg("Aucun doublon trouve.");
  }

  async function removeDup(id) {
    const { error } = await supabase.from("biblio").delete().eq("id", id);
    if (error) { setMsg("Suppression impossible : " + error.message); return; }
    setBiblio((biblio ?? []).filter((f) => f.id !== id));
    setDups((dups ?? []).map((g) => ({ ...g, items: g.items.filter((it) => it.id !== id) })).filter((g) => g.items.length > 1));
    setMsg("Doublon supprime.");
  }

  function convertTsv() {
    const src = importTxt || "";
    if (!src.includes("\t") && !src.includes("|")) { setMsg("Rien a convertir : collez un tableau (Numbers/Excel) ou des lignes separees par des barres | ."); return; }
    const out = [];
    let conv = 0;
    let ko = 0;
    src.split(/\r?\n/).forEach((line) => {
      if (!line.trim()) return;
      if (!line.includes("\t") && !line.includes("|")) { out.push(line.trim()); return; }
      const r = tsvGuess(line);
      if (r) { out.push(r); conv++; } else { ko++; }
    });
    setImportTxt(out.join("\n"));
    setMsg(conv + " ligne(s) convertie(s)" + (ko ? ", " + ko + " ignoree(s)" : "") + ". Verifiez puis cliquez Importer ou Vers la bibliotheque.");
  }

  async function bulkToBiblio() {
    const lines = (importTxt || "").split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) { setMsg("Aucune ligne : collez un tableau ou le format interne."); return; }
    const rows = [];
    lines.forEach((line) => {
      let l = line;
      if (l.includes("\t") || l.includes("|")) { const r = tsvGuess(l); if (!r) return; l = r; }
      const f = l.split(";").map((x) => x.trim());
      let type = (f[0] || "").toLowerCase();
      const multi = type === "quizm";
      if (type === "quizm") type = "quiz";
      if (!["poll", "quiz", "vf", "cloud", "rank", "open", "rating"].includes(type)) return;
      const question = (f[1] || "").trim();
      if (!question) return;
      let cat = null;
      let img = null;
      let exp = null;
      let dur = null;
      const rest = [];
      for (const part of f.slice(2)) {
        if (/^cat=.+/i.test(part)) cat = part.slice(4);
        else if (/^dur=\d+/i.test(part)) dur = parseInt(part.slice(4), 10);
        else if (/^img=.+/i.test(part)) img = part.slice(4);
        else if (/^exp=.+/i.test(part)) exp = part.slice(4);
        else rest.push(part);
      }
      const free = ["cloud", "open", "rating"].includes(type);
      if (!free && rest.length < 2) return;
      rows.push({
        kind: type,
        question,
        category: cat,
        image_url: img || null,
        explanation: exp || null,
        keywords: null,
        multi: type === "quiz" && multi,
        duration_sec: dur || null,
        options: free ? [] : rest.map((label) => ({ label: label.replace(/^\*/, ""), correct: (type === "quiz" || type === "vf") && label.startsWith("*") })),
      });
    });
    if (!rows.length) { setMsg("Aucune question exploitable dans le collage."); return; }
    let existing = [];
    let from4 = 0;
    while (true) {
      const r = await supabase.from("biblio").select("kind, question").order("created_at").range(from4, from4 + 999);
      existing = existing.concat(r.data ?? []);
      if (!r.data || r.data.length < 1000) break;
      from4 += 1000;
    }
    const seen = new Set((existing ?? []).map((r) => r.kind + "||" + norm(r.question)));
    let added = 0;
    let skipped = 0;
    for (const r of rows) {
      const key = r.kind + "||" + norm(r.question);
      if (seen.has(key)) { skipped++; continue; }
      const { error } = await supabase.from("biblio").insert({ ...r, owner_email: meEmail });
      if (error) { skipped++; continue; }
      seen.add(key);
      added++;
    }
    setImportTxt("");
    setMsg("Vers la bibliotheque : " + added + " ajoutee(s), " + skipped + " ignoree(s) (doublons ou format).");
    await loadBiblio();
  }

    async function importBulk() {
    const lines = (importTxt || "").split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) { setMsg("Aucune ligne a importer."); return; }
    let ok = 0;
    let ko = 0;
    for (const line of lines) {
      try {
        const f = line.split(";").map((s) => s.trim());
        let type = (f[0] || "").toLowerCase();
        const multi = type === "quizm";
        if (type === "vf") type = "quiz";
        if (type === "quizm") type = "quiz";
        if (!["poll", "quiz", "cloud", "rank", "open", "rating"].includes(type)) { ko++; continue; }
        const question = (f[1] || "").trim();
        if (!question) { ko++; continue; }
        let img = null;
        let exp = null;
        let cat = null;
        let dur = null;
        const rest = [];
        for (const part of f.slice(2)) {
          if (/^img=.+/i.test(part)) img = part.slice(4);
          else if (/^exp=.+/i.test(part)) exp = part.slice(4);
          else if (/^cat=.+/i.test(part)) cat = part.slice(4);
          else if (/^dur=\d+/i.test(part)) dur = parseInt(part.slice(4), 10);
          else rest.push(part);
        }
        const isCloud = type === "cloud";
        const isFree = type === "open" || type === "rating";
        if (!isCloud && !isFree && rest.length < 2) { ko++; continue; }
        const { data: act, error: errB } = await supabase.from("activities").insert({
          presentation_id: presId,
          kind: type,
          question,
          category: cat,
          multi: type === "quiz" && multi,
          duration_sec: dur ?? (type === "quiz" || type === "rating" ? (Number(localStorage.getItem("interacto_durn")) || 30) : null),
          position: acts.length + ok,
          status: "closed",
          image_url: img,
          explanation: exp || null,
          keywords: type === "open" ? rest.join(",") : null,
        }).select().single();
        if (!act) { ko++; continue; }
        if (!isCloud && !isFree) {
          const { data: opts } = await supabase.from("options").insert(
            rest.map((label, i) => ({ activity_id: act.id, label: label.replace(/^\*/, ""), position: i, is_correct: type === "quiz" && label.startsWith("*") }))
          ).select();
          if (type === "quiz" && !multi) {
            const ci = rest.findIndex((l) => l.startsWith("*"));
            if (ci >= 0 && opts && opts[ci]) {
              await supabase.from("activities").update({ correct_id: opts[ci].id }).eq("id", act.id);
            }
          }
        }
        ok++;
      } catch (e) { ko++; }
    }
    setImportTxt("");
    await loadSession();
    setMsg(ok + " question(s) importee(s)" + (ko ? ", " + ko + " ignoree(s) (format)." : "."));
  }

  async function editActivity(a) {
    const { data: opts } = await supabase.from("options").select("*").eq("activity_id", a.id).order("position");
    const os = opts ?? [];
    setForm({
      kind: a.kind,
      question: a.question ?? "",
      category: a.category ?? "",
      image_url: a.image_url ?? null,
      explanation: a.explanation ?? "",
      keywords: a.keywords ?? "",
      multi: !!a.multi,
      correct: Math.max(0, os.findIndex((o) => o.id === a.correct_id)),
      corrects: os.map((o, i) => (o.is_correct ? i : -1)).filter((i) => i >= 0),
      options: ["cloud", "open", "rating"].includes(a.kind) ? ["", ""] : (os.length ? os.map((o) => o.label) : ["", ""]),
      duration: a.duration_sec ?? (Number(localStorage.getItem("interacto_durn")) || 30),
    });
    setEditId(a.id);
    setMsg("Modification de la question : corrigez puis cliquez Enregistrer les modifications.");
  }

  async function createActivity(project) {
    const labels = form.options.map((o) => o.trim()).filter(Boolean);
    if (!form.question.trim()) return setMsg("Question vide.");
    if (!["cloud", "open", "rating"].includes(form.kind) && labels.length < 2) return setMsg("Au moins 2 options.");
    if (form.kind === "quiz" && form.multi && !form.corrects.length) {
      return setMsg("Cochez au moins une bonne réponse (boutons OK).");
    }
    setMsg("");
    const isMulti = form.kind === "quiz" && form.multi;
    if (editId) {
      const { error: errU } = await supabase
        .from("activities")
        .update({
          kind: form.kind,
          question: form.question.trim(),
          category: form.category?.trim() || null,
          image_url: form.image_url || null,
          explanation: form.explanation?.trim() || null,
          keywords: form.kind === "open" ? (form.keywords ?? "") : null,
          multi: isMulti,
          duration_sec: form.kind === "quiz" || form.kind === "rating" ? Number(form.duration) : null,
        })
        .eq("id", editId);
      if (errU) { setMsg("Erreur mise a jour : " + errU.message); return; }
      if (!["cloud", "open", "rating"].includes(form.kind)) {
        const { data: opts } = await supabase.from("options").select("*").eq("activity_id", editId).order("position");
        const os = opts ?? [];
        for (let i = 0; i < labels.length; i++) {
          if (os[i]) {
            await supabase.from("options").update({ label: labels[i], position: i, is_correct: isMulti && form.corrects.includes(i) }).eq("id", os[i].id);
          } else {
            await supabase.from("options").insert({ activity_id: editId, label: labels[i], position: i, is_correct: isMulti && form.corrects.includes(i) });
          }
        }
        if (form.kind === "quiz" && !isMulti && os[form.correct]) {
          await supabase.from("activities").update({ correct_id: os[form.correct].id }).eq("id", editId);
        }
      } else {
        await supabase.from("options").delete().eq("activity_id", editId);
      }
      setEditId(null);
      setForm({ ...form, question: "", options: ["", ""], corrects: [], vf: false, image_url: null, explanation: "", keywords: "" });
      await loadSession();
      setMsg("Question mise a jour.");
      return;
    }
    const { data: act } = await supabase
      .from("activities")
      .insert({
        presentation_id: presId,
        kind: form.kind,
        question: form.question.trim(),
        category: form.category?.trim() || null,
        image_url: form.image_url || null,
        explanation: form.explanation?.trim() || null,
        keywords: form.kind === "open" ? (form.keywords ?? "") : null,
        multi: isMulti,
        duration_sec: form.kind === "quiz" || form.kind === "rating" ? Number(form.duration) : null,
        position: acts.length,
        status: "closed",
      })
      .select()
      .single();
    if (!act) { setMsg("Erreur ajout question : " + (errA ? errA.message : "inconnue")); return; }
    if (!["cloud", "open", "rating"].includes(form.kind)) {
      const { data: opts } = await supabase
        .from("options")
        .insert(
          labels.map((label, i) => ({
            activity_id: act.id,
            label,
            position: i,
            is_correct: isMulti && form.corrects.includes(i),
          }))
        )
        .select();
      if (form.kind === "quiz" && !isMulti && opts?.[form.correct]) {
        await supabase.from("activities").update({ correct_id: opts[form.correct].id }).eq("id", act.id);
      }
    }
    setForm({ ...form, question: "", options: ["", ""], corrects: [], vf: false, image_url: null, explanation: "", keywords: "" });
    await loadSession();
    if (project) {
      await focusActivity(act);
    } else {
      setMsg("Question " + acts.length + " ajoutée à la séance.");
    }
  }

  async function loadBiblio() {
    let all = [], from = 0;
    while (true) {
      const { data, error } = await supabase.from("biblio").select("*").order("created_at", { ascending: false }).range(from, from + 999);
      if (error) { setMsg("Bibliotheque : " + error.message + " (table creee ? SQL applique ?)"); return; }
      all = all.concat(data ?? []);
      if (!data || data.length < 1000) break;
      from += 1000;
    }
    setBiblio(all);
  }

  async function saveBiblio() {
    if (!form.question.trim()) return setMsg("Question vide.");
    const labels = form.options.map((o) => o.trim()).filter(Boolean);
    if (!["cloud", "open", "rating"].includes(form.kind) && labels.length < 2) return setMsg("Au moins 2 options.");
    if (form.kind === "quiz" && form.multi && !form.corrects.length) return setMsg("Cochez au moins une bonne reponse (OK).");
    const payload = {
      kind: form.kind,
      question: form.question.trim(),
      category: form.category?.trim() || null,
      image_url: form.image_url || null,
      explanation: form.explanation?.trim() || null,
      keywords: form.kind === "open" ? (form.keywords ?? "") : null,
      multi: form.kind === "quiz" && form.multi,
      duration_sec: form.kind === "quiz" || form.kind === "rating" ? Number(form.duration) : null,
      options: ["cloud", "open", "rating"].includes(form.kind) ? [] : labels.map((label, i) => ({ label, correct: form.kind === "quiz" && (form.multi ? form.corrects.includes(i) : form.correct === i) })),
      tags: (form.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
    };
    if (editBiblioId) {
      const { error } = await supabase.from("biblio").update(payload).eq("id", editBiblioId);
      if (error) { setMsg("Mise a jour impossible : " + error.message); return; }
      setEditBiblioId(null);
      setMsg("Question mise a jour dans la bibliotheque.");
      if (biblio !== null) await loadBiblio();
      return;
    }
    const { error } = await supabase.from("biblio").insert({
      kind: form.kind,
      question: form.question.trim(),
      category: form.category?.trim() || null,
      image_url: form.image_url || null,
      explanation: form.explanation?.trim() || null,
      keywords: form.kind === "open" ? (form.keywords ?? "") : null,
      multi: form.kind === "quiz" && form.multi,
      duration_sec: form.kind === "quiz" || form.kind === "rating" ? Number(form.duration) : null,
      options: ["cloud", "open", "rating"].includes(form.kind) ? [] : labels.map((label, i) => ({ label, correct: form.kind === "quiz" && (form.multi ? form.corrects.includes(i) : form.correct === i) })),
      tags: (form.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
      owner_email: meEmail
    });
    if (error) { setMsg("Bibliotheque : " + error.message); return; }
    setMsg("Question enregistree dans la bibliotheque.");
    if (biblio !== null) await loadBiblio();
  }

  function loadBiblioInto(f) {
    setForm({
      vf: false,
      kind: f.kind,
      question: f.question,
      image_url: f.image_url ?? null,
      explanation: f.explanation ?? "",
      category: f.category ?? "",
      keywords: f.keywords ?? "",
      multi: f.multi ?? false,
      duration: f.duration_sec ?? 30,
      options: ["cloud", "open", "rating"].includes(f.kind) ? ["", ""] : (f.options?.length ? f.options.map((o) => o.label) : ["", ""]),
      correct: Math.max(0, (f.options ?? []).findIndex((o) => o.correct)),
      corrects: (f.options ?? []).map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0),
      tags: (f.tags ?? []).join(", "),
    });
    setEditBiblioId(null);
    setMsg("Question chargee depuis la bibliotheque : ajustez puis validez.");
  }

  async function insertBiblio(f) {
    const { data: act } = await supabase
      .from("activities")
      .insert({
        presentation_id: presId,
        kind: f.kind,
        question: f.question,
        category: f.category ?? null,
        image_url: f.image_url ?? null,
        explanation: f.explanation ?? null,
        keywords: f.keywords ?? null,
        multi: f.multi ?? false,
        duration_sec: f.duration_sec,
        position: acts.length,
        status: "closed",
      })
      .select()
      .single();
    if (!act) { setMsg("Erreur insertion bibliotheque."); return; }
    if (f.options?.length) {
      const { data: opts } = await supabase
        .from("options")
        .insert(f.options.map((o, i) => ({ activity_id: act.id, label: o.label, position: i, is_correct: !!o.correct })))
        .select();
      if ((f.kind === "quiz" || f.kind === "vf") && !f.multi && opts) {
        const ci = f.options.findIndex((o) => o.correct);
        if (ci >= 0 && opts[ci]) await supabase.from("activities").update({ correct_id: opts[ci].id }).eq("id", act.id);
      }
    }
    await loadSession();
    setMsg("Question inseree dans la seance depuis la bibliotheque.");
  }

  async function delBiblio(f) {
    if (!window.confirm("Retirer cette question de la bibliotheque ?")) return;
    await supabase.from("biblio").delete().eq("id", f.id);
    setBiblioSel(new Set([...biblioSel].filter((x) => x !== f.id)));
    loadBiblio();
  }

  async function insertBiblioSel() {
    const items = biblio.filter((f) =>
      (biblioScope === "all" || (f.owner_email ?? "") === (meEmail ?? "")) &&
      (!biblioSearch.trim() ||
      f.question.toLowerCase().includes(biblioSearch.toLowerCase()) ||
      (f.category ?? "").toLowerCase().includes(biblioSearch.toLowerCase())) &&
      (!biblioDif || (f.difficulty ?? 2) === biblioDif) &&
      (!biblioTag || (f.tags ?? []).includes(biblioTag)) &&
      biblioSel.has(f.id)
    );
    if (!items.length) { setMsg("Aucune question selectionnee."); return; }
    let list = [...items];
    if (biblioOrder === "aleatoire") {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    let ok = 0;
    for (let idx = 0; idx < list.length; idx++) {
      const f = list[idx];
      const { data: act } = await supabase.from("activities").insert({
        presentation_id: presId,
        kind: f.kind,
        question: f.question,
        category: f.category ?? null,
        image_url: f.image_url ?? null,
        explanation: f.explanation ?? null,
        keywords: f.keywords ?? null,
        multi: f.multi ?? false,
        duration_sec: f.duration_sec,
        position: acts.length + idx,
        status: "closed",
      }).select().single();
      if (!act) continue;
      if (f.options?.length) {
        const { data: opts } = await supabase.from("options").insert(
          f.options.map((o, i) => ({ activity_id: act.id, label: o.label, position: i, is_correct: !!o.correct }))
        ).select();
        if ((f.kind === "quiz" || f.kind === "vf") && !f.multi && opts) {
          const ci = f.options.findIndex((o) => o.correct);
          if (ci >= 0 && opts[ci]) await supabase.from("activities").update({ correct_id: opts[ci].id }).eq("id", act.id);
        }
      }
      ok++;
    }
    await loadSession();
    setBiblioSel(new Set());
    setMsg(ok + " question(s) inseree(s) depuis la bibliotheque (" + (biblioOrder === "aleatoire" ? "ordre aleatoire" : "ordre coche") + ").");
  }

  async function delBiblioSel() {
    const ids = [...biblioSel];
    if (!ids.length) return;
    if (!window.confirm("Retirer " + ids.length + " question(s) de la bibliotheque ?")) return;
    const { error } = await supabase.from("biblio").delete().in("id", ids);
    if (error) { setMsg("Suppression impossible : " + error.message); return; }
    setBiblioSel(new Set());
    setMsg(ids.length + " question(s) retiree(s) de la bibliotheque.");
    await loadBiblio();
  }

  async function exportBiblio() {
    let data = [], from2 = 0;
    while (true) {
      const r = await supabase.from("biblio").select("*").order("created_at").range(from2, from2 + 999);
      if (r.error) { setMsg("Export impossible : " + r.error.message); return; }
      data = data.concat(r.data ?? []);
      if (!r.data || r.data.length < 1000) break;
      from2 += 1000;
    }
    if (!data?.length) { setMsg("Bibliotheque vide : rien a exporter."); return; }
    const blob = new Blob([JSON.stringify({ biblio: data }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "interacto-bibliotheque.json";
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg(data.length + " question(s) exportee(s).");
  }

  async function importBiblio(e) {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    let rows;
    try {
      const data = JSON.parse(await f.text());
      rows = Array.isArray(data) ? data : data?.biblio;
      if (!Array.isArray(rows)) throw new Error("format");
    } catch {
      setMsg("Fichier illisible : attend un export JSON de bibliotheque.");
      return;
    }
    let existing = [], from3 = 0;
    while (true) {
      const r = await supabase.from("biblio").select("kind, question").order("created_at").range(from3, from3 + 999);
      existing = existing.concat(r.data ?? []);
      if (!r.data || r.data.length < 1000) break;
      from3 += 1000;
    }
    const seen = new Set((existing ?? []).map((r) => r.kind + "||" + norm(r.question)));
    let added = 0;
    let skipped = 0;
    for (const r of rows) {
      if (!r || !r.kind || !r.question) { skipped++; continue; }
      const key = r.kind + "||" + norm(r.question);
      if (seen.has(key)) { skipped++; continue; }
      const { error } = await supabase.from("biblio").insert({
        kind: r.kind,
        question: r.question,
        category: r.category ?? null,
        image_url: r.image_url ?? null,
        explanation: r.explanation ?? null,
        keywords: r.keywords ?? null,
        multi: !!r.multi,
        duration_sec: r.duration_sec ?? null,
        options: Array.isArray(r.options) ? r.options : [],
        owner_email: meEmail
      });
      if (error) { skipped++; continue; }
      seen.add(key);
      added++;
    }
    setMsg("Import bibliotheque : " + added + " ajoutee(s), " + skipped + " ignoree(s) (doublons ou format).");
    await loadBiblio();
  }

  async function upImg(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) { setMsg("Image trop lourde (max 4 Mo)."); return; }
    const name = code + "_" + Date.now() + "_" + f.name.replace(/\s+/g, "_");
    const { error } = await supabase.storage.from("images").upload(name, f, { upsert: true });
    if (error) { setMsg("Image : " + error.message); return; }
    const url = supabase.storage.from("images").getPublicUrl(name).data.publicUrl;
    setForm((prev) => ({ ...prev, image_url: url }));
    setMsg("");
  }

  async function exportCSV() {
    const ids = acts.map((a) => a.id);
    if (!ids.length) return;
    const { data: allOpts } = await supabase.from("options").select("*").in("activity_id", ids);
    const { data: resps } = await supabase.from("responses").select("*").in("activity_id", ids);
    const optById = new Map((allOpts ?? []).map((o) => [o.id, o.label]));
    const actById = new Map(acts.map((a) => [a.id, a]));
    const map = new Map();
    (resps ?? []).forEach((r) => {
      const label = r.option_ids?.length
        ? r.option_ids.map((oid) => optById.get(oid) ?? "?").join(" + ")
        : r.option_id
        ? optById.get(r.option_id) ?? "?"
        : r.word;
      const key = (actById.get(r.activity_id)?.question ?? "?") + "||" + label;
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    const rows = [["Question", "Réponse", "Occurrences"], ...[...map].map(([k, n]) => [...k.split("||"), n])];
    const csv = rows.map((r) => r.map((c) => '"' + String(c).split('"').join('""') + '"').join(";")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "interacto-" + code + ".csv";
    a.click();
  }

  async function exportPDF() {
    const esc = (x) => (x ?? "").toString().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (recapData) {
      const kindLabel2 = (k) => k === "poll" ? "Sondage" : k === "quiz" ? "Quiz" : k === "cloud" ? "Nuage de mots" : k === "rank" ? "Classement" : k === "open" ? "Texte libre" : k === "rating" ? "Jauge 1-5" : k;
      const rowBar2 = (label, n, tot, good) => {
        const pct = tot ? Math.round((n / tot) * 100) : 0;
        return "<div class='rrow'><span class='rlab'>" + (good ? "OK " : "") + label + "</span><span class='rtrack'><span class='rfill" + (good ? " good" : "") + "' style='width:" + pct + "%'></span></span><span class='rnum'>" + n + " (" + pct + "%)</span></div>";
      };
      /* RECAPPDF116 */ const K = ["quiz", "poll", "rank", "cloud", "open", "rating"];
      const items = [];
      K.forEach((k) => (recapData[k] ?? []).forEach((q) => items.push([k, q])));
      if (!items.length) return setMsg("Aucune activite a exporter.");
      const d0 = new Date();
      const qzs = items.filter(([k]) => k === "quiz");
      const head2 = qzs.length ? " - reussite quiz : " + Math.round(qzs.reduce((s2, [, q]) => s2 + (q.pct ?? 0), 0) / qzs.length) + "%" : "";
      const pr = [];
      pr.push("<h1>Rapport de session " + esc(code.slice(0, 3)) + " " + esc(code.slice(3)) + "</h1>");
      pr.push("<p class='meta'>Genere le " + d0.toLocaleDateString("fr-FR") + " a " + d0.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) + " - " + items.length + " question(s)" + head2 + "</p>");
      items.forEach(([k, q], i) => {
        let body = "";
        if (k === "cloud" || k === "open") {
          body = q.words?.length ? "<p class='words'>" + q.words.map(([w, n]) => esc(String(w)) + " <b>(" + n + ")</b>").join(" - ") + "</p>" : "<p class='none'>Aucune reponse.</p>";
        } else if (k === "rating") {
          const tot2 = (q.hist ?? []).reduce((s2, x) => s2 + x, 0);
          body = "<p>Moyenne : <b>" + (q.avg != null ? Number(q.avg).toFixed(1) : "-") + "/5</b> (" + tot2 + " vote(s))</p>" + [1, 2, 3, 4, 5].map((v) => rowBar2(String(v) + " etoile" + (v > 1 ? "s" : ""), q.hist?.[v - 1] ?? 0, tot2)).join("");
        } else if (k === "rank") {
          body = (q.items ?? []).map((it) => "<div class='rrow'><span class='rlab'>" + esc(it.label) + "</span><span class='rnum'>rang moyen " + (it.avg != null ? Number(it.avg).toFixed(2) : "-") + "</span></div>").join("");
        } else {
          const tot2 = (q.options ?? []).reduce((s2, o) => s2 + (o.n ?? 0), 0);
          body = (q.options ?? []).map((o) => rowBar2(esc(o.label), o.n ?? 0, tot2, k === "quiz" && o.correct)).join("") || "<p class='none'>Aucune option.</p>";
        }
        pr.push("<div class='q'><h2>" + (i + 1) + ". [" + kindLabel2(k) + "] " + esc(q.question) + "</h2>" + body + "</div>");
      });
      const css2 = "body{font-family:-apple-system,Arial,sans-serif;max-width:760px;margin:24px auto;padding:0 18px;color:#0f172a;background:#ffffff}h1{font-size:22px;margin-bottom:2px}.meta{color:#64748b;font-size:12px;margin:2px 0 14px}.q{page-break-inside:avoid;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;margin-bottom:14px}h2{font-size:16px;margin:0 0 6px}.rrow{display:flex;align-items:center;gap:8px;margin:4px 0}.rlab{flex:0 0 38%;text-align:right;font-size:13px}.rtrack{flex:1;height:14px;background:#eef2f7;border-radius:7px;overflow:hidden}.rfill{display:block;height:100%;background:#818cf8;border-radius:7px}.rfill.good{background:#16a34a}.rnum{flex:0 0 84px;font-size:12px;font-weight:600}.words{line-height:1.7}.none{color:#94a3b8;font-style:italic}@media print{body{margin:0;max-width:none}}";
      const html2 = "<html><head><meta charset=\"utf-8\" /><title>Rapport Interacto " + esc(code) + (presTitle ? " - " + esc(presTitle) : "") + " - " + new Date().toISOString().slice(0, 10) + "</title><!-- META122 --><style>" + css2 + "</style></head><body>" + pr.join("") + "<p class='meta'>Concu par Dr A. BELHAKEM - Interacto - version 1.1</p></body></html>";
      const blob2 = new Blob([html2], { type: "text/html;charset=utf-8" });
      const url2 = URL.createObjectURL(blob2);
      const w2 = window.open(url2, "_blank");
      if (!w2) { setMsg("Autorisez les fenetres surgissantes pour l export PDF."); return; }
      return;
    }
    const ids = acts.map((a) => a.id);
    if (!ids.length) return setMsg("Aucune activite a exporter.");
    const { data: allOpts } = await supabase.from("options").select("*").in("activity_id", ids);
    const { data: resps } = await supabase.from("responses").select("*").in("activity_id", ids);
    const optByAct = new Map();
    (allOpts ?? []).forEach((o) => { if (!optByAct.has(o.activity_id)) optByAct.set(o.activity_id, []); optByAct.get(o.activity_id).push(o); });
    const respByAct = new Map();
    (resps ?? []).forEach((r) => { if (!respByAct.has(r.activity_id)) respByAct.set(r.activity_id, []); respByAct.get(r.activity_id).push(r); });
    const kindLabel = (k) => k === "poll" ? "Sondage" : k === "quiz" ? "Quiz" : k === "cloud" ? "Nuage de mots" : k === "rank" ? "Classement" : k === "open" ? "Texte libre" : k === "rating" ? "Jauge 1-5" : k;
    const rowBar = (label, n, tot, good) => {
      const pct = tot ? Math.round((n / tot) * 100) : 0;
      return "<div class='rrow'><span class='rlab'>" + (good ? "OK " : "") + label + "</span><span class='rtrack'><span class='rfill" + (good ? " good" : "") + "' style='width:" + pct + "%'></span></span><span class='rnum'>" + n + " (" + pct + "%)</span></div>";
    };
    let qTot = 0;
    let qOk = 0;
    acts.filter((a) => a.kind === "quiz" || a.kind === "vf").forEach((a) => {
      const os = (optByAct.get(a.id) ?? []).sort((x, y) => x.position - y.position);
      (respByAct.get(a.id) ?? []).forEach((r) => {
        qTot++;
        if (a.multi) {
          const cs = new Set(os.filter((o) => o.is_correct).map((o) => o.id));
          if (r.option_ids?.length === cs.size && r.option_ids.every((x) => cs.has(x))) qOk++;
        } else if (r.option_id === (a.correct_id || os.find((o) => o.is_correct)?.id)) qOk++;
      });
    });
    const participants = new Set((resps ?? []).map((r) => r.nickname || "Anonyme")).size;
    const d = new Date();
    const parts = [];
    parts.push("<h1>Rapport de session " + esc(code.slice(0, 3)) + " " + esc(code.slice(3)) + "</h1>");
    parts.push("<p class='meta'>Genere le " + d.toLocaleDateString("fr-FR") + " a " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) + " - " + acts.length + " question(s) - " + participants + " participant(s)" + (qTot ? " - reussite quiz : " + Math.round((100 * qOk) / Math.max(1, qTot)) + "% (" + qOk + "/" + qTot + ")" : "") + "</p>");
    acts.forEach((a, i) => {
      const os = (optByAct.get(a.id) ?? []).sort((x, y) => x.position - y.position);
      const rs = respByAct.get(a.id) ?? [];
      let body = "";
      if (a.kind === "cloud" || a.kind === "open") {
        const c = {};
        rs.forEach((r) => { const k = norm(r.word); c[k] = (c[k] ?? 0) + 1; });
        const items = Object.entries(c).sort((x, y) => y[1] - x[1]);
        body = items.length ? "<p class='words'>" + items.map(([w, n]) => esc(w) + " <b>(" + n + ")</b>").join(" - ") + "</p>" : "<p class='none'>Aucune reponse.</p>";
      } else if (a.kind === "rating") {
        const vals = rs.map((r) => r.rating).filter((v) => v != null);
        const avg = vals.length ? (vals.reduce((s2, v) => s2 + v, 0) / vals.length).toFixed(1) : null;
        const c = [0, 0, 0, 0, 0, 0];
        vals.forEach((v) => { if (v >= 1 && v <= 5) c[v]++; });
        body = "<p>Moyenne : <b>" + (avg ?? "-") + "/5</b> (" + rs.length + " vote(s))</p>" + [1, 2, 3, 4, 5].map((v) => rowBar(esc(String(v)) + " etoile" + (v > 1 ? "s" : ""), c[v], rs.length)).join("");
      } else {
        const c = {};
        rs.forEach((r) => {
          if (r.option_ids?.length) r.option_ids.forEach((oid) => { c[oid] = (c[oid] ?? 0) + 1; });
          else if (r.option_id) c[r.option_id] = (c[r.option_id] ?? 0) + 1;
        });
        body = os.map((o) => {
          const good = a.kind === "quiz" && (a.multi ? o.is_correct : o.id === a.correct_id);
          return rowBar(esc(o.label), c[o.id] ?? 0, rs.length, good);
        }).join("") + (os.length ? "" : "<p class='none'>Aucune option.</p>");
      }
      parts.push("<div class='q'><h2>" + (i + 1) + ". [" + kindLabel(a.kind) + "] " + esc(a.question) + "</h2>" + (a.category ? "<p class='meta'>Categorie : " + esc(a.category) + "</p>" : "") + body + (a.explanation ? "<p class='expl'><b>Explication :</b> " + esc(a.explanation) + "</p>" : "") + "</div>");
    });
    const cssR = "body{font-family:-apple-system,Arial,sans-serif;max-width:760px;margin:24px auto;padding:0 18px;color:#0f172a;background:#ffffff}h1{font-size:22px;margin-bottom:2px}.meta{color:#64748b;font-size:12px;margin:2px 0 14px}.q{page-break-inside:avoid;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;margin-bottom:14px}h2{font-size:16px;margin:0 0 6px}.rrow{display:flex;align-items:center;gap:8px;margin:4px 0}.rlab{flex:0 0 38%;text-align:right;font-size:13px;overflow:hidden;text-overflow:ellipsis}.rtrack{flex:1;height:14px;background:#eef2f7;border-radius:7px;overflow:hidden}.rfill{display:block;height:100%;background:#818cf8;border-radius:7px}.rfill.good{background:#16a34a}.rnum{flex:0 0 84px;font-size:12px;font-weight:600}.words{line-height:1.7}.none{color:#94a3b8;font-style:italic}.expl{margin-top:8px;background:#eef2ff;border-left:3px solid #6366f1;padding:6px 10px;border-radius:6px;font-size:13px}@media print{body{margin:0;max-width:none}}";
    const htmlR = "<html><head><meta charset=\"utf-8\" /><title>Rapport Interacto " + esc(code) + (presTitle ? " - " + esc(presTitle) : "") + " - " + new Date().toISOString().slice(0, 10) + "</title><!-- META122 --><style>" + cssR + "</style></head><body>" + parts.join("") + "<p class='meta'>Concu par Dr A. BELHAKEM - Interacto - version 1.1</p></body></html>";
    const blobR = new Blob([htmlR], { type: "text/html;charset=utf-8" });
    const urlR = URL.createObjectURL(blobR);
    const w = window.open(urlR, "_blank");
    if (!w) { setMsg("Autorisez les fenetres surgissantes pour l export PDF."); return; }
  }

  const mergeKey = (r) => {
    let t = norm(r.nickname || "");
    while (t.length > 1 && t.charCodeAt(t.length - 1) >= 48 && t.charCodeAt(t.length - 1) <= 57) t = t.slice(0, -1).trim();
    return t || r.participant_key || String(r.id);
  };
  const pcol = (nm) => WCOL[(nm || "").split("").reduce((s2, ch) => s2 + ch.charCodeAt(0), 0) % WCOL.length];

  async function createRevision() {
    if (!acts.length) { setMsg("Aucune question dans cette seance."); return; }
    const quizzes = acts.filter((a) => a.kind === "quiz" || a.kind === "vf");
    if (!quizzes.length) { setMsg("Aucun quiz dans cette seance, pas de revision possible."); return; }
    const quizIds = quizzes.map((a) => a.id);
    const { data: allOpts } = await supabase.from("options").select("*").in("activity_id", quizIds);
    const { data: resps } = await supabase.from("responses").select("activity_id, option_id, option_ids").in("activity_id", quizIds);
    const failed = [];
    quizzes.forEach((a) => {
      const goods = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && (o.is_correct || o.id === a.correct_id)).map((o) => o.id));
      const rs = (resps ?? []).filter((r) => r.activity_id === a.id);
      if (!rs.length) return;
      const ok = rs.filter((r) => a.multi ? ((r.option_ids ?? []).length === goods.size && (r.option_ids ?? []).every((x) => goods.has(x))) : goods.has(r.option_id)).length;
      if (Math.round((ok / rs.length) * 100) < 50) failed.push(a);
    });
    if (!failed.length) { setMsg("Bravo : aucune question sous 50 % de reussite, pas besoin de revision !"); return; }
    let ncode = "";
    for (let t = 0; t < 20; t++) {
      const c = String(Math.floor(100000 + Math.random() * 900000));
      const { data: ex } = await supabase.from("presentations").select("id").eq("code", c).limit(1);
      if (!ex || !ex.length) { ncode = c; break; }
    }
    if (!ncode) { setMsg("Impossible de generer un code, reessayez."); return; }
    const { data: np, error: perr } = await supabase.from("presentations").insert({ code: ncode, title: "Revision - " + (presTitle || code), ended: false, defile: false, cold_mode: false }).select();
    if (perr || !np || !np.length) { setMsg("Creation impossible : " + (perr?.message ?? "?")); return; }
    let made = 0;
    for (let i = 0; i < failed.length; i++) {
      const a = failed[i];
      const { data: na } = await supabase.from("activities").insert({ presentation_id: np[0].id, kind: a.kind, question: a.question, multi: a.multi ?? false, correct_id: a.correct_id ?? null, status: "closed", position: i + 1 }).select();
      if (!na || !na.length) continue;
      const oos = (allOpts ?? []).filter((o) => o.activity_id === a.id).map((o) => ({ activity_id: na[0].id, label: o.label, position: o.position ?? 0, is_correct: o.is_correct ?? false }));
      if (oos.length) await supabase.from("options").insert(oos);
      made++;
    }
    setMsg("Seance de revision creee : code " + ncode + " (" + made + " question(s) sous 50 %). Ouvrez-la depuis l accueil.");
  }
  async function showStats() {
    if (!acts.length) { setMsg("Aucune question dans la seance."); return; }
    setEndRecap(true);
    const ids = acts.map((a) => a.id);
    const quizzes = acts.filter((a) => a.kind === "quiz" || a.kind === "vf");
    const quizIds = quizzes.map((a) => a.id);
    const { data: allOpts } = await supabase.from("options").select("*").in("activity_id", ids);
    const { data: resps } = await supabase.from("responses").select("*").in("activity_id", ids);
    const actById = new Map(acts.map((a) => [a.id, a]));
    const map = new Map();
    const seen = new Set();
    (resps ?? []).forEach((r) => {
      const a = actById.get(r.activity_id);
      if (!a) return;
      const key = mergeKey(r);
      const dedup = key + "|" + r.activity_id;
      if (seen.has(dedup)) return;
      seen.add(dedup);
      const name = r.nickname || "Anonyme";
      const p = map.get(key) || { name, answered: 0, correct: 0 };
      p.answered++;
      if (a.kind === "quiz" || a.kind === "vf") {
        let ok = false;
        if (a.multi) {
          const correctSet = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
          ok = r.option_ids?.length === correctSet.size && r.option_ids.every((x) => correctSet.has(x));
        } else {
          ok = r.option_id === (a.correct_id || (allOpts ?? []).find((o) => o.activity_id === a.id && o.is_correct)?.id);
        }
        if (ok) p.correct++;
      }
      map.set(key, p);
    });
    const tot = quizzes.length;
    setStats(
      [...map.values()]
        .sort((x, y) => y.correct - x.correct || y.answered - x.answered)
        .slice(0, 20)
        .map((p) => [p.name, p.answered, p.correct, tot])
    );
    const tm = new Map();
    (resps ?? []).forEach((r) => {
      const a = actById.get(r.activity_id);
      if (!a || !r.team || (a.kind !== "quiz" && a.kind !== "vf")) return;
      const tk = String(r.team);
      const dedup = tk + "|" + r.activity_id;
      if (seen.has(dedup)) return;
      seen.add(dedup);
      const p = tm.get(tk) || { correct: 0, nb: 0 };
      let ok = false;
      if (a.multi) {
        const correctSet = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
        ok = r.option_ids?.length === correctSet.size && r.option_ids.every((x) => correctSet.has(x));
      } else {
        ok = r.option_id === (a.correct_id || (allOpts ?? []).find((o) => o.activity_id === a.id && o.is_correct)?.id);
      }
      if (ok) p.correct++;
      p.nb++;
      tm.set(tk, p);
    });
    setTstats(
      [...tm.entries()]
        .sort((x, y) => y[1].correct - x[1].correct)
        .map(([k, p]) => [parseInt(k, 10), p.nb, p.correct, tot])
    );
    const respByAct = new Map();
    (resps ?? []).forEach((r) => {
      if (!respByAct.has(r.activity_id)) respByAct.set(r.activity_id, []);
      respByAct.get(r.activity_id).push(r);
    });
    const pp = acts.map((a) => {
      const rs = respByAct.get(a.id) ?? [];
      const n = new Set(rs.map((r) => mergeKey(r))).size;
      let extra = "";
      if (a.kind === "quiz" || a.kind === "vf") {
        let ok = 0;
        rs.forEach((r) => {
          let good = false;
          if (a.multi) {
            const cs = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
            good = r.option_ids?.length === cs.size && r.option_ids.every((x) => cs.has(x));
          } else {
            good = r.option_id === (a.correct_id || (allOpts ?? []).find((o) => o.activity_id === a.id && o.is_correct)?.id);
          }
          if (good) ok++;
        });
        extra = rs.length ? Math.round((ok / rs.length) * 100) + "% de reussite" : "";
      } else if (a.kind === "poll") {
        const c = {};
        rs.forEach((r) => { if (r.option_id) c[r.option_id] = (c[r.option_id] ?? 0) + 1; });
        let bestL = null; let bestN = 0;
        (allOpts ?? []).filter((o) => o.activity_id === a.id).forEach((o) => { if ((c[o.id] ?? 0) > bestN) { bestN = c[o.id]; bestL = o.label; } });
        extra = bestN ? "Top : " + bestL : "";
      } else if (a.kind === "rank") {
        const c = {};
        rs.forEach((r) => { const f = r.option_ids?.[0]; if (f) c[f] = (c[f] ?? 0) + 1; });
        let bestL = null; let bestN = 0;
        (allOpts ?? []).filter((o) => o.activity_id === a.id).forEach((o) => { if ((c[o.id] ?? 0) > bestN) { bestN = c[o.id]; bestL = o.label; } });
        extra = bestN ? "Le plus place 1er : " + bestL : "";
      } else if (a.kind === "rating") {
        const vals = rs.map((r) => r.rating).filter((v) => v != null);
        extra = vals.length ? "Moyenne : " + (vals.reduce((s2, v) => s2 + v, 0) / vals.length).toFixed(1) + "/5" : "";
      } else {
        const c = {};
        rs.forEach((r) => { const w = norm(r.word || ""); if (w) c[w] = (c[w] ?? 0) + 1; });
        const top = Object.entries(c).sort((x, y) => y[1] - x[1])[0];
        extra = top ? "Dominant : " + top[0] : "";
      }
      return { kind: a.kind, question: a.question, n, extra };
    });
    const maxp = Math.max(1, ...(pp.map((x) => x.n)));
    setPstats([pp, maxp]);
    const rq = (kind) => acts.filter((a) => a.kind === kind).map((a) => {
      const rs = respByAct.get(a.id) ?? [];
      const base = { question: a.question };
      if (kind === "rating") {
        const vals = rs.map((r) => r.rating).filter((v) => v != null);
        const hist = [1, 2, 3, 4, 5].map((v) => vals.filter((x) => x === v).length);
        return { ...base, avg: vals.length ? vals.reduce((s2, v) => s2 + v, 0) / vals.length : null, hist };
      }
      if (kind === "cloud" || kind === "open") {
        const c = {};
        rs.forEach((r) => { const w = norm(r.word || ""); if (w) c[w] = (c[w] ?? 0) + 1; });
        return { ...base, words: Object.entries(c).sort((x, y) => y[1] - x[1]).slice(0, 25) };
      }
      if (kind === "rank") {
        const sums = {}; const nums = {};
        rs.forEach((r) => { (r.option_ids ?? []).forEach((oid, i) => { sums[oid] = (sums[oid] ?? 0) + i + 1; nums[oid] = (nums[oid] ?? 0) + 1; }); });
        return { ...base, items: (allOpts ?? []).filter((o) => o.activity_id === a.id).sort((x, y) => x.position - y.position).map((o) => ({ label: o.label, avg: nums[o.id] ? sums[o.id] / nums[o.id] : null })) };
      }
      const c = {};
      rs.forEach((r) => { if (r.option_id) c[r.option_id] = (c[r.option_id] ?? 0) + 1; (r.option_ids ?? []).forEach((oid) => { c[oid] = (c[oid] ?? 0) + 1; }); });
      let ok = 0;
      rs.forEach((r) => {
        let good = false;
        if (a.multi) {
          const cs = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
          good = r.option_ids?.length === cs.size && r.option_ids.every((x) => cs.has(x));
        } else {
          good = r.option_id === (a.correct_id || (allOpts ?? []).find((o) => o.activity_id === a.id && o.is_correct)?.id);
        }
        if (good) ok++;
      });
      const options = (allOpts ?? []).filter((o) => o.activity_id === a.id).sort((x, y) => x.position - y.position).map((o) => ({ label: o.label, n: c[o.id] ?? 0, correct: (kind === "quiz" || kind === "vf") && (a.multi ? o.is_correct : o.id === (a.correct_id || (allOpts ?? []).find((x) => x.activity_id === a.id && x.is_correct)?.id)) }));
      return { ...base, options, pct: rs.length ? Math.round((ok / rs.length) * 100) : null };
    });
    setRecapData({ quiz: rq("quiz"), poll: rq("poll"), rank: rq("rank"), cloud: rq("cloud"), open: rq("open"), rating: rq("rating") });
    setRecapView("general");
    setRecapFocus(null);
  }
  const demoRecap = async () => {
    if (!acts.length) { setMsg("Aucune question dans la seance."); return; }
    const ids = acts.map((a) => a.id);
    const { data: allOpts } = await supabase.from("options").select("*").in("activity_id", ids);
    const rnd = (n) => Math.floor(Math.random() * n);
    const NICKS = ["Alice", "Bilal", "Chloe", "David", "Emma", "Farid", "Gaby", "Hugo", "Ines", "Jules", "Karim", "Lea"];
    const quizzes = acts.filter((a) => a.kind === "quiz" || a.kind === "vf");
    const tot = quizzes.length;
    const pp = [];
    const rdata = { quiz: [], poll: [], rank: [], cloud: [], open: [], rating: [] };
    const tmS = new Map();
    let maxp = 1;
    for (const a of acts) {
      const opts = (allOpts ?? []).filter((o) => o.activity_id === a.id).sort((x, y) => (x.position ?? 0) - (y.position ?? 0));
      const nRep = 8 + rnd(5);
      maxp = Math.max(maxp, nRep);
      let extra = "";
      if (a.kind === "quiz" || a.kind === "vf") {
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
            const pick = good ? (opts.find((o) => o.id === a.correct_id) ?? opts.find((o) => o.is_correct) ?? opts[0]) : opts[rnd(Math.max(1, opts.length))];
            cnt[pick.id] = (cnt[pick.id] ?? 0) + 1;
            if (good) ok++;
          }
        }
        extra = Math.round((ok / nRep) * 100) + "% de reussite";
        rdata.quiz.push({ question: a.question, pct: Math.round((ok / nRep) * 100), options: opts.map((o) => ({ label: o.label, n: cnt[o.id] ?? 0, correct: a.multi ? o.is_correct : o.id === (a.correct_id || opts.find((x) => x.is_correct)?.id) })) });
      } else if (a.kind === "poll") {
        const cnt = {};
        for (let i = 0; i < nRep; i++) { const o = opts[rnd(Math.max(1, opts.length))]; cnt[o.id] = (cnt[o.id] ?? 0) + 1; }
        let bl = null; let bn = 0;
        opts.forEach((o) => { if ((cnt[o.id] ?? 0) > bn) { bn = cnt[o.id]; bl = o.label; } });
        extra = bl ? "Top : " + bl : "";
        rdata.poll.push({ question: a.question, options: opts.map((o) => ({ label: o.label, n: cnt[o.id] ?? 0, correct: false })) });
      } else if (a.kind === "rank") {
        const sums = {}; const nums = {};
        for (let i = 0; i < nRep; i++) {
          const order = [...opts].sort(() => Math.random() - 0.5);
          order.forEach((o, idx) => { sums[o.id] = (sums[o.id] ?? 0) + idx + 1; nums[o.id] = (nums[o.id] ?? 0) + 1; });
        }
        extra = nRep + " classements";
        rdata.rank.push({ question: a.question, items: opts.map((o) => ({ label: o.label, avg: (sums[o.id] ?? 0) / Math.max(1, nums[o.id] ?? 1) })) });
      } else if (a.kind === "rating") {
        const hist = [0, 0, 0, 0, 0];
        for (let i = 0; i < nRep; i++) { hist[rnd(5)]++; }
        const avg = hist.reduce((s2, n, i) => s2 + n * (i + 1), 0) / nRep;
        extra = "Moyenne : " + avg.toFixed(1) + "/5";
        rdata.rating.push({ question: a.question, avg, hist });
      } else {
        const POOL = ["liberte", "art", "science", "reforme", "humanisme", "peinture", "florence", "genie", "decouverte", "imprimerie", "europe", "lumieres"];
        const cnt = {};
        const nb = 6 + rnd(6);
        for (let i = 0; i < nb; i++) { const w = POOL[rnd(POOL.length)]; cnt[w] = (cnt[w] ?? 0) + 1; }
        const words = Object.entries(cnt).sort((x, y) => y[1] - x[1]);
        extra = words.length ? "Dominant : " + words[0][0] : "";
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
    setRecapView("general");
    setRecapFocus(null);
    setEndRecap(true);
    setMsg("Apercu demo genere : reponses simulees, aucune donnee reelle modifiee.");
  };

  async function showBoard() {
    const quizzes = acts.filter((a) => a.kind === "quiz" || a.kind === "vf");
    if (!quizzes.length) return setMsg("Aucun quiz dans la séance.");
    const ids = quizzes.map((a) => a.id);
    const { data: allOpts } = await supabase.from("options").select("*").in("activity_id", ids);
    const { data: resps } = await supabase.from("responses").select("*").in("activity_id", ids);
    const actById = new Map(quizzes.map((a) => [a.id, a]));
    const scores = new Map();
    const bdisp = new Map();
    (resps ?? []).forEach((r) => {
      const a = actById.get(r.activity_id);
      if (!a) return;
      let ok = false;
      if (a.multi) {
        const correctSet = new Set(
          (allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id)
        );
        ok = r.option_ids?.length === correctSet.size && r.option_ids.every((x) => correctSet.has(x));
      } else {
        ok = r.option_id === (a.correct_id || (allOpts ?? []).find((o) => o.activity_id === a.id && o.is_correct)?.id);
      }
      if (!ok) return;
      const k = mergeKey(r);
      const name = (r.nickname || r.participant_key).slice(0, 20);
      if (!bdisp.has(k)) bdisp.set(k, name);
      scores.set(k, (scores.get(k) ?? 0) + 1);
    });
    setBoard([...scores.entries()].sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, n]) => [bdisp.get(k) || k, n]));
  }

  const remaining =
    current?.opened_at && current?.status === "open" && current.duration_sec !== 0
      ? Math.max(0, Math.round((new Date(current.opened_at).getTime() + (current.duration_sec || 30) * 1000 - now) / 1000))
      : null;

  const totalVotes =
    current?.kind === "cloud" || current?.kind === "open"
      ? Object.values(counts).reduce((s, n) => s + n, 0)
      : current?.kind === "rating"
      ? ratings.length
      : current?.kind === "rank"
      ? counts[current.options?.[0]?.id] ?? 0
      : current
      ? current.options.reduce((s, o) => s + (counts[o.id] ?? 0), 0)
      : 0;

  const beepRef = useRef(0);
  useEffect(() => {
    if (!playing || !current || current.status !== "open" || !online || online < 1) return;
    if (totalVotes >= online && beepRef.current !== current.id) {
      beepRef.current = current.id;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.15, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        o.start();
        o.stop(ctx.currentTime + 0.4);
      } catch (e) {}
    }
  }, [playing, totalVotes, online, current?.id, current?.status]);
    const dingRef = useRef(null);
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
  const J_REPONSE = [880, 1108.73, 1318.51, 1318.51, 1760, 0, 1318.51];
const [music, setMusic] = useState(false);
  useEffect(() => {
    const onKey = (e) => {
      const tg = e.target;
      if (tg && (tg.tagName === "INPUT" || tg.tagName === "TEXTAREA" || tg.isContentEditable)) return;
      if (tg && tg.closest && tg.closest("button")) return;
      if (!current) return;
      if (e.code === "Space") {
        e.preventDefault();
        const v = !revealed;
        setRevealed(v);
        supabase.from("activities").update({ revealed: v }).eq("id", current.id).select().then(({ data: upd, error: rerr }) => setMsg(rerr ? "Erreur Afficher : " + rerr.message : upd && upd.length ? "Revele OK" : "Aucune ligne mise a jour"));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (playing) { navRun(-1); }
        else if (acts.length) {
          const i = acts.findIndex((a) => a.id === current.id);
          const tgt = acts[i - 1];
          if (tgt) focusActivity(tgt); else setMsg("Premiere question.");
        }
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (playing) { navRun(1); }
        else if (acts.length) {
          const i = acts.findIndex((a) => a.id === current.id);
          const tgt = acts[i + 1];
          if (tgt) focusActivity(tgt); else setMsg("Derniere question.");
        }
      } else if (playing && (e.key === "p" || e.key === "P")) {
        togglePause();
      } else if (e.key === "m" || e.key === "M") {
        toggleMusic();
      } else if (e.key === "v" || e.key === "V") {
        toggleOpen(current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, playing, revealed, paused, music, acts]);
  const musicRef = useRef(null);
  const MUSIC_NOTES = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23, 440.0, 587.33, 440.0, 349.23, 261.63, 329.63, 392.0, 523.25, 659.25, 523.25, 392.0, 329.63];
  const toggleMusic = () => {
    if (musicRef.current) {
      clearInterval(musicRef.current.t);
      try { musicRef.current.c.close(); } catch (e) {}
      musicRef.current = null;
      setMusic(false);
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const c = new AC();
      let i = 0;
      const playNote = () => {
        const f = MUSIC_NOTES[i % MUSIC_NOTES.length];
        i++;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = "triangle";
        o.connect(g); g.connect(c.destination);
        o.frequency.value = f;
        g.gain.setValueAtTime(0.07, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.22);
        o.start(); o.stop(c.currentTime + 0.22);
      };
      playNote();
      const t = setInterval(playNote, 240);
      musicRef.current = { c, t };
      setMusic(true);
    } catch (e) { setMsg("Audio indisponible"); }
  };
  useEffect(() => {
    return () => {
      if (musicRef.current) { clearInterval(musicRef.current.t); try { musicRef.current.c.close(); } catch (e) {} }
    };
  }, []);


  useEffect(() => {
    if (!current || current.status !== "open" || paused || cold || advBusy.current) return;
    const opT = current.opened_at ? new Date(current.opened_at).getTime() : 0;
    const el = Date.now() - opT;
    if ((online <= 0 || totalVotes < online || el < 10000) && !(playing && remaining === 0)) return;
    advBusy.current = true;
    if (current && current.kind && String(current.kind).indexOf("quiz") === 0 && dingRef.current !== current.id) {
      dingRef.current = current.id;
      playOnce(J_REPONSE, "triangle", 0.1);
    }
    if (playing) {
      (async () => { const idx = acts.findIndex((a) => a.id === current.id); const nxt = acts[idx + 1]; await supabase.from("activities").update({ status: "closed", revealed: true }).eq("id", current.id); if (nxt) { await supabase.from("activities").update({ status: "open", opened_at: new Date().toISOString(), revealed: false }).eq("id", nxt.id); await supabase.from("presentations").update({ current_activity_id: nxt.id }).eq("id", presId); await showActivity(nxt.id); setMsg("Defile : question suivante."); } else { await supabase.from("presentations").update({ ended: true, defile: false }).eq("id", presId); setPlaying(false); setEndRecap(true); try { await showBoard(); await showStats(); } catch (e) {} setMsg("Defile termine : classement et stats affiches ci-dessous."); } })();
    } else {
      setRevealed(true);
      supabase.from("activities").update({ status: "closed", revealed: true }).eq("id", current.id);
      setCurrent((c) => (c ? { ...c, status: "closed", revealed: true } : c));
      setMsg("Tous les connectes ont repondu : question verrouillee.");
    }
    setTimeout(() => { advBusy.current = false; }, 2500);
  }, [playing, current?.id, current?.status, totalVotes, online, remaining]);

  useEffect(() => {
    if (!playing || !presId) return;
    let alive = true;
    const poll = async () => {
      const { data: pres } = await supabase.from("presentations").select("current_activity_id, defile, paused, ended, cold_mode").eq("id", presId).single();
      if (!alive || !pres) return;
      if (pres.paused !== undefined) setPaused((pv) => (pv === !!pres.paused ? pv : !!pres.paused));
      if (pres.cold_mode !== undefined) setCold((cv) => (cv === !!pres.cold_mode ? cv : !!pres.cold_mode));
      if (!pres.defile) {
        if (pres.ended && acts.length && !endRecap) {
          const last = acts[acts.length - 1];
          if (!current || current.id !== last.id) {
            await showActivity(last.id);
            supabase.from("activities").update({ revealed: true }).eq("id", last.id);
            setRevealed(true);
          }
          await showBoard();
          await showStats();
          setEndRecap(true);
          setMsg("Defile termine : classement et stats affiches ci-dessous.");
          setPlaying(false);
          return;
        }
        if (current && current.status === "closed" && acts.length && acts[acts.length - 1].id === current.id) {
          await supabase.from("presentations").update({ ended: true }).eq("id", presId);
          await showBoard();
          await showStats();
          setEndRecap(true);
          setMsg("Defile termine : classement et stats affiches ci-dessous.");
          setPlaying(false);
          return;
        }
        setPlaying(false);
        return;
      }
      if (pres.current_activity_id && current?.id !== pres.current_activity_id) {
        await showActivity(pres.current_activity_id);
        return;
      }
      if (!current || current.id !== pres.current_activity_id) return;
      const { data: act } = await supabase.from("activities").select("status, revealed, opened_at, duration_sec").eq("id", current.id).single();
      if (!alive || !act) return;
      setCurrent((c) => (c && c.duration_sec !== act.duration_sec ? { ...c, duration_sec: act.duration_sec } : c));
      if (String(current.kind).indexOf("quiz") === 0 || current.kind === "poll") { const { data: rs2 } = await supabase.from("responses").select("option_id, option_ids").eq("activity_id", current.id); const c2 = {}; (rs2 ?? []).forEach((r) => { if (r.option_ids?.length) r.option_ids.forEach((oid) => { c2[oid] = (c2[oid] ?? 0) + 1; }); else if (r.option_id) c2[r.option_id] = (c2[r.option_id] ?? 0) + 1; }); setCounts((c0) => { let diff = false; const nc = { ...c0 }; (current.options ?? []).forEach((o) => { const db = c2[o.id] ?? 0; if ((c0[o.id] ?? 0) !== db) { nc[o.id] = db; diff = true; } }); return diff ? nc : c0; }); }
      if (act.status === "closed" && current.status === "open") {
        setRevealed(true);
        setCurrent((c) => (c ? { ...c, status: "closed", revealed: true, opened_at: act.opened_at } : c));
      }
      if (act.status === "open" && current.status === "closed") {
        setCurrent((c) => (c ? { ...c, status: "open", opened_at: act.opened_at } : c));
      }
      if (act.status === "closed" && acts.length && acts[acts.length - 1].id === current.id) {
        await supabase.from("presentations").update({ ended: true, defile: false }).eq("id", presId);
        setPlaying(false);
        await showBoard();
        await showStats();
        setEndRecap(true);
        setMsg("Defile termine : classement et stats affiches ci-dessous.");
      }
    };
    poll();
    const t = setInterval(poll, 2500);
    return () => { alive = false; clearInterval(t); };
  }, [playing, presId, current?.id, current?.status, acts.length]);

  useEffect(() => {
    if (!presId || playing) return;
    let alive = true;
    const beat = async () => {
      const { data: pres } = await supabase.from("presentations").select("current_activity_id, defile, paused, ended, cold_mode").eq("id", presId).single();
      if (!alive || !pres) return;
      if (pres.paused !== undefined) setPaused((pv) => (pv === !!pres.paused ? pv : !!pres.paused));
      if (pres.cold_mode !== undefined) setCold((cv) => (cv === !!pres.cold_mode ? cv : !!pres.cold_mode));
      if (pres.current_activity_id && current?.id !== pres.current_activity_id) {
        setEndRecap(false);
        await showActivity(pres.current_activity_id);
        return;
      }
      if (pres.defile && !pres.ended) { setPlaying(true); playStart.current = Date.now(); return; }
      if (current) {
        const { data: act } = await supabase.from("activities").select("status, revealed, duration_sec, opened_at").eq("id", current.id).single();
        if (!alive || !act) return;
        setCurrent((c) => (c && (c.status !== act.status || c.revealed !== act.revealed || c.duration_sec !== act.duration_sec) ? { ...c, status: act.status, revealed: act.revealed, duration_sec: act.duration_sec, opened_at: act.opened_at } : c));
        setRevealed((rv) => (rv === !!act.revealed ? rv : !!act.revealed));
      }
    };
    beat();
    const t = setInterval(beat, 5000);
    return () => { alive = false; clearInterval(t); };
  }, [presId, playing, current?.id]);

  return (
    <div className={"wrap hostwrap theme-" + (theme || "classique")}>
      {offline && <div className="offbanner">Connexion perdue - tentative de reconnexion en cours...</div>}
      <div className="card">
        <div className="row spread wrap">
          <div>
            <p className="muted small">Rejoignez sur votre téléphone :</p>
            <p className="code">{code.slice(0, 3)} {code.slice(3)} {presTitle ? <span className="hosttitle">{presTitle}</span> : null}</p>
            <p className="muted small">{joinUrl}</p>
            <button className="btn slim" style={{ marginTop: "6px" }} onClick={() => setShowLobby(true)}>Ecran accueil</button>
            <Qr url={joinUrl} />
          </div>
          <div className="right">
                        <div className="row gap">
              <button className="btn" onClick={() => navigator.clipboard?.writeText(joinUrl)}>
                Copier le lien
              </button>
              <button className="btn" onClick={() => { const v = !light; setLight(v); localStorage.setItem("interacto_theme", v ? "light" : "dark"); }}>
                {light ? "Mode sombre" : "Mode clair"}
              </button>
              <button className="btn" onClick={() => { window.location.hash = "#/"; }}>
                Terminer la séance
              </button>
            </div>
              
            
            <p className="muted small mt">Votes : {totalVotes}</p>
            <p className="muted small">En ligne : {online}</p>
            <div className="row gap wrap" style={{ marginTop: 8 }}>
              {Object.entries(reactions).length === 0 ? (
                <span className="muted small">Pas encore de reaction</span>
              ) : Object.entries(reactions).map(([e, n]) => (
                <span key={e} style={{ fontSize: "26px", background: "rgba(128,128,128,0.18)", borderRadius: 10, padding: "4px 10px", lineHeight: 1.4 }}>{e} <b style={{ fontSize: "16px" }}>{n}</b></span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {msg && <p className="error">{msg}</p>}

          {barHelp && (
            <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setBarHelp(false)}>
              <div className="card" style={{ maxWidth: 640, width: "100%", maxHeight: "86vh", overflowY: "auto", margin: 16 }} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <h3 style={{ margin: 0 }}>Guide de la barre</h3>
                  <button className="btn slim" onClick={() => setBarHelp(false)}>Fermer</button>
                </div>
                <p className="muted small" style={{ marginTop: 4 }}>Touchez l ecran hors de ce cadre pour fermer.</p>
                <p style={{ margin: "12px 0 4px", fontWeight: "bold", color: "#3b82f6", fontSize: "1.05rem" }}>Question</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Ouvrir</b> : lance la question, les etudiants repondent.</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Verrouiller</b> : clot la question et fige les votes.</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Chrono</b> : duree de la question, reglable avant ouverture. <b>Pause</b> : arrete le decompte.</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Afficher / Masquer</b> : montre ou cache les resultats aux etudiants. La bonne reponse reste marquee OK vert sur votre graphique.</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Mode froid</b> : les etudiants voient les reponses des autres en direct.</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Defilement</b> : enchainement automatique des questions.</p>
                <p style={{ margin: "12px 0 4px", fontWeight: "bold", color: "#8b5cf6", fontSize: "1.05rem" }}>Ambiance</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Musique</b> : fond sonore. <b>Debut / Reflexion / Reponse</b> : jingles selon le moment de la question.</p>
                <p style={{ margin: "12px 0 4px", fontWeight: "bold", color: "#22c55e", fontSize: "1.05rem" }}>Bilan</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Classement participants</b> : scores individuels de la seance.</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Classement / Concours equipes</b> : scores par equipes, en temps reel pour le concours.</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Stats etudiants</b> : participation. <b>Demo</b> : demonstration simulee.</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Export CSV / Rapport PDF</b> : bilans telechargeables de la seance.</p>
                <p className="small" style={{ margin: "3px 0" }}><b>Reviser cette question</b> : propose de relancer une question ratee (moins de 50 % de reussite).</p>
                <p style={{ margin: "12px 0 4px", fontWeight: "bold", color: "#f59e0b", fontSize: "1.05rem" }}>Clavier</p>
                <p className="small" style={{ margin: "3px 0" }}>Espace = Afficher/Masquer · V = Verrouiller/Ouvrir · M = Musique · P = Pause · fleches = navigation.</p>
              </div>
            </div>
          )}
          {dupOpen && (
            <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setDupOpen(false)}>
              <div className="card" style={{ maxWidth: 560, width: "100%", maxHeight: "86vh", overflowY: "auto", margin: 16 }} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <h3 style={{ margin: 0 }}>Doublons</h3>
                  <button className="btn slim" onClick={() => setDupOpen(false)}>Fermer</button>
                </div>
                <p className="muted small" style={{ marginTop: 4 }}>Questions dont l intitule (hors majuscules, accents et ponctuation) apparait plusieurs fois.</p>
                {dups.length === 0 ? (
                  <p className="muted small" style={{ marginTop: 8 }}>Aucun doublon.</p>
                ) : dups.map((g, gi) => (
                  <div key={gi} style={{ marginTop: 10, borderTop: "1px solid rgba(128,128,128,0.3)", paddingTop: 8 }}>
                    <p className="small" style={{ margin: "0 0 4px", fontWeight: "bold" }}>{g.question}</p>
                    {g.items.map((it) => (
                      <div key={it.id} className="row gap" style={{ marginTop: 4, alignItems: "center" }}>
                        <span className="muted small" style={{ flex: 1 }}>{(it.category || "sans categorie") + " · " + (it.kind || "quiz")}</span>
                        <button className="btn slim" onClick={() => removeDup(it.id)}>Supprimer</button>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

      <div className={"card screen" + (screenLight ? " screenlight" : "") + (fsOn ? " fs" : "")} onDoubleClick={() => setFsOn((v) => !v)}>
        {reactPulse > 0 && reactTick - reactPulse < 10000 && Object.keys(reactions).length > 0 && (
          <div style={{ position: fsOn ? "fixed" : "absolute", bottom: fsOn ? 90 : 14, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, pointerEvents: "none", zIndex: 30 }}>
            {Object.entries(reactions).map(([e, n]) => (
              <span key={e} style={{ fontSize: "46px", textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>{e} <b style={{ fontSize: "24px", color: "#ffffff", textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>{n}</b></span>
            ))}
          </div>
        )}
          <button className="btn slim" style={{ position: "absolute", top: "8px", left: "14px", zIndex: 5 }} onClick={() => { const v = !screenLight; setScreenLight(v); localStorage.setItem("interacto_screenlight", v ? "light" : "dark"); }}>{screenLight ? "Fond sombre" : "Fond clair"}</button>
          <div className="credit">Conçu par Dr A. BELHAKEM · <span className="muted small">ver {APP_VERSION}</span></div>
        {soloRank !== null && (<div className="podwrap"><p className="podtitle">Classement participants</p>{soloRank.length > 0 ? (<div className="podstage">{/* PODSOLO */}<PodConfetti id="podconf2" /><div className="podcol">{soloRank[1] && (<div className="podhead pods2"><span className="podmedal">&#129354;</span><p className="podteam">{soloRank[1].name}</p><p className="podpts2">{soloRank[1].correct} pts</p></div>)}{soloRank[1] && <div className="podblock b2">2</div>}</div><div className="podcol"><div className="podhead pods1"><span className="podmedal">&#129351;</span><p className="podteam">{soloRank[0].name}</p><p className="podpts2">{soloRank[0].correct} pts</p></div><div className="podblock b1">1</div></div><div className="podcol">{soloRank[2] && (<div className="podhead pods3"><span className="podmedal">&#129353;</span><p className="podteam">{soloRank[2].name}</p><p className="podpts2">{soloRank[2].correct} pts</p></div>)}{soloRank[2] && <div className="podblock b3">3</div>}</div></div>) : null}{soloRank.length > 0 ? soloRank.map((p, i) => (<div key={i} className="podrow"><span className="podrank">{i === 0 ? "1er" : i + 1}</span><span className="podname">{p.name}</span><div className="bar-track podtrack"><div className="bar-fill" style={{ width: Math.round((p.correct / Math.max(1, soloRank[0].correct)) * 100) + "%", background: TCOL[i % TCOL.length] }}></div></div><b className="podpts">{p.correct} pts</b></div>)) : <p className="muted">En attente : verrouillez un quiz pour voir les scores.</p>}</div>)}
        {liveTeams !== null && (
          <div className="podium">
            <p className="podtitle">Concours par equipes</p>
            {liveTeams.length > 0 && (
              <div className="podstage">{/* PODIUM126 */}
                <PodConfetti />
                <div className="podcol">
                  {liveTeams[1] && (
                    <div className="podhead pods2"><span className="podmedal">&#129354;</span><p className="podteam">Equipe {liveTeams[1].team}</p><p className="podpts2">{liveTeams[1].correct} pts</p></div>
                  )}
                  {liveTeams[1] && <div className="podblock b2">2</div>}
                </div>
                <div className="podcol">
                  <div className="podhead pods1"><span className="podmedal">&#129351;</span><p className="podteam">Equipe {liveTeams[0].team}</p><p className="podpts2">{liveTeams[0].correct} pts</p></div>
                  <div className="podblock b1">1</div>
                </div>
                <div className="podcol">
                  {liveTeams[2] && (
                    <div className="podhead pods3"><span className="podmedal">&#129353;</span><p className="podteam">Equipe {liveTeams[2].team}</p><p className="podpts2">{liveTeams[2].correct} pts</p></div>
                  )}
                  {liveTeams[2] && <div className="podblock b3">3</div>}
                </div>
              </div>
            )}
            {liveTeams.length === 0 && <p className="muted">En attente : verrouillez un quiz pour voir les scores.</p>}
            {liveTeams.map((t, i) => (
              <div key={t.team} className="podrow">
                <span className="podrank">{i === 0 ? "1er" : i + 1}</span>
                <span className="podname">Equipe {t.team}</span>
                <div className="bar-track podtrack">
                  <div className="bar-fill" style={{ width: Math.round((t.correct / Math.max(1, liveTeams[0].correct)) * 100) + "%", background: TCOL[(t.team - 1 + TCOL.length) % TCOL.length] }}></div>
                </div>
                <b className="podpts">{t.correct} pts</b>
              </div>
            ))}
          </div>
        )}
        {endRecap ? null : current ? (
          <>
            <div className="row spread wrap">
              <h2>{current.question}{current.multi ? " (plusieurs réponses)" : ""}</h2>
              <span className={"badge" + (current.status === "open" ? " ok" : "")}>
                {current.status === "open" ? "Ouvert" : "Verrouillé"}
              </span>
            </div>
            {revealed && current.explanation && (
              <p className="expl">{current.explanation}</p>
            )}
            {current.image_url && (
              <img src={current.image_url} className="qimg" alt="" />
            )}
            {online > 0 && (
              <div>
                <p className="muted small">Réponses : {totalVotes} / {online} connecté(s)</p>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: Math.min(100, Math.round((totalVotes / online) * 100)) + "%" }}
                  ></div>
                </div>
              </div>
            )}

            {current && acts.length > 1 && (<div style={{ width: "60%", margin: "0 auto 8px" }}><p className="muted small">Question {acts.findIndex((a) => a.id === current.id) + 1} / {acts.length}</p><div className="bar-track"><div className="bar-fill" style={{ width: Math.round(((acts.findIndex((a) => a.id === current.id) + 1) / acts.length) * 100) + "%" }}></div></div></div>)}
            {playing && paused && <p className="pauseribbon">Pause</p>}
            {playing && (<button className="btn slim" style={{ margin: "6px auto" }} onClick={togglePause}>{paused ? "Reprendre le defile" : "Pause generale"}</button>)}
            {current.status === "open" && (<p className="muted small">{totalVotes} reponse(s) recue(s) - {online} en ligne</p>)}
            {remaining !== null && current.status === "open" && !paused && (
              <p className={"bigtimer" + (remaining <= 5 ? " hot" : "")}>{remaining}s</p>
            )}

            {revealed ? (
              current.kind === "cloud" ? (
                <div className="cloud">
                  {Object.entries(counts).map(([w, n]) => (
                    <span key={w} className="cloudword" style={{ fontSize: (0.9 + n * 0.35) + "rem", color: (parseInt(tcol[w], 10) || 0) >= 1 ? TCOL[(parseInt(tcol[w], 10) || 0) - 1] : WCOL[w.split("").reduce((s2, ch) => s2 + ch.charCodeAt(0), 0) % WCOL.length] }}>{forms[w] || w} </span>
                  ))}
                  {totalVotes === 0 && <p className="muted">En attente des réponses...</p>}
                </div>
              ) : current.kind === "open" ? (
                <div>
                  {Object.entries(counts).map(([w, n]) => {
                    const kws = (current.keywords || "").split(",").map((x) => x.trim()).filter(Boolean);
                    const hit = kws.some((kw) => norm(forms[w] || w).includes(norm(kw)));
                    return (
                      <p key={w} className={hit ? "ok-msg" : "muted"} style={{ marginBottom: "6px", textAlign: "left", color: hit ? undefined : WCOL[w.split("").reduce((s2, ch) => s2 + ch.charCodeAt(0), 0) % WCOL.length] }}>
                        {hit ? "OK - " : ""}{forms[w] || w} ({n})
                      </p>
                    );
                  })}
                  {totalVotes === 0 && <p className="muted">En attente des réponses...</p>}
                </div>
              ) : current.kind === "rating" ? (
                <div className="bars">
                  <p style={{ fontSize: "5vw", fontWeight: 900, margin: "10px 0", color: "#fbbf24" }}>
                    {ratings.length ? (ratings.reduce((s2, x) => s2 + x, 0) / ratings.length).toFixed(1) : "-"} / 5
                  </p>
                  {[5, 4, 3, 2, 1].map((v) => {
                    const n = ratings.filter((x) => x === v).length;
                    const pct = ratings.length ? Math.round((n / ratings.length) * 100) : 0;
                    return (
                      <div key={v} className="bar-row">
                        <span className="bar-label">{v} etoile{v > 1 ? "s" : ""}</span>
                        <div className="bar-track"><div className="bar-fill" style={{ width: pct + "%", background: ["#ef4444", "#f97316", "#fbbf24", "#84cc16", "#22c55e"][5 - v] }}></div></div>
                        <span className="bar-n">{n} ({pct}%)</span>
                      </div>
                    );
                  })}
                  {ratings.length === 0 && <p className="muted">En attente des réponses...</p>}
                </div>
              ) : current.kind === "rank" ? (
                <div className="bars">
                  {(rankData ?? []).map((r, i) => (
                    <div key={i} className="bar-row">
                      <span className="bar-label">{i + 1}. {r.label}{r.avg ? " (moy. " + r.avg.toFixed(1) + ")" : ""}{i === r.ideal ? " [ordre correct]" : ""}</span>
                    </div>
                  ))}
                  {!rankData?.length && <p className="muted">En attente des réponses...</p>}
                </div>
              ) : (
                <div className="bars">
                  {current.options.map((o) => {
                    const n = counts[o.id] ?? 0;
                    const pct = totalVotes ? Math.round((n / totalVotes) * 100) : 0;
                    const good =
                      (current.kind === "quiz" || current.kind === "vf") &&
                      (current.multi ? o.is_correct : (current.correct_id || current.options.find((x) => x.is_correct)?.id) === o.id);
                    return (
                      <div key={o.id} className="bar-row">
                        <span className="bar-label" style={good ? { color: "#22c55e", fontWeight: "bold" } : undefined}>{good ? "OK " : ""}{o.label}</span>
                        <div className="bar-track">
                          <div className={"bar-fill" + (good ? " good" : (current.kind === "quiz" || current.kind === "vf") ? " bad" : "")} style={{ width: pct + "%" }} />
                        </div>
                        <span className="bar-n">{n} ({pct}%)</span>
                      </div>
                    );
                  })}
                  {totalVotes === 0 && <p className="muted">En attente des réponses...</p>}
                </div>
              )
            ) : (
              current.kind === "cloud" ? (
                <div className="cloud">
                  {/* LIVECLOUD135 */}
                  {Object.entries(counts).map(([w, n2]) => (
                    <span key={w} className="cloudword" style={{ fontSize: (0.9 + n2 * 0.35) + "rem", color: WCOL[w.split("").reduce((s2, ch) => s2 + ch.charCodeAt(0), 0) % WCOL.length] }}>{forms[w] || w} </span>
                  ))}
                  {totalVotes === 0 && <p className="muted">En attente des réponses...</p>}
                </div>
              ) : (
                <p className="muted big">Résultats masqués</p>
              )
            )}
          </>
        ) : (
          <p className="muted big">Créez ou sélectionnez une activité ci-dessous.</p>
        )}
        {endRecap && (
          <div className="recap">
            <div className="row gap" style={{ marginBottom: "10px" }}><button className="btn bilan" onClick={() => createRevision()}>Seance de revision</button>{soloRank !== null ? (<button className="btn bilan" onClick={() => setPodFinal(true)}>Podium final plein ecran</button>) : null}{soloRank !== null ? (<button className="btn slim" onClick={() => { const lines = ["Pseudo;Score;Rang"]; soloRank.forEach((p, i) => lines.push(p.name + ";" + p.correct + ";" + (i + 1))); const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "notes-" + code + ".csv"; a.click(); URL.revokeObjectURL(a.href); }}>Export CSV</button>) : null}</div>
            {recapView === "general" && (
            <>
            <h3>Scores finaux par participant (quiz)</h3>
            {tstats && tstats.length > 0 && (
              <div>
                <h3 style={{ marginTop: "8px" }}>Scores par equipe</h3>
                {tstats.map(([t, nb, correct, tot], i) => (
                  <div key={i} className="row spread" style={{ alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                    <span style={{ minWidth: "140px", color: TCOL[t - 1], fontWeight: 700 }}>Equipe {t} ({nb} rep.)</span>
                    <div className="bar-track" style={{ flex: 1 }}>
                      <div className="bar-fill" style={{ width: Math.round((correct / Math.max(1, tot)) * 100) + "%", background: TCOL[t - 1] }}></div>
                    </div>
                    <b>{correct}/{tot}</b>
                  </div>
                ))}
              </div>
            )}
            {pstats && pstats[0] && pstats[0].length > 0 && (
              <div>
                <h3 style={{ marginTop: "8px" }}>Resultats par type de question</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: "10px", marginTop: "10px" }}>
                  {["quiz", "poll", "rank", "cloud", "open", "rating"].map((k) => {
                    const qs = recapData?.[k] ?? [];
                    if (!qs.length) return null;
                    const cols = { quiz: "#f59e0b", poll: "#22c55e", rank: "#a855f7", cloud: "#0ea5e9", rating: "#ef4444", open: "#6366f1" };
                    const labs = { quiz: "Quiz", poll: "Sondages", rank: "Classements", cloud: "Nuages de mots", rating: "Jauges 1-5", open: "Textes libres" };
                    let stat = qs.length + " question" + (qs.length > 1 ? "s" : "");
                    if (k === "quiz") {
                      const wa = qs.filter((q) => q.pct != null);
                      if (wa.length) stat += " - " + Math.round(wa.reduce((s2, q) => s2 + q.pct, 0) / wa.length) + "% de reussite moyenne";
                    } else if (k === "rating") {
                      const av = qs.filter((q) => q.avg != null);
                      if (av.length) stat += " - moyenne " + (av.reduce((s2, q) => s2 + q.avg, 0) / av.length).toFixed(1) + "/5";
                    } else if (k === "cloud" || k === "open") {
                      const nw = qs.reduce((s2, q) => s2 + ((q.words ?? []).reduce((s3, w) => s3 + w[1], 0)), 0);
                      stat += " - " + nw + " mot" + (nw > 1 ? "s" : "");
                    } else {
                      const nr = qs.reduce((s2, q) => s2 + (q.options ?? []).reduce((s3, o) => s3 + o.n, 0), 0);
                      stat += " - " + nr + " reponse" + (nr > 1 ? "s" : "");
                    }
                    return (
                      <div key={k} className="card" style={{ padding: "14px", cursor: "pointer", borderColor: cols[k], gap: "6px" }} onClick={() => { setRecapView(k); setRecapFocus(null); }}>
                        <p className="grp-t" style={{ color: cols[k], margin: 0 }}>{labs[k]}</p>
                        <b style={{ display: "block" }}>{stat}</b>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            {stats && stats.length === 0 && <p className="muted">Aucune reponse.</p>}
            {stats && stats.length > 0 && stats.map(([name, answered, correct, tot], i) => (
              <div key={i} className="row spread" style={{ alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                <span style={{ minWidth: "140px", color: pcol(name), fontWeight: 700 }}>{i + 1}. {name}</span>
                <div className="bar-track" style={{ flex: 1 }}>
                  <div className="bar-fill" style={{ width: Math.round((correct / Math.max(1, tot)) * 100) + "%", background: pcol(name) }}></div>
                </div>
                <b>{correct}/{tot}</b>
              </div>
            ))}
            </>
            )}
            <div className="row gap" style={{ marginTop: "14px", flexWrap: "wrap" }}>
              {["general", "quiz", "poll", "rank", "cloud", "rating", "open"].map((k) => (
                <button key={k} className={"btn slim" + (recapView === k ? " primary" : "")} onClick={() => { setRecapView(k); setRecapFocus(null); }}>
                  {k === "general" ? "Vue generale" : k === "quiz" ? "Quiz" : k === "poll" ? "Sondages" : k === "rank" ? "Classements" : k === "cloud" ? "Nuages" : k === "rating" ? "Jauges" : "Textes"}
                </button>
              ))}
            </div>
            {recapData && recapView !== "general" && (
              <div>
                {(recapData[recapView] ?? []).length === 0 && <p className="muted">Aucune question de ce type dans la seance.</p>}
                {recapFocus != null && (
                  <div className="row gap" style={{ marginTop: "8px" }}>
                    <button className="btn slim" onClick={() => { setRecapView("general"); setRecapFocus(null); }}>Retour au sommaire</button>
                  </div>
                )}
                {(recapFocus != null ? [(recapData[recapView] ?? [])[recapFocus]] : (recapData[recapView] ?? [])).filter(Boolean).map((q, qi) => (
                  <div key={qi} className="card" style={{ marginTop: "10px" }}>
                    <b>{qi + 1}. {q.question}</b>
                    {recapView === "quiz" && (
                      <div>
                        <p className="grp-t">{q.pct != null ? q.pct + "% de reussite" : "Aucune reponse"}</p>
                        {(q.options ?? []).map((o, oi) => (
                          <div key={oi} className="row gap" style={{ alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                            <span style={{ minWidth: "160px", color: o.correct ? "#22c55e" : "#f1f5f9", fontWeight: o.correct ? 800 : 400 }}>{o.correct ? "V " : ""}{o.label}</span>
                            <div className="bar-track" style={{ flex: 1 }}>
                              <div className="bar-fill" style={{ width: (o.n / Math.max(1, ...((q.options ?? []).map((x) => x.n)))) * 100 + "%", background: o.correct ? "#22c55e" : "#6366f1" }}></div>
                            </div>
                            <b>{o.n}</b>
                          </div>
                        ))}
                      </div>
                    )}
                    {recapView === "poll" && (
                      <div style={{ textAlign: "center" }}>
                        <svg width="540" height="540" viewBox="0 0 84 84" style={{ maxWidth: "100%", display: "inline-block" }}>
                          {(() => {
                            const tot2 = (q.options ?? []).reduce((s2, o) => s2 + o.n, 0);
                            const cols = ["#6366f1", "#f59e0b", "#22c55e", "#ef4444", "#a855f7", "#0ea5e9"];
                            let acc = 0;
                            return (q.options ?? []).map((o, oi) => {
                              if (!tot2) return null;
                              const dash = (o.n / tot2) * 100;
                              const el = <circle key={oi} r="15.9155" cx="42" cy="42" fill="none" stroke={cols[oi % cols.length]} strokeWidth="8" strokeDasharray={dash + " " + (100 - dash)} strokeDashoffset={25 - acc} />;
                              acc += dash;
                              return el;
                            });
                          })()}
                        {(q.options ?? []).map((o, oi) => {
                          const tot2 = (q.options ?? []).reduce((s2, x2) => s2 + x2.n, 0);
                          if (!tot2) return null;
                          const cols2 = ["#6366f1", "#f59e0b", "#22c55e", "#ef4444", "#a855f7", "#0ea5e9"];
                          const parts = (q.options ?? []).map((x2) => (x2.n / tot2) * 100);
                          let acc2 = 0;
                          for (let j2 = 0; j2 < oi; j2++) acc2 += parts[j2];
                          const mid = (acc2 + parts[oi] / 2) * 3.6 * (Math.PI / 180);
                          const big = parts[oi] >= 12;
                          const nx = 42 + (big ? 17 : 27) * Math.sin(mid);
                          const ny = 42 - (big ? 17 : 27) * Math.cos(mid);
                          return (
                            <g key={oi}>
                              <text x={42 + 27 * Math.sin(mid)} y={42 - 27 * Math.cos(mid)} fill={cols2[oi % cols2.length]} fontSize="3.3" fontWeight="700" textAnchor="middle" dominantBaseline="middle">{(o.label || "").slice(0, 14)}{big ? "" : " " + o.n}</text>
                              {big ? (
                                <text x={nx} y={ny} fill="#ffffff" fontSize="3.6" fontWeight="800" textAnchor="middle" dominantBaseline="middle">{o.n}</text>
                              ) : null}
                            </g>
                          );
                        })}
                        </svg>
                      </div>
                    )}
                    {recapView === "rank" && (
                      <svg width="720" height="720" viewBox="0 0 460 460" style={{ maxWidth: "100%", display: "block", margin: "0 auto" }}>
                        {(() => {
                          const items = q.items ?? [];
                          const sortedItems = items.filter((x2) => x2.avg != null).sort((a, b) => a.avg - b.avg);
                          const rankOf = new Map(sortedItems.map((x2, si) => [x2.label, si]));
                          const MEDC = ["#f59e0b", "#94a3b8", "#b45309", "#6366f1"];
                          const colOf = (lb) => MEDC[Math.min(rankOf.get(lb) ?? 3, 3)];
                          const nb = items.length || 1;
                          const cx = 230, cy = 230, R = 130;
                          const ang = (i) => (2 * Math.PI * i) / nb - Math.PI / 2;
                          const val = (it) => (it.avg == null ? 0 : Math.max(0, Math.min(1, 1 - (it.avg - 1) / Math.max(1, nb - 1))));
                          const grid = [0.25, 0.5, 0.75, 1].map((g, gi) => (
                            <polygon key={gi} points={items.map((_, i) => { const r = R * g; return (cx + r * Math.cos(ang(i))) + "," + (cy + r * Math.sin(ang(i))); }).join(" ")} fill="none" stroke="#334155" strokeWidth="1" />
                          ));
                          const axes = items.map((_, i) => (
                            <line key={i} x1={cx} y1={cy} x2={cx + R * Math.cos(ang(i))} y2={cy + R * Math.sin(ang(i))} stroke="#334155" strokeWidth="1" />
                          ));
                          const poly = items.length ? (
                            <polygon points={items.map((it, i) => { const r = R * (0.15 + 0.85 * val(it)); return (cx + r * Math.cos(ang(i))) + "," + (cy + r * Math.sin(ang(i))); }).join(" ")} fill="rgba(99, 102, 241, 0.35)" stroke="#6366f1" strokeWidth="2" />
                          ) : null;
                          const dots = items.map((it, i) => { const r = R * (0.15 + 0.85 * val(it)); return <circle key={i} cx={cx + r * Math.cos(ang(i))} cy={cy + r * Math.sin(ang(i))} r="4" fill={colOf(it.label)} />; });
                          const labels = items.map((it, i) => (
                            <text key={i} x={cx + (R + 28) * Math.cos(ang(i))} y={cy + (R + 28) * Math.sin(ang(i))} fill={colOf(it.label)} fontSize="12" fontWeight="700" textAnchor="middle">{it.label.slice(0, 16)}{(it.avg != null ? " (" + it.avg.toFixed(1) + ")" : "")}</text>
                          ));
                          return [grid, axes, poly, dots, labels];
                        })()}
                      </svg>
                    )}
                    {recapView === "rank" && (
                      <div style={{ marginTop: "10px", maxWidth: "760px", margin: "0 auto", fontSize: "17px" }}>
                        <p className="grp-t">Podium (position moyenne)</p>
                        {[...(q.items ?? [])].filter((it) => it.avg != null).sort((a, b) => a.avg - b.avg).map((it, i) => (
                          <div key={i} className="row gap" style={{ alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                            <span style={{ minWidth: "220px", fontWeight: i < 3 ? 800 : 400, color: ["#f59e0b", "#94a3b8", "#b45309", "#6366f1"][Math.min(i, 3)] }}>{i === 0 ? "1er " : i === 1 ? "2e " : i === 2 ? "3e " : ""}{it.label}</span>
                            <div className="bar-track" style={{ flex: 1, height: "18px" }}>
                              <div className="bar-fill" style={{ width: Math.max(4, ((q.items.length - it.avg) / Math.max(1, q.items.length - 1)) * 100) + "%", background: ["#f59e0b", "#94a3b8", "#b45309", "#6366f1"][Math.min(i, 3)] }}></div>
                            </div>
                            <b style={{ color: ["#f59e0b", "#94a3b8", "#b45309", "#6366f1"][Math.min(i, 3)] }}>{it.avg.toFixed(1)}</b>
                          </div>
                        ))}
                      </div>
                    )}
                    {recapView === "cloud" && (
                      <div className="row gap" style={{ flexWrap: "wrap", alignItems: "center", justifyContent: "center" }}>
                        {(q.words ?? []).map(([w, n], wi) => (
                          <span key={wi} style={{ fontSize: (0.9 + n * 0.35) + "rem", fontWeight: 800, color: ["#6366f1", "#f59e0b", "#22c55e", "#ef4444", "#a855f7", "#0ea5e9"][wi % 6] }}>{w}</span>
                        ))}
                      </div>
                    )}
                    {recapView === "open" && (
                      <div className="row gap" style={{ flexWrap: "wrap", alignItems: "center" }}>
                        {(q.words ?? []).map(([w, n], wi) => (
                          <span key={wi} className="grp grp-a" style={{ fontSize: (0.9 + n * 0.12) + "rem", color: ["#6366f1", "#f59e0b", "#22c55e", "#ef4444", "#a855f7", "#0ea5e9"][wi % 6], background: ["rgba(99,102,241,0.15)", "rgba(245,158,11,0.15)", "rgba(34,197,94,0.15)", "rgba(239,68,68,0.15)", "rgba(168,85,247,0.15)", "rgba(14,165,233,0.15)"][wi % 6], border: "1px solid " + ["rgba(99,102,241,0.5)", "rgba(245,158,11,0.5)", "rgba(34,197,94,0.5)", "rgba(239,68,68,0.5)", "rgba(168,85,247,0.5)", "rgba(14,165,233,0.5)"][wi % 6] }}>{w} <b>{n}</b></span>
                        ))}
                      </div>
                    )}
                    {recapView === "rating" && (
                      <div>
                        <p className="grp-t">{q.avg != null ? "Moyenne : " + q.avg.toFixed(1) + "/5" : "Aucune reponse"}</p>
                        <div className="row gap" style={{ alignItems: "flex-end", gap: "10px" }}>
                          {(q.hist ?? []).map((n, i) => (
                            <div key={i} style={{ textAlign: "center" }}>
                              <div style={{ width: "34px", background: ["#ef4444", "#f97316", "#fbbf24", "#84cc16", "#22c55e"][i % 5], height: Math.max(2, (n / Math.max(1, ...((q.hist ?? [1])))) * 70) + "px", borderRadius: "6px" }}></div>
                              <b className="small">{i + 1}</b>
                              <span className="muted small" style={{ display: "block" }}>{n}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="row gap wrap">
        {acts.map((a, i) => (
          <span key={a.id} className="row gap">
            <button
              className={"btn" + (current?.id === a.id ? " primary" : "")}
              onClick={() => focusActivity(a)}
            >
              {i + 1}. {a.kind === "poll" ? "Sondage" : a.kind === "quiz" ? "Quiz" : a.kind === "cloud" ? "Nuage" : a.kind === "open" ? "Texte libre" : a.kind === "rating" ? "Jauge" : "Classement"} - {a.question.slice(0, 25)}
            </button>
            <button className="btn slim" onClick={() => reuse(a)}>
              Réutiliser
            </button>
            <button className="btn slim" onClick={() => reprogram(a)}>
              Dupliquer
            </button>
            <button className="btn slim" onClick={() => editActivity(a)}>
              Modifier
            </button>
          </span>
        ))}
      </div>

      <div className="row gap wrap" style={{ marginBottom: 8 }}>
        <button className="btn slim" onClick={() => setFlash(!flash)}>{flash ? "Fermer la question flash" : "Question flash"}</button>
      </div>
      {flash && (
        <div className="row gap wrap" style={{ marginBottom: 8 }}>
          <span className="grp"><span className="grp-t">Type</span>
            <button className={"btn slim" + (flashKind === "quiz" ? " primary" : "")} onClick={() => setFlashKind("quiz")}>Quiz</button>
            <button className={"btn slim" + (flashKind === "poll" ? " primary" : "")} onClick={() => setFlashKind("poll")}>Sondage</button>
            <button className={"btn slim" + (flashKind === "open" ? " primary" : "")} onClick={() => setFlashKind("open")}>Texte libre</button>
            <button className={"btn slim" + (flashKind === "cloud" ? " primary" : "")} onClick={() => setFlashKind("cloud")}>Nuage</button>
          </span>
          <span className="grp"><span className="grp-t">Question</span>
            <input style={{ width: 260 }} value={flashQ} onChange={(e) => setFlashQ(e.target.value)} placeholder="Tapez la question" />
          </span>
          {(flashKind === "quiz" || flashKind === "poll") && (
            <span className="grp"><span className="grp-t">Reponses</span>
              <input style={{ width: 150 }} value={flashA} onChange={(e) => setFlashA(e.target.value)} placeholder="Reponse 1" />
              <input style={{ width: 150 }} value={flashB} onChange={(e) => setFlashB(e.target.value)} placeholder="Reponse 2" />
              {flashKind === "quiz" && (
                <>
                  <input style={{ width: 150 }} value={flashC} onChange={(e) => setFlashC(e.target.value)} placeholder="Reponse 3 (facultatif)" />
                  <input style={{ width: 150 }} value={flashD} onChange={(e) => setFlashD(e.target.value)} placeholder="Reponse 4 (facultatif)" />
                  <button className={"btn slim" + (flashOK === 1 ? " primary" : "")} onClick={() => setFlashOK(1)}>OK = 1</button>
                  <button className={"btn slim" + (flashOK === 2 ? " primary" : "")} onClick={() => setFlashOK(2)}>OK = 2</button>
                  <button className={"btn slim" + (flashOK === 3 ? " primary" : "")} onClick={() => setFlashOK(3)}>OK = 3</button>
                  <button className={"btn slim" + (flashOK === 4 ? " primary" : "")} onClick={() => setFlashOK(4)}>OK = 4</button>
                </>
              )}
            </span>
          )}
          <button className="btn warm" onClick={() => poserFlash()}>Poser</button>
        </div>
      )}

      {current && (
        <div className="row gap wrap ctrlbar">
          {acts.length > 0 && (<div className="row gap" style={{ alignItems: "center", gap: 8, flex: 1 }}><span className="muted small" style={{ whiteSpace: "nowrap" }}>Question {acts.findIndex((a) => a.id === current.id) + 1} / {acts.length}</span><div style={{ flex: 1, height: 6, background: "#334155", borderRadius: 3 }}><div style={{ width: Math.round(((acts.findIndex((a) => a.id === current.id) + 1) / acts.length) * 100) + "%", height: 6, background: "#22c55e", borderRadius: 3 }} /></div></div>)}
          <button className="btn slim" onClick={() => setTeleCmd(!teleCmd)}>{teleCmd ? "Cacher" : "Commandes"}</button>
          {teleCmd && (
            <>
          <div className={"grp grp-q" + (barOpen.q ? " open" : "")}>
            <span className="grp-t" onClick={() => setBarOpen((o) => ({ ...o, q: !o.q }))}>{(barOpen.q ? "\u25BE " : "\u25B8 ") + "Question"}</span>
            <button className={"btn slim" + (cold ? " lit" : "")} onClick={() => toggleCold()}>Froid</button>
            <button className="btn warm" onClick={() => toggleOpen(current)}>
              {current.status === "open" ? "Verrouiller" : "Ouvrir"}
            </button>
            <button className="btn slim" onClick={() => reposer(current)}>Reposer</button>
            {rejAsk ? (<><button className="btn slim good" onClick={() => rejouerTout(true)}>Tout effacer</button><button className="btn slim primary" onClick={() => rejouerTout(false)}>Garder les reponses</button><button className="btn slim" onClick={() => setRejAsk(false)}>Annuler</button></>) : (<button className="btn slim" onClick={() => setRejAsk(true)}>Rejouer tout</button>)}
            {(current.kind === "quiz" || current.kind === "rating") && current.status === "open" && (
              <>
                <button className="btn slim" onClick={() => addTime(15)}>+15s</button>
                <button className="btn slim" onClick={() => addTime(30)}>+30s</button>
                <button className="btn slim" onClick={() => addTime(-15)}>-15s</button>
                <button className="btn slim" onClick={() => toggleChrono(current)}>{current.duration_sec === 0 ? "Chrono" : "Sans chrono"}</button>
              </>
            )}
            <button
              className="btn warm"
              onClick={async () => {
                const v = !revealed;
                setRevealed(v);
                const { data: upd, error: rerr } = await supabase.from("activities").update({ revealed: v }).eq("id", current.id).select();
                setMsg(rerr ? "Erreur Afficher : " + rerr.message : upd && upd.length ? "Revele OK" : "Aucune ligne mise a jour");
              }}
            >
              {revealed ? "Masquer" : "Afficher"}
            </button>
            {current?.status === "open" && (
              <>
                {[15, 30, 60].map((s) => (
                  <button key={s} className={"btn slim warm" + (current.duration_sec === s ? " lit" : "")} onClick={() => setDur(s)}>{s}s</button>
                ))}
              </>
            )}
          </div>
          <div className={"grp grp-d" + (barOpen.d ? " open" : "")}>
            <span className="grp-t" onClick={() => setBarOpen((o) => ({ ...o, d: !o.d }))}>{(barOpen.d ? "\u25BE " : "\u25B8 ") + "Defile"}</span>
            {!playing ? (
              <button className="btn run" onClick={startRun}>Defiler</button>
            ) : (
              <button className="btn run" onClick={stopRun}>Stop defilement</button>
            )}
            {playing && (
              <>
                <button className="btn run" onClick={() => navRun(-1)}>←</button>
                <button className="btn run" onClick={togglePause}>{paused ? "Reprendre" : "Pause"}</button>
                <button className="btn run" onClick={() => navRun(1)}>→</button>
              </>
            )}
          </div>
          <div className={"grp grp-a" + (barOpen.a ? " open" : "")}>
            <span className="grp-t" onClick={() => setBarOpen((o) => ({ ...o, a: !o.a }))}>{(barOpen.a ? "\u25BE " : "\u25B8 ") + "Ambiance"}</span>
            <button className="btn amb" onClick={toggleMusic}>{music ? "Stop musique" : "Musique"}</button>
            {["Classique", "Spécial", "Pastel", "Neon", "Clair"].map((t) => { const v = t === `Spécial` ? `kahoot` : t.toLowerCase(); return (<button key={t} className={"btn slim" + (theme === v ? " lit" : "")} onClick={() => setThm(v)}>{t}</button>); })}
            <button className="btn slim amb" onClick={() => playOnce(J_DEBUT, "triangle", 0.12)}>Debut</button>
            <button className="btn slim amb" onClick={() => playOnce(J_REFLEXION, "sine", 0.14)}>Reflexion</button>
            <button className="btn slim amb" onClick={() => playOnce(J_REPONSE, "triangle", 0.12)}>Reponse</button>
          </div>
          <div className={"grp grp-b" + (barOpen.b ? " open" : "")}>
            <span className="grp-t" onClick={() => setBarOpen((o) => ({ ...o, b: !o.b }))}>{(barOpen.b ? "\u25BE " : "\u25B8 ") + "Bilan"}</span>
            <button className="btn bilan" onClick={showBoard}>Classement</button>
            <button className="btn bilan" onClick={showStats}>Stats étudiants</button>
            <button className="btn bilan" onClick={demoRecap}>Demo</button>
            <button className="btn bilan" onClick={toggleSoloRank}>{soloRank === null ? "Classement participants" : "Masquer classement"}</button>
            <button className="btn bilan" onClick={toggleLiveTeams}>{liveTeams === null ? "Concours equipes" : "Masquer concours"}</button>
            <button className="btn bilan" onClick={exportCSV}>Export CSV</button>
            <button className="btn bilan" onClick={exportPDF}>Rapport PDF</button>
            <button className="btn bilan" onClick={() => setBarHelp(!barHelp)}>{barHelp ? "Masquer l aide" : "Aide"}</button>
            {current.kind === "quiz" && revealed && totalVotes > 0 && (() => {
              const opts = current.options ?? [];
              const nbGood = current.multi ? opts.filter((o) => o.is_correct).length : 1;
              const okCount = current.multi
                ? opts.reduce((s, o) => s + (o.is_correct ? (counts[o.id] ?? 0) : 0), 0)
                : counts[current.correct_id] ?? 0;
              const pct = Math.round((okCount / (totalVotes * nbGood || 1)) * 100);
              return pct < 50 ? (
                <button className="btn bilan" onClick={() => reprogram(current)}>
                  Reviser cette question ({pct}% de reussite)
                </button>
              ) : null;
            })()}
          </div>
          <span className="muted small" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>Clavier : Espace = Afficher/Masquer, V = Verrouiller/Ouvrir, M = Musique, P = Pause, fleches = Defile</span>

            </>
          )}
        </div>
      )}

        {podFinal && soloRank && soloRank.length > 0 ? (
          <div style={{ position: "fixed", top: "0", left: "0", right: "0", bottom: "0", background: "#0b1020", zIndex: "70", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "16px" }} onClick={() => setPodFinal(false)}>
            <h2 style={{ color: "#ffffff", margin: "0", fontSize: "34px" }}>Classement final</h2>
            <div className="podstage">
              <PodConfetti id="podconf3" />
              <div className="podcol">{soloRank[1] ? (<div className="podhead pods2"><span className="podmedal">&#129354;</span><p className="podteam">{soloRank[1].name}</p><p className="podpts2">{soloRank[1].correct} pts</p></div>) : null}{soloRank[1] ? <div className="podblock b2">2</div> : null}</div>
              <div className="podcol"><div className="podhead pods1"><span className="podmedal">&#129351;</span><p className="podteam">{soloRank[0].name}</p><p className="podpts2">{soloRank[0].correct} pts</p></div><div className="podblock b1">1</div></div>
              <div className="podcol">{soloRank[2] ? (<div className="podhead pods3"><span className="podmedal">&#129353;</span><p className="podteam">{soloRank[2].name}</p><p className="podpts2">{soloRank[2].correct} pts</p></div>) : null}{soloRank[2] ? <div className="podblock b3">3</div> : null}</div>
            </div>
            <p className="muted">Cliquez pour fermer</p>
          </div>
        ) : null}
        {showLobby && !(current && current.status === "open") ? (
          <div style={{ position: "fixed", top: "0", left: "0", right: "0", bottom: "0", background: "#0b1020", zIndex: "70", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "20px" }} onClick={() => setShowLobby(false)}>
            <h2 style={{ color: "#ffffff", margin: "0", fontSize: "28px" }}>Rejoignez la seance</h2>
            <p style={{ color: "#ffffff", fontSize: "72px", fontWeight: "800", letterSpacing: "6px", margin: "0" }}>{code.slice(0, 3)} {code.slice(3)}</p>
            <div style={{ background: "#ffffff", padding: "14px", borderRadius: "12px", marginTop: "18px", marginBottom: "12px" }}><div style={{ zoom: "1.5" }}><Qr url={joinUrl} /></div></div>
            <p style={{ color: "#9ca3af", fontSize: "18px", margin: "0" }}>{online} connecte(s) en direct</p>
            <p className="muted">Cliquez pour fermer</p>
          </div>
        ) : null}
        {fsQ && (
        <div className="fsq" onClick={() => setFsQ(null)}>
          <button className="btn slim" onClick={() => setFsQ(null)}>Fermer</button>
          <p className="fsq-title">Question des étudiants</p>
          <p className="fsq-body">{fsQ.body}</p>
          <p className="fsq-meta">{(fsQ.votes ?? 0) > 0 ? fsQ.votes + " vote" + (fsQ.votes > 1 ? "s" : "") : null}{fsQ.nickname ? " - " + fsQ.nickname : ""}</p>
        </div>
      )}
      {board && (
        <div className="card">
          <h3>Classement (bonnes réponses aux quiz)</h3>
          {board.length === 0 ? (
            <p className="muted">Aucune bonne réponse pour l'instant.</p>
          ) : (
            board.map(([name, s], i) => (
              <div key={name} className="row spread">
                <span style={{ color: pcol(name), fontWeight: 700 }}>{i + 1}. {name}</span>
                <b>{s}</b>
              </div>
            ))
          )}
        </div>
      )}

      {stats && (
        <div className="card">
          <h3>Stats étudiants</h3>
          {stats.length === 0 ? (
            <p className="muted">Aucune reponse pour l instant.</p>
          ) : (
            stats.map(([name, answered, correct, tot], i) => (
              <div key={i} className="row spread">
                <span style={{ color: pcol(name), fontWeight: 700 }}>{i + 1}. {name}</span>
                <b>{answered}/{acts.length} questions - {correct}/{tot} quiz OK</b>
              </div>
            ))
          )}
        </div>
      )}

      <div className="card">
        <h3>Questions des étudiants ({stuQs.filter((q) => !q.answered).length})</h3>
        {stuQs.length > 0 && <button className="btn slim" onClick={clearQs}>Tout nettoyer</button>}
        <button className={"btn slim" + (allowQ ? " good" : "")} onClick={async () => { const v = !allowQ; const { error } = await supabase.from("presentations").update({ allow_questions: v }).eq("id", presId); if (error) { setMsg("Erreur interrupteur : " + error.message); return; } setAllowQ(v); }}>{allowQ ? "Autorisees" : "Bloquees"}</button>
        {stuQs.length === 0 && <p className="muted">Aucune question pour le moment.</p>}
        {stuQs.map((q) => (
          <div key={q.id} className="row gap" style={{ alignItems: "center", marginBottom: "6px", borderLeft: "4px solid " + pcol(q.nickname || "?"), paddingLeft: "10px" }}>
            <span className="btn slim" style={{ cursor: "default" }}>▲ {q.votes ?? 0}</span>
            <span style={{ flex: 1, opacity: q.answered ? 0.5 : 1, textDecoration: q.answered ? "line-through" : "none" }}>
              {q.body}{q.nickname ? <span className="small" style={{ color: pcol(q.nickname), fontWeight: 700 }}> - {q.nickname}</span> : null}
            </span>
            <button className="btn slim" onClick={() => setFsQ(q)}>Ecran</button>
            <button className="btn slim" onClick={() => stuToActivity(q)}>En activite</button>
            <button className="btn slim" onClick={() => answerQ(q)}>{q.answered ? "Reouvrir" : "Repondu"}</button>
            <button className="btn slim" onClick={() => delQ(q)}>Supprimer</button>
          </div>
        ))}
      </div>
      <div className="card">
        <h3>Import en masse</h3>
        <div className="row gap" style={{ marginTop: 6 }}>
          <button className="btn slim" onClick={copyTemplate}>Copier le gabarit</button>
          <button className="btn slim" onClick={biblioCSV}>Biblio en CSV</button>
          <button className="btn slim" onClick={() => setImpHelp(!impHelp)}>{impHelp ? "Masquer l aide" : "Aide"}</button>
        </div>
        {impHelp && (
          <p className="muted small">Colonnes du tableau : A question | B a E reponses | F bonne(s) reponse(s) (lettre ou texte, plusieurs lettres = quiz a reponses multiples) | G categorie | H image (URL) | I explication | J duree en secondes. Type devine : Vrai/Faux = vf, bonne(s) reponse(s) = quiz, reponses sans bonne = sondage, question sans reponses = nuage. Ou format interne : type;question;A;*B;C;cat=...;img=...;exp=...;dur=30.</p>
        )}
        <p className="muted small">Une question par ligne : type;question;reponse A;*bonne reponse;C. Types : poll, quiz (asterisque = bonne reponse), quizm (plusieurs bonnes reponses), vf, cloud, rank, open (mots-cles apres la question, separes par ;) ou rating (jauge 1-5). Optionnel en fin de ligne : img=URL;exp=explication.</p>
        <textarea
          className="input"
          rows="4"
          placeholder="quiz;Capitale de la France ?;Lyon;*Paris;Marseille"
          value={importTxt}
          onChange={(e) => setImportTxt(e.target.value)}
        />
        <div className="row gap" style={{ marginTop: 6 }}>
          <button className="btn primary" onClick={importBulk}>Importer</button>
          <button className="btn slim" onClick={convertTsv}>Convertir tableau</button>
          <button className="btn slim" onClick={bulkToBiblio}>Vers la bibliotheque</button>
        </div>
      </div>

      <div className="card">
        <h3>Bibliotheque de questions</h3>
        {biblio && <p className="muted small">{biblio.length} questions en banque</p>}
        <div className="row gap">
          <button className="btn slim" onClick={exportBiblio}>Exporter en fichier</button>
          <label className="btn slim">Importer un fichier
            <input type="file" accept="application/json,.json" style={{ display: "none" }} onChange={importBiblio} />
          </label>
          <button className={"btn slim" + (biblioScope === "all" ? " good" : "")} onClick={() => setBiblioScope("all")}>Tout le monde</button>
          <button className={"btn slim" + (biblioScope === "mine" ? " good" : "")} onClick={() => setBiblioScope("mine")}>Mes questions</button>
          <button className="btn slim" onClick={scanDuplicates}>Doublons</button>
        </div>
        {biblio === null ? (
          <button className="btn" onClick={loadBiblio}>Ouvrir ma bibliotheque</button>
        ) : (
          <>
            <div className="row gap">
              <button className="btn slim" onClick={() => { setBiblio(null); setBiblioSel(new Set()); setBiblioSearch(""); setBiblioDif(0); setBiblioScope("all"); }}>Fermer la bibliotheque</button>
            </div>
            <input
              className="input"
              placeholder="Rechercher (question ou categorie)..."
              value={biblioSearch}
              onChange={(e) => setBiblioSearch(e.target.value)}
            />
            {[...new Set(biblio.map((f) => (f.category ?? "").trim()).filter(Boolean))].length > 0 && (
              <div className="row gap wrap">
                <button className={"btn slim" + (!biblioSearch ? " good" : "")} onClick={() => setBiblioSearch("")}>Toutes</button>
                {[...new Set(biblio.map((f) => (f.category ?? "").trim()).filter(Boolean))].sort().map((cat) => (
                  <button key={cat} className={"btn slim" + (biblioSearch === cat ? " good" : "")} onClick={() => setBiblioSearch(biblioSearch === cat ? "" : cat)}>{cat}</button>
                ))}
              </div>
            )}
            <div className="row gap wrap">
              <button className={"btn slim" + (!biblioDif ? " good" : "")} onClick={() => setBiblioDif(0)}>Toutes difficultes</button>
              <button className={"btn slim" + (biblioDif === 1 ? " good" : "")} onClick={() => setBiblioDif(1)}>Facile</button>
              <button className={"btn slim" + (biblioDif === 2 ? " good" : "")} onClick={() => setBiblioDif(2)}>Moyen</button>
              <button className={"btn slim" + (biblioDif === 3 ? " good" : "")} onClick={() => setBiblioDif(3)}>Difficile</button>
            </div>
            {[...new Set(biblio.flatMap((f) => (f.tags ?? []).map((t) => t.trim()).filter(Boolean)))].sort().length > 0 && (
              <div className="row gap wrap">
                <button className={"btn slim" + (!biblioTag ? " good" : "")} onClick={() => setBiblioTag("")}>Tous les tags</button>
                {[...new Set(biblio.flatMap((f) => (f.tags ?? []).map((t) => t.trim()).filter(Boolean)))].sort().map((t) => (
                  <button key={t} className={"btn slim" + (biblioTag === t ? " good" : "")} onClick={() => setBiblioTag(biblioTag === t ? "" : t)}>{t}</button>
                ))}
              </div>
            )}
            <div className="row gap">
              <button
                className="btn slim"
                onClick={() => setBiblioSel(new Set(biblio.filter((f) =>
                  (biblioScope === "all" || (f.owner_email ?? "") === (meEmail ?? "")) &&
                  (!biblioSearch.trim() ||
                  f.question.toLowerCase().includes(biblioSearch.toLowerCase()) ||
                  (f.category ?? "").toLowerCase().includes(biblioSearch.toLowerCase())) &&
                  (!biblioDif || (f.difficulty ?? 2) === biblioDif) &&
                (!biblioTag || (f.tags ?? []).includes(biblioTag))
                ).map((f) => f.id)))}
              >
                Tout selectionner
              </button>
              <button
                className="btn slim"
                onClick={() => {
                  const pool = biblio.filter((f) =>
                    (biblioScope === "all" || (f.owner_email ?? "") === (meEmail ?? "")) &&
                    (!biblioSearch.trim() ||
                    f.question.toLowerCase().includes(biblioSearch.toLowerCase()) ||
                    (f.category ?? "").toLowerCase().includes(biblioSearch.toLowerCase())) &&
                    (!biblioDif || (f.difficulty ?? 2) === biblioDif) &&
                    (!biblioTag || (f.tags ?? []).includes(biblioTag))
                  ).map((f) => f.id);
                  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
                  setBiblioSel(new Set(pool.slice(0, 10)));
                }}
              >
                10 au hasard
              </button>
              <button
                className="btn slim"
                onClick={() => {
                  const pool = biblio.filter((f) =>
                    (biblioScope === "all" || (f.owner_email ?? "") === (meEmail ?? "")) &&
                    (!biblioSearch.trim() ||
                    f.question.toLowerCase().includes(biblioSearch.toLowerCase()) ||
                    (f.category ?? "").toLowerCase().includes(biblioSearch.toLowerCase())) &&
                    (!biblioDif || (f.difficulty ?? 2) === biblioDif) &&
                    (!biblioTag || (f.tags ?? []).includes(biblioTag))
                  ).map((f) => f.id);
                  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
                  setBiblioSel(new Set(pool.slice(0, 20)));
                }}
              >
                20 au hasard
              </button>
              <button
                className="btn slim"
                onClick={() => {
                  const pool = biblio.filter((f) =>
                    (biblioScope === "all" || (f.owner_email ?? "") === (meEmail ?? "")) &&
                    (!biblioSearch.trim() ||
                    f.question.toLowerCase().includes(biblioSearch.toLowerCase()) ||
                    (f.category ?? "").toLowerCase().includes(biblioSearch.toLowerCase())) &&
                    (!biblioDif || (f.difficulty ?? 2) === biblioDif) &&
                    (!biblioTag || (f.tags ?? []).includes(biblioTag))
                  ).map((f) => f.id);
                  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
                  setBiblioSel(new Set(pool.slice(0, 30)));
                }}
              >
                30 au hasard
              </button>
              <input className="input" style={{ width: "70px" }} type="number" min="1" max="300" value={biblioN} onChange={(e) => setBiblioN(Math.max(1, Math.min(300, Number(e.target.value) || 1)))} />
              <button
                className="btn slim"
                onClick={() => {
                  const pool = biblio.filter((f) =>
                    (biblioScope === "all" || (f.owner_email ?? "") === (meEmail ?? "")) &&
                    (!biblioSearch.trim() ||
                    f.question.toLowerCase().includes(biblioSearch.toLowerCase()) ||
                    (f.category ?? "").toLowerCase().includes(biblioSearch.toLowerCase())) &&
                    (!biblioDif || (f.difficulty ?? 2) === biblioDif) &&
                    (!biblioTag || (f.tags ?? []).includes(biblioTag))
                  ).map((f) => f.id);
                  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
                  setBiblioSel(new Set(pool.slice(0, biblioN)));
                }}
              >
                au hasard
              </button>
              <button className="btn slim" onClick={() => setBiblioSel(new Set())}>Deselectionner</button>
              <button className="btn slim warm" onClick={delBiblioSel} disabled={biblioSel.size === 0}>
                Supprimer la selection ({biblioSel.size})
              </button>
              <button className="btn slim good" onClick={insertBiblioSel} disabled={biblioSel.size === 0}>
                Inserer la selection ({biblioSel.size})
              </button>
              <button className={"btn slim" + (biblioOrder === "ordre" ? " good" : "")} onClick={() => setBiblioOrder("ordre")}>Ordre coche</button>
              <button className={"btn slim" + (biblioOrder === "aleatoire" ? " good" : "")} onClick={() => setBiblioOrder("aleatoire")}>Aleatoire</button>
            </div>
            {biblio.length === 0 && <p className="muted">Bibliotheque vide : creez une question puis cliquez sur Enregistrer dans la bibliotheque.</p>}
            {biblio
              .filter((f) =>
                (biblioScope === "all" || (f.owner_email ?? "") === (meEmail ?? "")) &&
                (!biblioSearch.trim() ||
                f.question.toLowerCase().includes(biblioSearch.toLowerCase()) ||
                (f.category ?? "").toLowerCase().includes(biblioSearch.toLowerCase())) &&
                (!biblioDif || (f.difficulty ?? 2) === biblioDif) &&
                (!biblioTag || (f.tags ?? []).includes(biblioTag))
              )
              .map((f) => (
                <div key={f.id} className="row gap" style={{ alignItems: "center", marginBottom: "6px", flexWrap: "wrap" }}>
                  <input
                    type="checkbox"
                    checked={biblioSel.has(f.id)}
                    onChange={() => {
                      const s = new Set(biblioSel);
                      if (s.has(f.id)) s.delete(f.id); else s.add(f.id);
                      setBiblioSel(s);
                    }}
                  />
                  <span className="badge">{f.kind === "poll" ? "Sondage" : f.kind === "quiz" ? "Quiz" : f.kind === "cloud" ? "Nuage" : f.kind === "rank" ? "Classement" : f.kind === "open" ? "Texte" : f.kind === "rating" ? "Jauge" : f.kind}</span>
                  <span style={{ flex: 1, minWidth: "180px" }}>
                    {f.question}
                    {f.category ? <span className="muted small"> [{f.category}]</span> : null}
                    {(f.tags ?? []).length ? <span className="muted small"> {f.tags.join(" ")}</span> : null}
                    {(f.difficulty ?? 2) === 1 ? <span className="muted small"> - Facile</span> : (f.difficulty ?? 2) === 3 ? <span className="muted small"> - Difficile</span> : <span className="muted small"> - Moyen</span>}
                    {f.owner_email ? <span className="muted small"> &mdash; {f.owner_email}</span> : null}
                  </span>
                  <button className="btn slim" onClick={() => { loadBiblioInto(f); setEditBiblioId(f.id); setMsg("Modification : ajustez le formulaire ci-dessous puis validez."); }}>Modifier</button>
                  <button className="btn slim" onClick={() => loadBiblioInto(f)}>Charger</button>
                  <button className="btn slim good" onClick={() => insertBiblio(f)}>Inserer</button>
                  <button className="btn slim" onClick={() => delBiblio(f)}>Retirer</button>
                </div>
              ))}
            {biblio.length > 0 && <p className="muted small">Charger = remplir le formulaire ci-dessous. Inserer = ajouter directement a la seance.</p>}
          </>
        )}
      </div>

      <div className="card">
        <h3>Nouvelle activité</h3>
        <div className="row gap">
          {["poll", "quiz", "cloud", "rank", "open", "rating"].map((k) => (
            <button
              key={k}
              className={"btn" + (form.kind === k ? " primary" : "")}
              onClick={() => setForm({ ...form, kind: k, multi: false, corrects: [], vf: false })}
            >
              {k === "poll" ? "Sondage" : k === "quiz" ? "Quiz" : k === "cloud" ? "Nuage" : k === "rank" ? "Classement" : k === "open" ? "Texte libre" : "Jauge 1-5"}
            </button>
          ))}
        </div>
        <button
          className={"btn slim" + (form.vf ? " good" : "")}
          onClick={() => setForm({ ...form, kind: "quiz", multi: false, corrects: [], options: ["Vrai", "Faux"], correct: 0, question: "", vf: true })}
        >
          Vrai/Faux éclair
        </button>
        {form.kind === "rank" && (
          <p className="muted">Saisissez les elements dans l ordre correct : le 1er saisi = priorite 1.</p>
        )}
        {form.kind === "quiz" && (
          <button
            className={"btn slim" + (form.multi ? " good" : "")}
            onClick={() => setForm({ ...form, multi: !form.multi, corrects: [], vf: false })}
          >
            {form.multi ? "Réponses multiples : ON" : "Réponses multiples : OFF"}
          </button>
        )}
        <input
          className="input"
          placeholder="Votre question..."
          value={form.question}
          onChange={(e) => setForm({ ...form, question: e.target.value })}
        />
        <input
          className="input"
          placeholder="Catégorie (facultatif)"
          value={form.category ?? ""}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <input
          className="input"
          placeholder="Tags libres, separes par des virgules (facultatif)"
          value={form.tags ?? ""}
          onChange={(e) => setForm({ ...form, tags: e.target.value })}
        />
        <div className="row gap">
          <label className="btn slim">+ Image
            <input type="file" accept="image/*" style={{ display: "none" }} onChange={upImg} />
          </label>
          {form.image_url && <img src={form.image_url} className="imgthumb" alt="" />}
          {form.image_url && <button className="btn slim" onClick={() => setForm({ ...form, image_url: null })}>Retirer image</button>}
        </div>
        <textarea
          className="input"
          rows="2"
          placeholder="Explication (affichee avec le corrige)"
          value={form.explanation ?? ""}
          onChange={(e) => setForm({ ...form, explanation: e.target.value })}
        />
        {form.kind === "open" && (
          <input
            className="input"
            placeholder="Mots-cles attendus, separes par des virgules (facultatif)"
            value={form.keywords ?? ""}
            onChange={(e) => setForm({ ...form, keywords: e.target.value })}
          />
        )}
        {!["cloud", "open", "rating"].includes(form.kind) &&
          form.options.map((opt, i) => (
            <div key={i} className="row gap">
              {form.kind === "quiz" && (
                <button
                  className={
                    "btn slim" +
                    ((form.multi ? form.corrects.includes(i) : form.correct === i) ? " good" : "")
                  }
                  onClick={() => {
                    if (form.multi) {
                      setForm({
                        ...form,
                        corrects: form.corrects.includes(i)
                          ? form.corrects.filter((x) => x !== i)
                          : [...form.corrects, i],
                      });
                    } else {
                      setForm({ ...form, correct: i });
                    }
                  }}
                >
                  OK
                </button>
              )}
              <input
                className="input"
                placeholder={"Option " + (i + 1)}
                value={opt}
                onChange={(e) =>
                  setForm({ ...form, options: form.options.map((o, j) => (j === i ? e.target.value : o)) })
                }
              />
            </div>
          ))}
        {!["cloud", "open", "rating"].includes(form.kind) && form.options.length < 6 && (
          <button className="btn slim" onClick={() => setForm({ ...form, options: [...form.options, ""] })}>
            + Option
          </button>
        )}
        {(form.kind === "quiz" || form.kind === "rating") && (
          <input
            className="input narrow"
            type="number"
            min="5"
            max="300"
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
          />
        )}
        {editId ? (
          <>
            <button className="btn primary full" onClick={() => createActivity(false)}>Enregistrer les modifications</button>
            <button className="btn lit full" onClick={() => { setEditId(null); setForm({ ...form, question: "", options: ["", ""], corrects: [], vf: false, image_url: null, explanation: "", keywords: "" }); setMsg("Modification annulee."); }}>Annuler la modification</button>
          </>
        ) : (
          <>
            <button className="btn full" onClick={() => createActivity(false)}>Ajouter à la séance</button>
            <button className="btn primary full" onClick={() => createActivity(true)}>Créer et projeter</button>
          </>
        )}
        <div className="row gap">
          {editBiblioId && (<button className="btn slim" onClick={() => { setEditBiblioId(null); setMsg("Modification annulee."); }}>Annuler la modification</button>)}
          <button className="btn lit full" onClick={saveBiblio}>{editBiblioId ? "Mettre a jour la question" : "Enregistrer dans la bibliotheque"}</button>
        </div>
      </div>
    </div>
  );
}


function PodConfetti({ id }) { /* PODCONF126 */
  useEffect(() => {
    const cv = document.getElementById(id || "podconf");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    cv.width = cv.clientWidth || 600;
    cv.height = cv.clientHeight || 300;
    let parts = [];
    const colors = ["#fbbf24", "#6366f1", "#22c55e", "#ef4444", "#e879f9", "#38bdf8"];
    for (let i = 0; i < 130; i++) parts.push({ x: cv.width / 2 + (Math.random() - 0.5) * cv.width * 0.5, y: cv.height * 0.6, vx: (Math.random() - 0.5) * 10, vy: -Math.random() * 12 - 4, s: 5 + Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25 });
    let raf = 0;
    let stop = false;
    const tick = () => {
      if (stop) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.3; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.62); ctx.restore(); });
      parts = parts.filter((p) => p.y < cv.height + 20);
      if (parts.length) raf = requestAnimationFrame(tick);
    };
    const t = setTimeout(() => { raf = requestAnimationFrame(tick); }, 2100);
    return () => { stop = true; cancelAnimationFrame(raf); clearTimeout(t); };
  }, []);
  return <canvas id={id || "podconf"} className="podconf"></canvas>;
}
