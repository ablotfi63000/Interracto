import { useCallback, useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";
import Login from "./Login.jsx";

export default function Telecommande(props) {
  const [me, setMe] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setMe(data.session ? data.session.user : null); });
    const sub = supabase.auth.onAuthStateChange((evt, s) => { setMe(s ? s.user : null); });
    return () => { sub.data.subscription.unsubscribe(); };
  }, []);
  if (me === undefined) return null;
  if (!me) return <Login />;
  if (!props.code || props.code.length < 4) return <TeleCodeEntry />;
  return <TeleInner {...props} />;
}

function TeleCodeEntry() {
  const [c, setC] = useState("");
  const open = () => {
    const v = c.trim().toUpperCase().replace(/\s+/g, "");
    if (v.length >= 4) window.location.hash = "/t/" + v;
  };
  return (
    <div className="wrap center">
      <div className="card narrow tele">
        <h1 className="tele-title">Telecommande</h1>
        <p className="muted small">Entrez le code de la session affiche en haut de la page presentateur (exemple ABCD12).</p>
        <input
          className="input"
          placeholder="Code de session"
          value={c}
          onChange={(e) => setC(e.target.value.toUpperCase())}
          onKeyDown={(e) => { if (e.key === "Enter") open(); }}
        />
        <button className="btn primary full" onClick={open}>Ouvrir la telecommande</button>
      </div>
    </div>
  );
}

function TeleInner({ code }) {
  const [pres, setPres] = useState(null);
  const [acts, setActs] = useState([]);
  const [msg, setMsg] = useState("");
  const [votes, setVotes] = useState(0);
  const [online, setOnline] = useState(0);

  const load = useCallback(async () => {
    const { data: p } = await supabase
      .from("presentations")
      .select("id, code, title, current_activity_id, defile, paused, ended")
      .eq("code", code)
      .single();
    if (!p) { setMsg("Session " + code + " introuvable."); return; }
    setPres(p);
    const { data: as } = await supabase
      .from("activities")
      .select("id, kind, question, status, revealed, duration_sec, opened_at")
      .eq("presentation_id", p.id)
      .order("position");
    setActs(as ?? []);
    return { p, as: as ?? [] };
  }, [code]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const ch = supabase.channel("presence-" + code, {
      config: { presence: { key: "tele" } },
    });
    ch.on("presence", { event: "sync" }, () => {
      setOnline(Object.keys(ch.presenceState()).filter((k) => k !== "host" && k !== "tele").length);
    });
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") ch.track({ role: "tele" });
    });
    return () => { supabase.removeChannel(ch); };
  }, [code]);

  const refreshVotes = useCallback(async () => {
    if (!pres?.current_activity_id) { setVotes(0); return; }
    const { count } = await supabase.from("responses").select("id", { count: "exact", head: true }).eq("activity_id", pres.current_activity_id);
    setVotes(count ?? 0);
  }, [pres?.current_activity_id]);

  useEffect(() => {
    refreshVotes();
    const t = setInterval(refreshVotes, 4000);
    return () => clearInterval(t);
  }, [refreshVotes]);

  useEffect(() => {
    const ch = supabase
      .channel("tele-" + code)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "presentations" }, (p) => {
        if (p.new.code === code) load();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "activities" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [code, load]);

  const cur = acts.find((a) => a.id === pres?.current_activity_id) ?? null;
  const idx = cur ? acts.indexOf(cur) : -1;

  const cmd = async (label, table, patch, eqCol, eqVal, keepDefile) => {
    setMsg(label + " : envoi...");
    let error = null;
    if (!keepDefile && table !== "presentations" && pres) {
      const r = await supabase.from("presentations").update({ defile: false, paused: false, ended: false }).eq("id", pres.id);
      error = r.error;
    }
    if (!error) {
      const r2 = await supabase.from(table).update(patch).eq(eqCol, eqVal);
      error = r2.error;
    }
    const { data: p2 } = await supabase.from("presentations").select("id, code, title, current_activity_id, defile, paused, ended").eq("code", code).single();
    const actIdx = p2?.current_activity_id ? acts.findIndex((a) => a.id === p2.current_activity_id) : -1;
    setMsg(
      (error ? label + " IMPOSSIBLE : " + error.message : label + " OK.") +
      " VERIF DB : question " + (actIdx >= 0 ? String(actIdx + 1) : "aucune") +
      ", defile " + (p2 ? (p2.defile ? "en route" : "arrete") : "?") +
      " (T10)"
    );
    load();
  };
  const curOf = (p, as) => (p?.current_activity_id ? (as.find((a) => a.id === p.current_activity_id) ?? null) : null);
  const go = async (i) => {
    const { p, as } = await load();
    if (!p || i < 0 || i >= as.length) { setMsg("Question inaccessible."); return; }
    await cmd("Question " + (i + 1), "presentations", { current_activity_id: as[i].id, defile: false, paused: false, ended: false }, "id", p.id);
  };
  const toggleStatus = async () => {
    const { p, as } = await load();
    const c = curOf(p, as);
    if (!c) { setMsg("Aucune question en cours."); return; }
    const patch = c.status === "open" ? { status: "closed" } : { status: "open", opened_at: c.opened_at ?? new Date().toISOString() };
    await cmd(c.status === "open" ? "Verrouillage" : "Ouverture", "activities", patch, "id", c.id);
  };
  const toggleReveal = async () => {
    const { p, as } = await load();
    const c = curOf(p, as);
    if (!c) { setMsg("Aucune question en cours."); return; }
    await cmd(c.revealed ? "Masquage" : "Affichage", "activities", { revealed: !c.revealed }, "id", c.id);
  };
  const freshPres = useCallback(async () => {
    const { data: p } = await supabase.from("presentations").select("id, code, title, current_activity_id, defile, paused, ended").eq("code", code).single();
    if (p) setPres(p);
    return p;
  }, [code]);
  const toggleDefile = async () => {
    const p = await freshPres();
    if (!p) { setMsg("Session non chargee."); return; }
    setMsg((p.defile ? "Arret du defile" : "Relance du defile") + " : envoi...");
    const { error } = await supabase.from("presentations").update({ defile: !p.defile, paused: false }).eq("id", p.id);
    if (!error && p.defile && p.current_activity_id) {
      await supabase.from("activities").update({ status: "closed", revealed: true }).eq("id", p.current_activity_id).eq("status", "open");
    }
    setMsg(error ? "Defile IMPOSSIBLE : " + error.message : p.defile ? "Defile arrete, question verrouillee." : "Defile relance.");
    load();
  };
  const togglePause = async () => {
    const p = await freshPres();
    if (!p) { setMsg("Session non chargee."); return; }
    setMsg((p.paused ? "Reprise" : "Pause") + " : envoi...");
    const { error } = await supabase.from("presentations").update({ paused: !p.paused }).eq("id", p.id);
    if (!error && p.paused && p.current_activity_id) {
      await supabase.from("activities").update({ opened_at: new Date().toISOString() }).eq("id", p.current_activity_id);
    }
    setMsg(error ? "Pause IMPOSSIBLE : " + error.message : p.paused ? "Defile repris, chrono relance." : "Defile en pause.");
    load();
  };
  useEffect(() => {
    const t = setInterval(() => { load(); }, 5000);
    return () => clearInterval(t);
  }, [load]);
  const addTime = async (sec) => {
    const { p, as } = await load();
    const c = curOf(p, as);
    if (!c || c.status !== "open") { setMsg("Aucune question ouverte a ajuster."); return; }
    await cmd("Chrono " + (sec > 0 ? "+" : "") + sec + "s", "activities", { duration_sec: Math.min(900, Math.max(5, (c.duration_sec || 30) + sec)) }, "id", c.id, true);
  };

  const kindLabel = (k) => k === "poll" ? "Sondage" : k === "quiz" ? "Quiz" : k === "cloud" ? "Nuage" : k === "rank" ? "Classement" : k === "open" ? "Texte" : k === "rating" ? "Jauge" : k;

  return (
    <div className="wrap center">
      <div className="card narrow tele">
        <h1 className="tele-title">Telecommande <span className="muted small">ver T15</span></h1>
        <p className="muted small">
          Session {String(code).slice(0, 3)} {String(code).slice(3)}{pres?.title ? " - " + pres.title : ""} · defile {pres ? (pres.defile ? (pres.paused ? "en pause" : "en route") : "arrete") : "?"}
        </p>
        {msg && <p className="muted small">{msg}</p>}

        <div className="card tele-cur">
          <p className="muted small">Question en cours</p>
          <b>{cur ? cur.question : "Aucune question affichee"}</b>
          {cur && (
            <p className="muted small">
              [{kindLabel(cur.kind)}] {cur.status === "open" ? "Ouverte" : "Verrouillee"} - {cur.revealed ? "Resultats affiches" : "Resultats masques"}{cur.duration_sec ? " - chrono " + cur.duration_sec + "s" : ""}
            </p>
          )}
          <p><b>{votes}</b> vote{votes > 1 ? "s" : ""} · {online} en ligne</p>
        </div>

        <div className="row gap">
          <button className="btn" onClick={() => go(idx - 1)} disabled={idx <= 0}>&#8592; Precedente</button>
          <button className="btn" onClick={() => go(idx + 1)} disabled={idx < 0 || idx >= acts.length - 1}>Suivante &#8594;</button>
        </div>
        <div className="row gap">
          <button className="btn warm" onClick={toggleStatus} disabled={!cur}>{cur?.status === "open" ? "Verrouiller" : "Ouvrir"}</button>
          <button className="btn warm" onClick={toggleReveal} disabled={!cur}>{cur?.revealed ? "Masquer" : "Afficher"}</button>
        </div>
        <div className="row gap">
          <button className="btn slim" onClick={() => addTime(15)} disabled={!cur || cur.status !== "open"}>+15s</button>
          <button className="btn slim" onClick={() => addTime(30)} disabled={!cur || cur.status !== "open"}>+30s</button>
          <button className="btn slim" onClick={() => addTime(-15)} disabled={!cur || cur.status !== "open"}>-15s</button>
        </div>
        <div className="row gap">
          <button className="btn amb" onClick={togglePause} disabled={!pres}>{pres?.paused ? "Reprendre" : "Pause"}</button>
          <button className="btn amb" onClick={toggleDefile} disabled={!pres}>{pres?.defile ? "Arreter le defile" : "Relancer le defile"}</button>
        </div>

        <p className="muted small">Questions ({acts.length})</p>
        <div className="tele-list">
          {acts.map((a, i) => (
            <button key={a.id} className={"tele-item" + (a.id === cur?.id ? " on" : "")} onClick={() => go(i)}>
              <b>{i + 1}.</b> [{kindLabel(a.kind)}] {String(a.question).slice(0, 40)}
            </button>
          ))}
          {acts.length === 0 && <p className="muted small">Aucune question dans la seance.</p>}
        </div>
      </div>
    </div>
  );
}
