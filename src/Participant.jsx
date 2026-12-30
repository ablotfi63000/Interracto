import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "./lib/supabase.js";

const REACTIONS = ["\u{1F44D}", "\u2764\uFE0F", "\u{1F602}", "\u{1F62E}", "\u{1F525}"];
const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

export default function Participant({ code }) {
  const [pres, setPres] = useState(null);
  const [ended, setEnded] = useState(false);
  const [presPaused, setPresPaused] = useState(false);
  const [score, setScore] = useState(null);
  const [activity, setActivity] = useState(null);
  const [options, setOptions] = useState([]);
  const [nickname, setNickname] = useState(() => localStorage.getItem("interacto_name") ?? "");
  const [team, setTeam] = useState(() => {
    const t = localStorage.getItem("interacto_team_" + code);
    return t ? parseInt(t, 10) : null;
  });
  const TCOLP = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#6b7280"];
  const [joined, setJoined] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [words, setWords] = useState([]);
  const actIdRef = useRef(null);
  const lastSentRef = useRef(0);
  const spamGuard = () => {
    if (Date.now() - lastSentRef.current < 5000) { setError("Trop rapide ! Patientez quelques secondes."); setTimeout(() => { setError(""); }, 5000); return false; }
    lastSentRef.current = Date.now();
    return true;
  };
  const [word, setWord] = useState("");
  const [offline, setOffline] = useState(false);
  const [picked, setPicked] = useState([]);
  const [shuffled, setShuffled] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [plight, setPlight] = useState(() => localStorage.getItem("interacto_plight") === "light");
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");
  const okFlash = (t) => { setFlash(t); setTimeout(() => setFlash(""), 900); };
  const [myQs, setMyQs] = useState([]);
  const [myQ, setMyQ] = useState("");
  const [qSent, setQSent] = useState(false);
  const WCOL = ["#f472b6", "#60a5fa", "#34d399", "#fbbf24", "#a78bfa", "#fb7185", "#2dd4bf", "#fb923c"];
  const pcol = (nm) => WCOL[(nm || "").split("").reduce((s2, ch) => s2 + ch.charCodeAt(0), 0) % WCOL.length];
  const [qToggle, setQToggle] = useState(false);
  useEffect(() => {
    const off = () => setOffline(true);
    const on = () => setOffline(false);
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => { window.removeEventListener("offline", off); window.removeEventListener("online", on); };
  }, []);
  const loadQs = async () => {
    if (!pres) return;
    const { data: qs } = await supabase.from("questions").select("*").eq("presentation_id", pres.id).order("votes", { ascending: false });
    setMyQs(qs ?? []);
  };
  useEffect(() => {
    if (!joined || !pres) return;
    loadQs();
    const t = setInterval(loadQs, 3000);
    return () => clearInterval(t);
  }, [joined, pres?.id]);
  const sendQ = async () => {
    const b = myQ.trim();
    if (!b || !pres || !spamGuard()) return;
    const { error: e2 } = await supabase.from("questions").insert({ presentation_id: pres.id, nickname: nickname || null, body: b });
    if (e2) { setError("Envoi impossible : " + e2.message); return; }
    setMyQ(""); setQSent(true); setTimeout(() => setQSent(false), 2500); loadQs();
  };
  const upvoteQ = async (q) => {
    const k = "interacto_qv_" + q.id;
    if (localStorage.getItem(k)) return;
    localStorage.setItem(k, "1");
    await supabase.from("questions").update({ votes: (q.votes ?? 0) + 1 }).eq("id", q.id);
    loadQs();
  };
  const participantKey = useMemo(() => {
    let k = localStorage.getItem("interacto_key");
    if (!k) {
      k = Math.random().toString(36).slice(2, 11);
      localStorage.setItem("interacto_key", k);
    }
    return k;
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!ended || !pres) return;
    let alive = true;
    (async () => {
      const { data: acts } = await supabase.from("activities").select("id, kind, multi, correct_id").eq("presentation_id", pres.id);
      const quizzes = (acts ?? []).filter((a) => a.kind === "quiz");
      if (!quizzes.length) { if (alive) setScore(null); return; }
      const ids = quizzes.map((a) => a.id);
      const { data: opts } = await supabase.from("options").select("id, activity_id, is_correct").in("activity_id", ids);
      const { data: mine } = await supabase.from("responses").select("activity_id, option_id, option_ids").eq("participant_key", participantKey).in("activity_id", ids);
      const map = new Map((mine ?? []).map((r) => [r.activity_id, r]));
      let nbOk = 0; let nbRep = 0;
      quizzes.forEach((a) => {
        const r = map.get(a.id);
        if (!r) return;
        nbRep++;
        let good = false;
        if (a.multi) {
          const cs = new Set((opts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
          good = (r.option_ids ?? []).length === cs.size && (r.option_ids ?? []).every((x) => cs.has(x));
        } else {
          good = r.option_id === a.correct_id;
        }
        if (good) nbOk++;
      });
      if (alive) setScore({ correct: nbOk, total: quizzes.length, answered: nbRep });
    })();
    return () => { alive = false; };
  }, [ended, pres?.id, participantKey]);

  async function exportMyPDF() {
    if (!pres) return;
    const { data: acts } = await supabase.from("activities").select("id, kind, question, multi, correct_id").eq("presentation_id", pres.id);
    if (!acts || !acts.length) { setError("Aucune question dans cette seance."); return; }
    const ids = acts.map((a) => a.id);
    const { data: opts } = await supabase.from("options").select("id, activity_id, label, is_correct").in("activity_id", ids);
    const { data: mine } = await supabase.from("responses").select("activity_id, option_id, option_ids, word, rating").eq("participant_key", participantKey).in("activity_id", ids);
    const rmap = new Map((mine ?? []).map((r) => [r.activity_id, r]));
    let okQuiz = 0, totQuiz = 0;
    const cards = acts.map((a) => {
      const r = rmap.get(a.id);
      const oos = (opts ?? []).filter((o) => o.activity_id === a.id);
      let myAns = "-", corr = "", good = null, mark = "";
      if (a.kind === "quiz") {
        totQuiz++;
        const lab = (id) => (oos.find((o) => o.id === id) ?? {}).label ?? "?";
        if (r) myAns = a.multi ? (r.option_ids ?? []).map(lab).join(" + ") : (r.option_id ? lab(r.option_id) : "-");
        const goods = oos.filter((o) => o.is_correct || o.id === a.correct_id);
        corr = goods.map((o) => o.label).join(" + ");
        const gset = new Set(goods.map((o) => o.id));
        good = r ? (a.multi ? (r.option_ids ?? []).length === gset.size && (r.option_ids ?? []).every((x) => gset.has(x)) : gset.has(r.option_id)) : false;
        if (good) { okQuiz++; mark = "\u2713 "; } else if (r) { mark = "\u2717 "; }
      } else if (a.kind === "poll") {
        const lab = (id) => (oos.find((o) => o.id === id) ?? {}).label ?? "?";
        if (r) myAns = (r.option_ids ?? []).length ? (r.option_ids ?? []).map(lab).join(" + ") : (r.option_id ? lab(r.option_id) : "-");
      } else if (a.kind === "cloud" || a.kind === "open") { myAns = r?.word || "-"; }
      else if (a.kind === "rating") { myAns = r?.rating != null ? String(r.rating) + "/5" : "-"; }
      else if (a.kind === "rank") { myAns = r?.word ? "participation classee" : "-"; }
      return `<div style="border:1px solid #cbd5e1;border-radius:10px;padding:12px 14px;margin:0 0 10px;page-break-inside:avoid">` +
        `<p style="margin:0 0 6px;font-weight:700">${mark}${a.question ?? ""} <span style="font-weight:400;color:#64748b">(${a.kind})</span></p>` +
        `<p style="margin:2px 0">Ma reponse : <b>${myAns}</b></p>` +
        (a.kind === "quiz" ? `<p style="margin:2px 0;color:#16a34a">Bonne reponse : <b>${corr}</b>${good === false && r ? " &mdash; a reviser" : ""}</p>` : "") +
      `</div>`;
    }).join("");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Mon rapport ${pres.title ? pres.title + " - " : ""}${nickname || ""}</title>` +
      `<style>body{font-family:-apple-system,system-ui,sans-serif;max-width:720px;margin:24px auto;padding:0 16px;color:#0f172a}h1{font-size:20px}h2{font-size:16px;color:#475569}p{line-height:1.45}</style></head><body>` +
      `<h1>${pres.title ? pres.title : "Seance"} &mdash; mon rapport</h1>` +
      `<h2>${nickname || "Participant"} &mdash; ${new Date().toLocaleDateString("fr-FR")}</h2>` +
      `<p>Score quiz : <b>${okQuiz} / ${totQuiz}</b>${score && score.answered ? " (" + score.answered + " reponse(s) donnee(s))" : ""}</p>` +
      cards +
      `</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const u = URL.createObjectURL(blob);
    window.open(u, "_blank");
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }

  useEffect(() => {
    if (!joined) return;
    let alive = true;

    async function load() {
      const { data: p } = await supabase
        .from("presentations")
        .select("id, current_activity_id, ended, teams, title, allow_questions, theme, paused")
        .eq("code", code)
        .single();
      if (!alive) return;
      if (!p) {
        setError("Session introuvable.");
        return;
      }
      setPres(p);
      setEnded(!!p.ended);
      setPresPaused(!!p.paused);
      if (actIdRef.current !== (p.current_activity_id ?? null)) {
        const naid = p.current_activity_id ?? "";
        if (localStorage.getItem("interacto_rep_" + naid) === "1") {
          setAnswered(true);
          const { data: rrs } = await supabase.from("responses").select("id").eq("participant_key", participantKey).eq("activity_id", naid).limit(1);
          if (!rrs || !rrs.length) { localStorage.removeItem("interacto_rep_" + naid); setAnswered(false); setPicked([]); }
        } else { setAnswered(false); }
        setWords([]);
        setPicked([]);
        setWord("");
      }
      actIdRef.current = p.current_activity_id ?? null;
      if (!p.current_activity_id) {
        setActivity(null);
        return;
      }
      const { data: act } = await supabase
        .from("activities")
        .select("*")
        .eq("id", p.current_activity_id)
        .single();
      const { data: opts } = await supabase
        .from("options")
        .select("*")
        .eq("activity_id", p.current_activity_id)
        .order("position");
      if (!alive) return;
      setActivity(act);
      setOptions(opts ?? []);
      if (act?.kind === "cloud") {
        const { data: rs } = await supabase
          .from("responses")
          .select("word")
          .eq("activity_id", act.id);
        setWords((rs ?? []).map((r) => (r.word || "").toLowerCase()).filter(Boolean));
      }
    }

    load();
    const t2 = setInterval(load, 2000);
    const channel = supabase
      .channel("participant-" + code)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "presentations" },
        (payload) => {
          if (payload.new.code === code) load();
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "responses" },
        (payload) => {
          if (actIdRef.current && payload.new.activity_id === actIdRef.current && payload.new.word) {
            setWords((w) => [...w, payload.new.word]);
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") load();
      });
    return () => {
      alive = false;
      clearInterval(t2);
      supabase.removeChannel(channel);
    };
  }, [joined, code]);

  useEffect(() => {
    if (!joined) return;
    const ch = supabase.channel("presence-" + code, {
      config: { presence: { key: participantKey } },
    });
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") ch.track({ role: "participant" });
    });
    return () => {
      supabase.removeChannel(ch);
    };
  }, [joined, code, participantKey]);
    const remaining =
    activity && activity.opened_at && activity.status === "open" && activity.duration_sec !== 0
      ? Math.max(0, Math.round((new Date(activity.opened_at).getTime() + (activity.duration_sec || 30) * 1000 - now) / 1000))
      : null;
  const locked = !activity || activity.status === "closed" || (activity.duration_sec !== 0 && remaining === 0);

  const vote = async (option) => { setPicked([option.id]);
    if (answered || locked) return;
    const { error: err } = await supabase.from("responses").upsert(
            { activity_id: activity.id, option_id: option.id, participant_key: participantKey, nickname: nickname || null, team: team },
      { onConflict: "activity_id,participant_key" }
    );
    if (err) {
      setError("Envoi impossible : " + err.message);
      return;
    }
    setAnswered(true); localStorage.setItem("interacto_rep_" + activity.id, "1");
  };

  const togglePick = (o) => {
    if (answered || locked) return;
    buzz(15);
    okFlash("Choix enregistre \u2713");
    setPicked((p) => (p.includes(o.id) ? p.filter((x) => x !== o.id) : [...p, o.id]));
  };

  useEffect(() => {
    setShuffled([]);
  }, [activity?.id]);

  useEffect(() => {
    if ((activity?.kind === "rank" || activity?.kind === "quiz" || activity?.kind === "poll") && options.length && !shuffled.length) {
      setShuffled([...options].sort(() => Math.random() - 0.5));
    }
  }, [activity?.kind, options, shuffled.length]);

  const [prog, setProg] = useState(null); useEffect(() => { if (!pres?.id || !activity?.id) return; let alive = true; (async () => { const { data: as } = await supabase.from("activities").select("id").eq("presentation_id", pres.id).order("position"); if (!alive || !as) return; const i = as.findIndex((a) => a.id === activity.id); if (alive) setProg({ i: i + 1, n: as.length }); })(); return () => { alive = false; }; }, [pres?.id, activity?.id]);
  const [verdict, setVerdict] = useState(null); useEffect(() => { if (!answered || activity?.kind !== "quiz") { setVerdict(null); return; } const check = async () => { const { data: a } = await supabase.from("activities").select("multi, correct_id, status, revealed").eq("id", activity.id).single(); if (!a || a.status !== "closed" || !a.revealed) { return; } const { data: os } = await supabase.from("options").select("id, is_correct").eq("activity_id", activity.id); const cs = new Set((os ?? []).filter((o) => o.is_correct).map((o) => o.id)); const { data: rrs } = await supabase.from("responses").select("option_id, option_ids").eq("participant_key", participantKey).eq("activity_id", activity.id).limit(1); const rr = (rrs ?? [])[0]; const mine = picked.length ? picked : (rr ? (rr.option_ids ?? (rr.option_id ? [rr.option_id] : [])) : []); const ok = a.multi ? (mine.length === cs.size && mine.every((x) => cs.has(x))) : (mine.length === 1 && (cs.has(mine[0]) || mine[0] === a.correct_id)); setVerdict(ok); }; setVerdict(null); check(); const t = setInterval(check, 2000); return () => clearInterval(t); }, [answered, activity?.id, activity?.kind]);
  const [goodIds, setGoodIds] = useState(null); useEffect(() => { if (activity?.kind !== "quiz") { setGoodIds(null); return; } const check = async () => { const { data: a } = await supabase.from("activities").select("multi, correct_id, status, revealed").eq("id", activity.id).single(); if (!a || a.status !== "closed" || !a.revealed) { setGoodIds(null); return; } const { data: os } = await supabase.from("options").select("id, is_correct").eq("activity_id", activity.id); const cs = new Set((os ?? []).filter((o) => o.is_correct).map((o) => o.id)); if (!a.multi && a.correct_id) cs.add(a.correct_id); setGoodIds(cs); }; check(); const t = setInterval(check, 2000); return () => clearInterval(t); }, [activity?.id, activity?.kind, activity?.status]);
  const [myRank, setMyRank] = useState(null); useEffect(() => { const check = async () => { if (!pres?.id || activity?.kind !== "quiz" || activity?.status !== "closed" || !activity?.revealed) { setMyRank(null); return; } const { data: as } = await supabase.from("activities").select("id, kind, multi, correct_id, status").eq("presentation_id", pres.id).eq("kind", "quiz").eq("status", "closed"); if (!as?.length) { setMyRank(null); return; } const ids = as.map((a) => a.id); const { data: os } = await supabase.from("options").select("id, activity_id, is_correct").in("activity_id", ids); const { data: rs } = await supabase.from("responses").select("*").in("activity_id", ids); const actById = new Map(as.map((a) => [a.id, a])); const seen = new Set(); const map = new Map(); (rs ?? []).forEach((r) => { const a = actById.get(r.activity_id); if (!a) return; const key = (r.nickname || r.participant_key) + "|" + r.activity_id; if (seen.has(key)) return; seen.add(key); const k = r.nickname || r.participant_key; const p = map.get(k) || { c: 0 }; let ok = false; if (a.multi) { const cs = new Set((os ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id)); ok = r.option_ids?.length === cs.size && r.option_ids.every((x) => cs.has(x)); } else { ok = r.option_id === a.correct_id; } if (ok) p.c++; map.set(k, p); }); const arr = [...map.entries()].map(([k, p]) => ({ k, c: p.c })).sort((x, y) => y.c - x.c); const idx = arr.findIndex((p) => p.k === (nickname || participantKey)); setMyRank(idx >= 0 ? { pos: idx + 1, pts: arr[idx].c, tot: arr.length } : null); }; check(); const t = setInterval(check, 5000); return () => clearInterval(t); }, [pres?.id, activity?.id, activity?.kind, activity?.status]);
  const [corrOn, setCorrOn] = useState(false); useEffect(() => { if (!answered || activity?.kind !== "rank") return; const check = async () => { const { data: a } = await supabase.from("activities").select("revealed").eq("id", activity.id).single(); setCorrOn(!!a?.revealed); }; check(); const t = setInterval(check, 2000); return () => clearInterval(t); }, [answered, activity?.id, activity?.kind]); const sendMulti = async () => {
    if (!picked.length || answered || locked) return;
    buzz(30);
    okFlash("Reponse envoyee \u2713");
    const { error: err } = await supabase.from("responses").upsert(
            { activity_id: activity.id, option_ids: picked, participant_key: participantKey, nickname: nickname || null, team: team },
      { onConflict: "activity_id,participant_key" }
    );
    if (err) {
      setError("Envoi impossible : " + err.message);
      return;
    }
    setAnswered(true); localStorage.setItem("interacto_rep_" + activity.id, "1");
  };

  const sendWord = async () => {
    const w = activity.kind === "open" ? word.trim() : word.trim().toLowerCase();
    if (!w || answered || locked) return;
    buzz(30);
    okFlash("Mot envoye \u2713");
    const { error: err } = await supabase.from("responses").upsert(
            { activity_id: activity.id, word: w, participant_key: participantKey, nickname: nickname || null, team: team },
      { onConflict: "activity_id,participant_key" }
    );
    if (err) {
      setError("Envoi impossible : " + err.message);
      return;
    }
    setAnswered(true); localStorage.setItem("interacto_rep_" + activity.id, "1");
    setWord("");
  };

  const sendRating = async (v) => {
    if (answered || locked) return; buzz(30); okFlash("Note envoyee \u2713");
    const { error: err } = await supabase.from("responses").upsert(
      { activity_id: activity.id, rating: v, participant_key: participantKey, nickname: nickname || null, team: team },
      { onConflict: "activity_id,participant_key" }
    );
    if (err) { setError("Envoi impossible : " + err.message); return; }
    setAnswered(true); localStorage.setItem("interacto_rep_" + activity.id, "1");
  };

  const react = async (emoji) => {
    if (!pres || !spamGuard()) return;
    buzz(30);
    okFlash("Reaction envoyee \u2713");
    await supabase.from("reactions").insert({ presentation_id: pres.id, emoji });
  };

  if (!joined) {
    return (
      <div className="wrap center">
        <div className="card narrow">
          <h1>Rejoindre</h1>
          <p className="muted small">Session {code}</p>
          <p className="ver">1.2 T20net</p>
          {nickname && (
            <p className="muted small">Ravi de vous revoir, <b>{nickname}</b> ! {/* REVOIR123 */}
              <span style={{ textDecoration: "underline", cursor: "pointer", marginLeft: "6px" }} onClick={() => { localStorage.removeItem("interacto_name"); setNickname(""); }}>changer de pseudo</span>
            </p>
          )}
          <input
            className="input"
            placeholder="Votre pseudo (facultatif)"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
          <button
            className="btn primary full"
            onClick={() => {
              localStorage.setItem("interacto_name", nickname);
              setJoined(true);
            }}
          >
            Rejoindre
          </button>
          {error && <p className="error">{error}</p>}
          {flash && <p className="small" style={{ color: "#22c55e", fontWeight: 800, textAlign: "center", margin: "4px 0" }}>{flash}</p>}
        </div>
      </div>
    );
  }

  if (joined && pres?.teams > 0 && !team) {
    return (
      <div className="wrap center">
        <div className="card narrow">
          <h1>Choisissez votre equipe</h1>
          <p className="muted">Session {code}</p>
          <div className="row gap wrap" style={{ justifyContent: "center" }}>
            {Array.from({ length: pres.teams }, (_, i) => i + 1).map((t) => (
              <button key={t} className="btn slim" style={{ background: TCOLP[t - 1], color: "#fff", fontSize: "20px", padding: "16px 24px", borderRadius: "14px" }} onClick={() => { localStorage.setItem("interacto_team_" + code, String(t)); setTeam(t); }}>
                Equipe {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={"wrap mobile theme-" + (pres?.theme || "classique") + (plight ? " plight" : "")}>
      {plight && (<style>{`.wrap.mobile.plight{background:#eef2f8!important;color:#16233c!important}.wrap.mobile.plight .card{background:#ffffff!important;color:#16233c!important;border-color:#d7deeb!important}.wrap.mobile.plight h1,.wrap.mobile.plight h2,.wrap.mobile.plight h3,.wrap.mobile.plight b{color:#101a30!important}.wrap.mobile.plight .muted{color:#5b6a85!important}.wrap.mobile.plight .input{background:#ffffff!important;color:#16233c!important;border-color:#c4cede!important}.wrap.mobile.plight .btn{background:#e6ebf4!important;color:#16233c!important}.wrap.mobile.plight .btn.primary{background:#2563eb!important;color:#ffffff!important}.wrap.mobile.plight .timer{color:#c2410c!important}`}</style>)}
      <button className="btn slim" style={{ position: "fixed", top: 8, right: 8, zIndex: 40 }} onClick={() => { const v = !plight; setPlight(v); localStorage.setItem("interacto_plight", v ? "light" : "dark"); }}>{plight ? "Nuit" : "Jour"}</button>
      {offline && <div className="offbanner">Connexion perdue - tentative de reconnexion en cours...</div>}
      {presPaused ? <div style={{ background: "#f59e0b", color: "#111", padding: "8px 12px", borderRadius: "8px", textAlign: "center", fontWeight: "700" }}>Pause de l animateur</div> : null}
      <p className="muted small">
        {code.slice(0, 3)} {code.slice(3)} {nickname ? "- " + nickname : ""} {team ? <span style={{ color: TCOLP[team - 1], fontWeight: 800 }}>[Equipe {team}]</span> : null}
      </p>
      {error && <p className="error">{error}</p>}
      {flash && <p className="small" style={{ color: "#22c55e", fontWeight: 800, textAlign: "center", margin: "4px 0" }}>{flash}</p>}

      {ended && (
        <div>
          <p className="muted big">Seance terminee !</p>
          <p className="muted">Merci d'avoir participe, {nickname || "cher participant"}.</p>
          {score && (
            <p className="muted">Votre score : {score.correct} / {score.total}</p>
          )}
          <button className="btn" style={{ marginTop: "10px" }} onClick={() => exportMyPDF()}>Mon rapport (PDF)</button>
        </div>
      )}
      {!activity && !ended && (
        <div>
          {pres?.title && <p className="muted small">{pres.title}</p>}
          <p className="muted big waiting">En attente du présentateur...</p>
          {team && <p style={{ color: TCOLP[team - 1], fontWeight: 800, fontSize: "20px" }}>Equipe {team}</p>}
        </div>
      )}

      {prog && prog.n > 0 && (<p className="muted small">Question {prog.i} / {prog.n}</p>)}
      {activity && !ended && (
        <>
          {activity.category && (
            <p className="muted small">Catégorie : {activity.category}</p>
          )}
          <h2>{activity.question}{activity.multi ? " (plusieurs réponses)" : ""}</h2>
          {activity.image_url && <img src={activity.image_url} className="qimg" alt="" />}
          {/* TIMER118 */}
          {remaining !== null && (
            <p className={"timer" + (remaining <= 5 ? " hot" : "")}>{remaining}s</p>
          )}
          {activity.explanation && (answered || (activity.status === "closed" && activity.revealed)) && (
            <p className="expl">{activity.explanation}</p>
          )}
          {activity.status === "closed" ? (
              <>{answered && verdict === true && (<p className="ok-msg" style={{ fontSize: "20px" }}>Bonne reponse !</p>)}{answered && verdict === false && (<p className="error" style={{ fontSize: "20px" }}>Mauvaise reponse</p>)}<p className="muted big waiting">Question verrouillee par l animateur</p>{goodIds && (<p className="ok-msg">Bonne(s) reponse(s) : {[...options].filter((o) => goodIds.has(o.id)).map((o) => o.label).join(" | ")}</p>)}{myRank && (<p className="muted">Vous etes {myRank.pos}{myRank.pos === 1 ? "er" : "e"} avec {myRank.pts} point{myRank.pts > 1 ? "s" : ""} ({myRank.tot} classe(s))</p>)}</>
          ) : activity.kind === "rating" ? (
            answered ? (
              <p className="ok-msg">Vote envoye !</p>
            ) : (
              <div className="row gap wrap" style={{ justifyContent: "center" }}>
                {[1, 2, 3, 4, 5].map((v) => (
                  <button key={v} className="btn slim" style={{ fontSize: "22px", padding: "16px 22px" }} onClick={() => sendRating(v)}>
                    {v}
                  </button>
                ))}
              </div>
            )
          ) : activity.kind === "open" ? (
            answered ? (
              <p className="ok-msg">Reponse envoyee !</p>
            ) : (
              <div>
                <textarea
                  className="input"
                  rows="3"
                  maxLength="140"
                  placeholder="Votre reponse..."
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                ></textarea>
                <button className="btn primary full" onClick={sendWord}>Envoyer</button>
              </div>
            )
          ) : activity.kind === "cloud" ? (
            answered ? (
              <>
                <p className="ok-msg">Mot envoyé !</p>
                {activity.revealed ? (
                  <div className="cloud mini">
                    {(() => {
                      const c = {};
                      words.forEach((w) => {
                        c[w] = (c[w] ?? 0) + 1;
                      });
                      return Object.entries(c).map(([w, n]) => (
                        <span key={w} style={{ fontSize: 0.8 + n * 0.2 + "rem" }}>{w} </span>
                      ));
                    })()}
                  </div>
                ) : (
                  <p className="muted small">Le nuage sera affiche par l animateur au moment du devoilement.</p>
                )}
              </>
            ) : (
              <div className="row gap">
                <input
                  className="input"
                  placeholder="Votre mot..."
                  maxLength="25"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                />
                <button className="btn primary" onClick={sendWord}>Envoyer</button>
              </div>
            )
          ) : (
            <>
              {answered ? (
                <div><p className="ok-msg">Réponse envoyée !</p>{activity.kind === "rank" && corrOn && <p className="muted">Ordre correct : {[...options].sort((a, b) => a.position - b.position).map((o, i) => (i + 1) + ". " + o.label).join(" | ")}</p>}</div>
              ) : activity.kind === "rank" ? (
                <>
                  {(shuffled.length ? shuffled : options).map((o) => (
                    <button
                      key={o.id}
                      className={"option" + (picked.includes(o.id) ? " picked" : "")} style={goodIds && goodIds.has(o.id) ? { borderColor: "#22c55e", background: "rgba(34,197,94,0.15)", fontWeight: 800 } : undefined}
                      disabled={locked}
                      onClick={() => togglePick(o)}
                    >
                      {picked.includes(o.id) ? picked.indexOf(o.id) + 1 + ". " : ""}{o.label}
                    </button>
                  ))}
                  <button
                    className="btn primary full"
                    disabled={picked.length !== options.length || locked}
                    onClick={sendMulti}
                  >
                    Valider ({picked.length}/{options.length})
                  </button>
                </>
              ) : activity.multi ? (
                <>
                  {/* SHUF119 */}{(shuffled.length ? shuffled : options).map((o, i) => (
                    <button
                      key={o.id}
                      className={"option" + (picked.includes(o.id) ? " picked" : "")} style={goodIds && goodIds.has(o.id) ? { borderColor: "#22c55e", background: "rgba(34,197,94,0.15)", fontWeight: 800 } : undefined}
                      disabled={locked}
                      onClick={() => togglePick(o)}
                    >
                      {String.fromCharCode(65 + i)}. {o.label}{goodIds && goodIds.has(o.id) ? " - BONNE REPONSE" : ""}
                    </button>
                  ))}
                  <button
                    className="btn primary full"
                    disabled={!picked.length || locked}
                    onClick={sendMulti}
                  >
                    Valider ({picked.length})
                  </button>
                </>
              ) : (
                (shuffled.length ? shuffled : options).map((o, i) => (
                  <button
                    key={o.id}
                    className="option" style={goodIds && goodIds.has(o.id) ? { borderColor: "#22c55e", background: "rgba(34,197,94,0.15)", fontWeight: 800 } : undefined}
                    disabled={locked}
                    onClick={() => vote(o)}
                  >
                    {String.fromCharCode(65 + i)}. {o.label}{goodIds && goodIds.has(o.id) ? " - BONNE REPONSE" : ""}
                  </button>
                ))
              )}
            </>
          )}
        </>
      )}

      {!ended && pres && pres.allow_questions !== false && (
        <div className="card narrow" style={{ marginTop: "14px", textAlign: "left" }}>
          <h3 style={{ cursor: "pointer" }} onClick={() => setQToggle(!qToggle)}>
            Poser une question {qToggle ? "▾" : "▸"}
          </h3>
          {qToggle && (
            <>
              <div className="row gap">
                <input className="input" placeholder="Votre question..." maxLength="140" value={myQ} onChange={(e) => setMyQ(e.target.value)} />
                <button className="btn primary" onClick={sendQ}>Envoyer</button>
              </div>
              {qSent && <p className="ok-msg">Question envoyee !</p>}
              <div style={{ marginTop: "10px" }}>
                {myQs.map((q) => (
                  <div key={q.id} className="row gap" style={{ alignItems: "center", marginBottom: "6px", borderLeft: "4px solid " + pcol(q.nickname || "?"), paddingLeft: "10px" }}>
                    <button className="btn slim" onClick={() => upvoteQ(q)}>▲ {q.votes ?? 0}</button>
                    <span style={{ flex: 1, opacity: q.answered ? 0.5 : 1, textDecoration: q.answered ? "line-through" : "none" }}>{q.body}{q.nickname ? <span className="small" style={{ color: pcol(q.nickname), fontWeight: 700 }}> - {q.nickname}</span> : null}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      <div className="reaction-bar">
        {REACTIONS.map((e) => (
          <button key={e} className="reaction" onClick={() => react(e)}>{e}</button>
        ))}
      </div>
    </div>
  );
}
