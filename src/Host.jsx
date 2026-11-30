import Qr from "./Qr.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase, baseUrl } from "./lib/supabase.js";
import Login from "./Login.jsx";

const norm = (w) =>
  (w ?? "").toString().trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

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
  const [acts, setActs] = useState([]);
  const [current, setCurrent] = useState(null);
  const [counts, setCounts] = useState({});
  const [forms, setForms] = useState({});
  const [tcol, setTcol] = useState({});
  const [ratings, setRatings] = useState([]);
  const TCOL = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#6b7280"];
  const WCOL = ["#f472b6", "#60a5fa", "#34d399", "#fbbf24", "#a78bfa", "#fb7185", "#2dd4bf", "#fb923c"];
  const [reactions, setReactions] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const playTimer = useRef(null);
  const playGap = useRef(null);
  const [now, setNow] = useState(Date.now());
  const [online, setOnline] = useState(0);
  const [msg, setMsg] = useState("");
  const [board, setBoard] = useState(null);
  const [stats, setStats] = useState(null);
  const [tstats, setTstats] = useState(null);
  const [pstats, setPstats] = useState(null);
  const [endRecap, setEndRecap] = useState(false);
  const [recapView, setRecapView] = useState("general");
  const [recapData, setRecapData] = useState(null);
  const [recapFocus, setRecapFocus] = useState(null);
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
  });

  const [importTxt, setImportTxt] = useState("");
  const [stuQs, setStuQs] = useState([]);
  const [fsQ, setFsQ] = useState(null);
  const [allowQ, setAllowQ] = useState(true);
  const [teleCmd, setTeleCmd] = useState(true);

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
  const clearQs = async () => { if (!window.confirm("Effacer toutes les questions des eleves de la seance ?")) return; const { error } = await supabase.from("questions").delete().eq("presentation_id", presId); if (error) { setMsg("Nettoyage impossible : " + error.message); return; } setMsg("Questions des eleves nettoyees."); loadStuQs(); };
  const joinUrl = baseUrl() + "#/j/" + code;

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

  const loadSession = useCallback(async () => {
    const { data: pres } = await supabase
      .from("presentations")
      .select("id, current_activity_id, allow_questions")
      .eq("code", code)
      .single();
    if (!pres) {
      setMsg("Session introuvable. Créez-en une depuis l'accueil.");
      return;
    }
    setPresId(pres.id);
    setAllowQ(pres.allow_questions !== false);
    const { data } = await supabase
      .from("activities")
      .select("*")
      .eq("presentation_id", pres.id)
      .order("position");
    setActs(data ?? []);
    await showActivity(pres.current_activity_id);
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
      setOnline(Object.keys(ch.presenceState()).filter((k) => k !== "host").length);
    });
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") ch.track({ role: "host" });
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
        { event: "INSERT", schema: "public", table: "reactions" },
        (p) => {
          if (p.new.presentation_id === presId) {
            setReactions((r) => ({ ...r, [p.new.emoji]: (r[p.new.emoji] ?? 0) + 1 }));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "presentations" },
        (p) => {
          if (p.new.id === presId && p.new.current_activity_id !== (current?.id ?? null)) {
            showActivity(p.new.current_activity_id);
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [presId, code, current?.id]);

  function stopRun() {
    setPlaying(false);
    if (playTimer.current) { clearTimeout(playTimer.current); playTimer.current = null; }
    if (playGap.current) { clearTimeout(playGap.current); playGap.current = null; }
    if (presId) supabase.from("presentations").update({ defile: false, paused: false }).eq("id", presId);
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
    await supabase.from("activities").update({ status: "open", opened_at: new Date().toISOString() }).eq("id", tgt.id);
    await supabase.from("presentations").update({ current_activity_id: tgt.id }).eq("id", presId);
    setMsg("Question " + (idx + dir + 1) + " / " + acts.length);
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

  async function toggleOpen(a) {
    const status = a.status === "open" ? "closed" : "open";
    const patch = { status };
    if (status === "open" && !a.opened_at) patch.opened_at = new Date().toISOString();
    await supabase.from("activities").update(patch).eq("id", a.id);
    setActs((prev) => prev.map((x) => (x.id === a.id ? { ...x, ...patch } : x)));
    if (current?.id === a.id) setCurrent((c) => ({ ...c, ...patch }));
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
        const rest = [];
        for (const part of f.slice(2)) {
          if (/^img=.+/i.test(part)) img = part.slice(4);
          else if (/^exp=.+/i.test(part)) exp = part.slice(4);
          else rest.push(part);
        }
        const isCloud = type === "cloud";
        const isFree = type === "open" || type === "rating";
        if (!isCloud && !isFree && rest.length < 2) { ko++; continue; }
        const { data: act, error: errB } = await supabase.from("activities").insert({
          presentation_id: presId,
          kind: type,
          question,
          category: null,
          multi: type === "quiz" && multi,
          duration_sec: type === "quiz" || type === "rating" ? (Number(localStorage.getItem("interacto_durn")) || 30) : null,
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

  async function createActivity(project) {
    const labels = form.options.map((o) => o.trim()).filter(Boolean);
    if (!form.question.trim()) return setMsg("Question vide.");
    if (!["cloud", "open", "rating"].includes(form.kind) && labels.length < 2) return setMsg("Au moins 2 options.");
    if (form.kind === "quiz" && form.multi && !form.corrects.length) {
      return setMsg("Cochez au moins une bonne réponse (boutons OK).");
    }
    setMsg("");
    const isMulti = form.kind === "quiz" && form.multi;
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
    const ids = acts.map((a) => a.id);
    if (!ids.length) return setMsg("Aucune activité à exporter.");
    const { data: allOpts } = await supabase.from("options").select("*").in("activity_id", ids);
    const { data: resps } = await supabase.from("responses").select("*").in("activity_id", ids);
    const lines = [];
    acts.forEach((a) => {
      lines.push("<h2>" + a.question + "</h2>");
      const rs = (resps ?? []).filter((r) => r.activity_id === a.id);
      if (a.kind === "cloud") {
        const c = {};
        rs.forEach((r) => {
          const k = norm(r.word);
          c[k] = (c[k] ?? 0) + 1;
        });
        const items = Object.entries(c).sort((x, y) => y[1] - x[1]);
        lines.push("<p>" + items.map(([w, n]) => w + " (" + n + ")").join(" - ") + "</p>");
      } else {
        const opts = (allOpts ?? []).filter((o) => o.activity_id === a.id).sort((x, y) => x.position - y.position);
        const c = {};
        rs.forEach((r) => {
          if (r.option_ids?.length) r.option_ids.forEach((oid) => { c[oid] = (c[oid] ?? 0) + 1; });
          else if (r.option_id) c[r.option_id] = (c[r.option_id] ?? 0) + 1;
        });
        opts.forEach((o) => {
          const n = c[o.id] ?? 0;
          const pct = rs.length ? Math.round((n / rs.length) * 100) : 0;
          lines.push("<p>" + o.label + " : " + n + " (" + pct + "%)</p>");
        });
      }
    });
    const w = window.open("", "_blank");
    if (!w) {
      setMsg("Autorisez les fenêtres surgissantes pour l'export PDF.");
      return;
    }
    w.document.write(
      "<html><head><title>Rapport Interacto " + code + "</title>" +
      "<style>body{font-family:-apple-system,Arial,sans-serif;max-width:700px;margin:24px auto;padding:0 16px;color:#0f172a}h1{font-size:22px}h2{font-size:17px;margin-top:20px}p{margin:4px 0}</style>" +
      "</head><body><h1>Rapport de session " + code.slice(0, 3) + " " + code.slice(3) + "</h1>" +
      lines.join("") + "</body></html>"
    );
    w.document.close();
  }

  const mergeKey = (r) => {
    let t = norm(r.nickname || "");
    while (t.length > 1 && t.charCodeAt(t.length - 1) >= 48 && t.charCodeAt(t.length - 1) <= 57) t = t.slice(0, -1).trim();
    return t || r.participant_key || String(r.id);
  };
  const pcol = (nm) => WCOL[(nm || "").split("").reduce((s2, ch) => s2 + ch.charCodeAt(0), 0) % WCOL.length];
  async function showStats() {
    if (!acts.length) { setMsg("Aucune question dans la seance."); return; }
    setEndRecap(true);
    const ids = acts.map((a) => a.id);
    const quizzes = acts.filter((a) => a.kind === "quiz");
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
      if (a.kind === "quiz") {
        let ok = false;
        if (a.multi) {
          const correctSet = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
          ok = r.option_ids?.length === correctSet.size && r.option_ids.every((x) => correctSet.has(x));
        } else {
          ok = r.option_id === a.correct_id;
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
      if (!a || !r.team || a.kind !== "quiz") return;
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
        ok = r.option_id === a.correct_id;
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
      if (a.kind === "quiz") {
        let ok = 0;
        rs.forEach((r) => {
          let good = false;
          if (a.multi) {
            const cs = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
            good = r.option_ids?.length === cs.size && r.option_ids.every((x) => cs.has(x));
          } else {
            good = r.option_id === a.correct_id;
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
        rs.forEach((r) => { const w = (r.word || "").trim().toLowerCase(); if (w) c[w] = (c[w] ?? 0) + 1; });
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
        rs.forEach((r) => { const w = (r.word || "").trim().toLowerCase(); if (w) c[w] = (c[w] ?? 0) + 1; });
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
          good = r.option_id === a.correct_id;
        }
        if (good) ok++;
      });
      const options = (allOpts ?? []).filter((o) => o.activity_id === a.id).sort((x, y) => x.position - y.position).map((o) => ({ label: o.label, n: c[o.id] ?? 0, correct: kind === "quiz" && (a.multi ? o.is_correct : o.id === a.correct_id) }));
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
    const quizzes = acts.filter((a) => a.kind === "quiz");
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
      if (a.kind === "quiz") {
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
        extra = Math.round((ok / nRep) * 100) + "% de reussite";
        rdata.quiz.push({ question: a.question, pct: Math.round((ok / nRep) * 100), options: opts.map((o) => ({ label: o.label, n: cnt[o.id] ?? 0, correct: a.multi ? o.is_correct : o.id === a.correct_id })) });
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
    const quizzes = acts.filter((a) => a.kind === "quiz");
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
        ok = r.option_id === a.correct_id;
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
    current?.opened_at && current?.status === "open"
      ? Math.max(0, Math.round((new Date(current.opened_at).getTime() + current.duration_sec * 1000 - now) / 1000))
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
      } else if (e.key === "ArrowLeft" && playing) {
        e.preventDefault();
        navRun(-1);
      } else if (e.key === "ArrowRight" && playing) {
        e.preventDefault();
        navRun(1);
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
  }, [current, playing, revealed, paused, music]);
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
    if (!current || current.status !== "open" || online <= 0 || totalVotes < online || advBusy.current) return;
    advBusy.current = true;
    if (current && current.kind && String(current.kind).indexOf("quiz") === 0 && dingRef.current !== current.id) {
      dingRef.current = current.id;
      playOnce(J_REPONSE, "triangle", 0.1);
    }
    if (playing && advFn.current) {
      advFn.current();
    } else {
      setRevealed(true);
      supabase.from("activities").update({ status: "closed", revealed: true }).eq("id", current.id);
      setCurrent((c) => (c ? { ...c, status: "closed", revealed: true } : c));
      setMsg("Tous les connectes ont repondu : question verrouillee.");
    }
    setTimeout(() => { advBusy.current = false; }, 8000);
  }, [playing, current?.id, current?.status, totalVotes, online]);

  useEffect(() => {
    if (!playing || !presId) return;
    let alive = true;
    const poll = async () => {
      const { data: pres } = await supabase.from("presentations").select("current_activity_id, defile, ended").eq("id", presId).single();
      if (!alive || !pres) return;
      if (!pres.defile) {
        if (pres.ended && acts.length) {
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
          await showBoard();
          await showStats();
          setEndRecap(true);
          setMsg("Defile termine : classement et stats affiches ci-dessous.");
          setPlaying(false);
          return;
        }
        if (Date.now() - playStart.current > 6000) setPlaying(false);
        return;
      }
      if (pres.current_activity_id && current?.id !== pres.current_activity_id) {
        await showActivity(pres.current_activity_id);
        return;
      }
      if (!current || current.id !== pres.current_activity_id) return;
      const { data: act } = await supabase.from("activities").select("status, revealed, opened_at").eq("id", current.id).single();
      if (!alive || !act) return;
      if (act.status === "closed" && current.status === "open") {
        setRevealed(true);
        setCurrent((c) => (c ? { ...c, status: "closed", revealed: true, opened_at: act.opened_at } : c));
      }
      if (act.status === "open" && current.status === "closed") {
        setCurrent((c) => (c ? { ...c, status: "open", opened_at: act.opened_at } : c));
      }
      if (act.status === "closed" && acts.length && acts[acts.length - 1].id === current.id) {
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

  return (
    <div className="wrap hostwrap">
      <div className="card">
        <div className="row spread wrap">
          <div>
            <p className="muted small">Rejoignez sur votre téléphone :</p>
            <p className="code">{code.slice(0, 3)} {code.slice(3)}</p>
            <p className="muted small">{joinUrl}</p>
            <Qr url={joinUrl} />
          </div>
          <div className="right">
                        <div className="row gap">
              <button className="btn" onClick={() => navigator.clipboard?.writeText(joinUrl)}>
                Copier le lien
              </button>
              <button className="btn" onClick={() => { window.location.hash = "#/"; }}>
                Terminer la séance
              </button>
            </div>
              
            
            <p className="muted small mt">Votes : {totalVotes}</p>
            <p className="muted small">En ligne : {online}</p>
            <p className="muted small">
              {Object.entries(reactions).map(([e, n]) => e + n + " ")}
            </p>
          </div>
        </div>
      </div>

      {msg && <p className="error">{msg}</p>}

      <div className="card screen" onDoubleClick={(e) => e.currentTarget.classList.toggle("fs")}><div className="credit">Conçu par Dr A. BELHAKEM</div>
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

            {playing && paused && <p className="pauseribbon">Pause</p>}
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
                      <p key={w} className={hit ? "ok-msg" : "muted"} style={{ marginBottom: "6px", textAlign: "left" }}>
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
                        <div className="bar-track"><div className="bar-fill" style={{ width: pct + "%" }}></div></div>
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
                      current.kind === "quiz" &&
                      (current.multi ? o.is_correct : current.correct_id === o.id);
                    return (
                      <div key={o.id} className="bar-row">
                        <span className="bar-label">{o.label}</span>
                        <div className="bar-track">
                          <div className={"bar-fill" + (good ? " good" : current.kind === "quiz" ? " bad" : "")} style={{ width: pct + "%" }} />
                        </div>
                        <span className="bar-n">{n} ({pct}%)</span>
                      </div>
                    );
                  })}
                  {totalVotes === 0 && <p className="muted">En attente des réponses...</p>}
                </div>
              )
            ) : (
              <p className="muted big">Résultats masqués</p>
            )}
          </>
        ) : (
          <p className="muted big">Créez ou sélectionnez une activité ci-dessous.</p>
        )}
        {endRecap && (
          <div className="recap">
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
                    const labs = { quiz: "Quiz", poll: "Sondages", rank: "Classements", cloud: "Nuees de mots", rating: "Jauges 1-5", open: "Textes libres" };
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
                  {k === "general" ? "Vue generale" : k === "quiz" ? "Quiz" : k === "poll" ? "Sondages" : k === "rank" ? "Classements" : k === "cloud" ? "Nuees" : k === "rating" ? "Jauges" : "Textes"}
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
                          <span key={wi} className="grp grp-a" style={{ fontSize: (0.9 + n * 0.12) + "rem" }}>{w} <b>{n}</b></span>
                        ))}
                      </div>
                    )}
                    {recapView === "rating" && (
                      <div>
                        <p className="grp-t">{q.avg != null ? "Moyenne : " + q.avg.toFixed(1) + "/5" : "Aucune reponse"}</p>
                        <div className="row gap" style={{ alignItems: "flex-end", gap: "10px" }}>
                          {(q.hist ?? []).map((n, i) => (
                            <div key={i} style={{ textAlign: "center" }}>
                              <div style={{ width: "34px", background: "#6366f1", height: Math.max(2, (n / Math.max(1, ...((q.hist ?? [1])))) * 70) + "px", borderRadius: "6px" }}></div>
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
          </span>
        ))}
      </div>

      {current && (
        <div className="row gap wrap ctrlbar">
          <button className="btn slim" onClick={() => setTeleCmd(!teleCmd)}>{teleCmd ? "Cacher" : "Commandes"}</button>
          {teleCmd && (
            <>
          <div className="grp grp-q">
            <span className="grp-t">Question</span>
            <button className="btn warm" onClick={() => toggleOpen(current)}>
              {current.status === "open" ? "Verrouiller" : "Ouvrir"}
            </button>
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
          <div className="grp grp-d">
            <span className="grp-t">Defile</span>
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
          <div className="grp grp-a">
            <span className="grp-t">Ambiance</span>
            <button className="btn amb" onClick={toggleMusic}>{music ? "Stop musique" : "Musique"}</button>
            <button className="btn slim amb" onClick={() => playOnce(J_DEBUT, "triangle", 0.12)}>Debut</button>
            <button className="btn slim amb" onClick={() => playOnce(J_REFLEXION, "sine", 0.14)}>Reflexion</button>
            <button className="btn slim amb" onClick={() => playOnce(J_REPONSE, "triangle", 0.12)}>Reponse</button>
          </div>
          <div className="grp grp-b">
            <span className="grp-t">Bilan</span>
            <button className="btn bilan" onClick={showBoard}>Classement</button>
            <button className="btn bilan" onClick={showStats}>Stats eleves</button>
            <button className="btn bilan" onClick={demoRecap}>Demo</button>
            <button className="btn bilan" onClick={exportCSV}>Export CSV</button>
            <button className="btn bilan" onClick={exportPDF}>Rapport PDF</button>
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

      {fsQ && (
        <div className="fsq" onClick={() => setFsQ(null)}>
          <button className="btn slim" onClick={() => setFsQ(null)}>Fermer</button>
          <p className="fsq-title">Question des eleves</p>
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
          <h3>Stats eleves</h3>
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
        <h3>Questions des eleves ({stuQs.filter((q) => !q.answered).length})</h3>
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
            <button className="btn slim" onClick={() => answerQ(q)}>{q.answered ? "Reouvrir" : "Repondu"}</button>
            <button className="btn slim" onClick={() => delQ(q)}>Supprimer</button>
          </div>
        ))}
      </div>
      <div className="card">
        <h3>Import en masse</h3>
        <p className="muted small">Une question par ligne : type;question;reponse A;*bonne reponse;C. Types : poll, quiz (asterisque = bonne reponse), quizm (plusieurs bonnes reponses), vf, cloud, rank, open (mots-cles apres la question, separes par ;) ou rating (jauge 1-5). Optionnel en fin de ligne : img=URL;exp=explication.</p>
        <textarea
          className="input"
          rows="4"
          placeholder="quiz;Capitale de la France ?;Lyon;*Paris;Marseille"
          value={importTxt}
          onChange={(e) => setImportTxt(e.target.value)}
        />
        <button className="btn primary" onClick={importBulk}>Importer</button>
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
        <button className="btn full" onClick={() => createActivity(false)}>Ajouter à la séance</button>
        <button className="btn primary full" onClick={() => createActivity(true)}>Créer et projeter</button>
      </div>
    </div>
  );
}

