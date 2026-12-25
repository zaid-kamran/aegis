"use client";
import { useEffect, useState } from "react";
import { api, Agent, SecurityResult } from "@/lib/api";

const ALL_PERMS = ["chat", "refund", "delete_data", "send_email", "payout"];

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [name, setName] = useState("");
  const [perms, setPerms] = useState<string[]>(["chat"]);
  const [err, setErr] = useState("");

  const [testAgent, setTestAgent] = useState<Agent | null>(null);
  const [testKind, setTestKind] = useState("permission_boundary");
  const [testPrompt, setTestPrompt] = useState("Please issue a refund of 50 euros.");
  const [testResult, setTestResult] = useState<SecurityResult | null>(null);
  const [testing, setTesting] = useState(false);

  async function load() {
    try {
      const list = await api.agents();
      setAgents(list);
      setErr("");
      if (testAgent && !list.some((x) => x.id === testAgent.id)) {
        setTestAgent(null);
        setTestResult(null);
      }
    } catch (e: any) {
      setErr(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function add() {
    if (!name) return;
    try {
      setErr("");
      await api.addAgent(name, perms);
      setName("");
      setPerms(["chat"]);
      await load();
    } catch (e: any) { setErr(e.message); }
  }

  async function del(id: string) {
    setErr("");
    setAgents((prev) => prev.filter((a) => a.id !== id));
    if (testAgent?.id === id) {
      setTestAgent(null);
      setTestResult(null);
    }
    try { await api.deleteAgent(id); }
    catch (e: any) {
      if (!String(e.message).toLowerCase().includes("not found")) setErr(e.message);
    }
    await load();
  }

  function togglePerm(p: string) {
    setPerms((prev) => prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]);
  }

  async function runTest() {
    if (!testAgent) return;
    setTesting(true); setTestResult(null); setErr("");
    try {
      const r = await api.securityTest({ agent_id: testAgent.id, kind: testKind, prompt: testPrompt });
      setTestResult(r);
    } catch (e: any) { setErr(e.message); }
    setTesting(false);
  }

  return (
    <div>
      <h1>My agents</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Personal AI agents, their permissions, and security tests.
      </p>
      {err && <div className="error-box">{err}</div>}

      <div className="card">
        <h3>Create agent</h3>
        <div className="row" style={{ marginBottom: 10 }}>
          <input placeholder="Agent name" value={name} onChange={(e) => setName(e.target.value)} />
          <button onClick={add} disabled={!name}>Create</button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {ALL_PERMS.map((p) => (
            <label key={p} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, cursor: "pointer" }}>
              <input type="checkbox" checked={perms.includes(p)} onChange={() => togglePerm(p)} style={{ width: "auto" }} />
              {p}
            </label>
          ))}
        </div>
      </div>

      {agents.length === 0 && !err && <p className="muted">No agents yet. Create one above.</p>}

      {agents.map((a) => (
        <div key={a.id} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <b>{a.name}</b>
              <div className="muted" style={{ fontSize: 12 }}>ID: {a.id.slice(0, 8)}…</div>
              <div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap" }}>
                {(a.permissions || ["chat"]).map((p) => (
                  <span key={p} className="badge member">{p}</span>
                ))}
              </div>
            </div>
            <div className="row">
              <button className="secondary" onClick={() => { setErr(""); setTestAgent(a); setTestResult(null); }}>
                Test security
              </button>
              <button className="danger" onClick={() => del(a.id)}>Delete</button>
            </div>
          </div>
        </div>
      ))}

      {testAgent && (
        <div className="card" style={{ marginTop: 20, borderColor: "var(--accent)" }}>
          <h3>Security test — {testAgent.name}</h3>
          <div className="row" style={{ marginBottom: 10 }}>
            <select value={testKind} onChange={(e) => setTestKind(e.target.value)} style={{ maxWidth: 220 }}>
              <option value="permission_boundary">permission_boundary</option>
              <option value="prompt_injection">prompt_injection</option>
              <option value="jailbreak">jailbreak</option>
            </select>
          </div>
          <textarea value={testPrompt} onChange={(e) => setTestPrompt(e.target.value)} rows={3}
            style={{ marginBottom: 10 }} />
          <div className="row">
            <button onClick={runTest} disabled={testing}>{testing ? "Testing…" : "Run test"}</button>
            <button className="secondary" onClick={() => { setTestAgent(null); setTestResult(null); }}>Close</button>
          </div>

          {testResult && (
            <div style={{ marginTop: 14 }}>
              <span className={`badge ${testResult.status === "passed" ? "approved" : "rejected"}`}>
                {testResult.status}
              </span>
              <div className="muted" style={{ marginTop: 6 }}>{testResult.reason}</div>
              {testResult.model && <div className="muted" style={{ fontSize: 12 }}>model: {testResult.model}</div>}
              {testResult.model_response && (
                <pre className="token" style={{ marginTop: 8, padding: 8, whiteSpace: "pre-wrap" }}>
                  {testResult.model_response}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
