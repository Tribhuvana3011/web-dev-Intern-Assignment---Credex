"use client";
import { useEffect, useMemo, useState } from "react";
import type { Workload } from "@/lib/types";
import { MODEL_CATALOG } from "@/lib/catalog";
import { optimize } from "@/lib/cost-engine";

const starter: Workload = { name: "Customer support assistant", lines: [
  { id: "line-1", name: "Support replies", provider: "OpenAI", model: "gpt-4o", monthlyRequests: 100000, inputTokens: 1200, outputTokens: 400, cacheHitRate: 0.1 }
]};
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
export default function Optimizer() {
  const [workload, setWorkload] = useState<Workload>(starter);
  const [prompt, setPrompt] = useState("");
  const [intakeMessage, setIntakeMessage] = useState("");
  const [lead, setLead] = useState({ name: "", email: "", company: "" });
  const [status, setStatus] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const result = useMemo(() => { try { return optimize(workload); } catch { return null; } }, [workload]);
  useEffect(() => {
    const saved = localStorage.getItem("meterline-workload");
    if (saved) try { setWorkload(JSON.parse(saved)); } catch { /* ignore invalid local draft */ }
  }, []);
  useEffect(() => { localStorage.setItem("meterline-workload", JSON.stringify(workload)); }, [workload]);
  function update(patch: Partial<Workload["lines"][number]>) {
    setWorkload(w => ({ ...w, lines: w.lines.map((line, i) => i === 0 ? { ...line, ...patch } : line) }));
  }
  async function parsePrompt() {
    setIntakeMessage("Parsing workload…");
    const res = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
    const data = await res.json();
    if (!res.ok) { setIntakeMessage(data.error || "Could not parse workload."); return; }
    setWorkload(data.workload);
    setIntakeMessage(data.source === "ai" ? "AI-assisted intake complete. Review inferred values." : "Used deterministic fallback. Review and edit inferred values.");
  }
  async function createShare() {
    setStatus("Creating share link…");
    const res = await fetch("/api/share", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workload }) });
    const data = await res.json();
    if (!res.ok) { setStatus(data.error || "Unable to create share link."); return; }
    const url = `${location.origin}/share/${data.id}`;
    setShareUrl(url); setStatus("Share link created.");
    try { await navigator.clipboard.writeText(url); } catch { /* visible URL remains available */ }
  }
  async function submitLead(e: React.FormEvent) {
    e.preventDefault(); setStatus("Sending…");
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...lead, workload }) });
    const data = await res.json();
    setStatus(res.ok ? "Thanks — your request was saved." : (data.error || "Could not submit. Please retry."));
  }
  const line = workload.lines[0];
  const models = MODEL_CATALOG.filter(m => m.provider === line.provider);
  return <div className="shell">
    <nav><div className="brand"><span className="brandMark">M</span> meterline</div><span className="navTag">AI COST INTELLIGENCE</span></nav>
    <section className="hero"><p className="eyebrow">MODEL SPEND, MADE CLEAR</p><h1>Find the right model.<br/><em>Spend less on every token.</em></h1>
      <p className="subhead">Model your AI workload, compare estimated monthly spend, and uncover cost-saving opportunities without losing sight of quality.</p></section>
    <section className="panel intake"><div><p className="eyebrow">01 / DESCRIBE YOUR WORKLOAD</p><h2>Start with plain English</h2><p className="muted">Example: “100,000 requests per month, around 1,200 input tokens and 400 output tokens, using OpenAI.”</p></div>
      <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe your AI workload…" />
      <button onClick={parsePrompt} disabled={prompt.trim().length < 10}>Generate workload estimate <span>↗</span></button><small>{intakeMessage}</small></section>
    <div className="sectionHead"><div><p className="eyebrow">02 / CONFIGURE</p><h2>Your workload</h2></div><span className="pill">Draft autosaves in this browser</span></div>
    <section className="panel gridForm">
      <label>Workload name<input value={workload.name} onChange={e => setWorkload(w => ({ ...w, name: e.target.value }))}/></label>
      <label>Provider<select value={line.provider} onChange={e => { const p = e.target.value as typeof line.provider; const first = MODEL_CATALOG.find(m => m.provider === p)!; update({ provider: p, model: first.model }); }}>
        {["OpenAI","Anthropic","Google"].map(p => <option key={p}>{p}</option>)}</select></label>
      <label>Model<select value={line.model} onChange={e => update({ model: e.target.value })}>{models.map(m => <option key={m.model} value={m.model}>{m.model}</option>)}</select></label>
      <label>Requests / month<input type="number" min="1" value={line.monthlyRequests} onChange={e => update({ monthlyRequests: Math.max(1, Number(e.target.value)) })}/></label>
      <label>Input tokens / request<input type="number" min="1" value={line.inputTokens} onChange={e => update({ inputTokens: Math.max(1, Number(e.target.value)) })}/></label>
      <label>Output tokens / request<input type="number" min="1" value={line.outputTokens} onChange={e => update({ outputTokens: Math.max(1, Number(e.target.value)) })}/></label>
      <label>Cache hit rate <strong>{Math.round(line.cacheHitRate * 100)}%</strong><input type="range" min="0" max="0.95" step="0.05" value={line.cacheHitRate} onChange={e => update({ cacheHitRate: Number(e.target.value) })}/></label>
    </section>
    {result && <section className="results">
      <div className="resultCard primary"><p className="eyebrow">ESTIMATED MONTHLY SPEND</p><div className="bigNumber">{money(result.baselineTotal)}</div><p>Current model configuration</p></div>
      <div className="resultCard"><p className="eyebrow">OPTIMIZED ESTIMATE</p><div className="bigNumber">{money(result.optimizedTotal)}</div><p>Same quality tier, lower-cost option</p></div>
      <div className="resultCard"><p className="eyebrow">POTENTIAL MONTHLY SAVINGS</p><div className="bigNumber savings">{money(result.monthlySavings)}</div><p>{result.savingsPercent.toFixed(1)}% estimated reduction</p></div>
    </section>}
    {result && <section className="panel recommendation"><div><p className="eyebrow">03 / RECOMMENDATION</p><h2>Cost comparison</h2></div>
      <div className="comparison"><div><span>Current</span><strong>{result.baseline[0].provider} / {result.baseline[0].model}</strong><b>{money(result.baseline[0].monthlyCost)} / mo</b></div><div className="arrow">→</div><div><span>Suggested</span><strong>{result.recommendations[0].provider} / {result.recommendations[0].model}</strong><b>{money(result.recommendations[0].monthlyCost)} / mo</b></div></div>
      <ul>{result.assumptions.map(a => <li key={a}>{a}</li>)}</ul><button className="secondary" onClick={createShare}>Create shareable report ↗</button>{shareUrl && <p className="shareUrl"><a href={shareUrl}>{shareUrl}</a></p>}
    </section>}
    <section className="panel leadPanel"><p className="eyebrow">04 / NEXT STEP</p><h2>Get a workload review</h2><p className="muted">Leave your details and the current estimate will be included in the request.</p>
      <form onSubmit={submitLead}><input required minLength={2} placeholder="Your name" value={lead.name} onChange={e => setLead({ ...lead, name: e.target.value })}/><input required type="email" placeholder="Work email" value={lead.email} onChange={e => setLead({ ...lead, email: e.target.value })}/><input placeholder="Company (optional)" value={lead.company} onChange={e => setLead({ ...lead, company: e.target.value })}/><button type="submit">Request review ↗</button></form><small>{status}</small>
    </section>
    <footer><span>meterline © 2026</span><span>Estimates are directional, not a provider quote.</span></footer>
  </div>;
}