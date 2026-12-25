"use client";
import { useEffect, useState } from "react";
import { api, AuditRow, Org, Me } from "@/lib/api";

export default function AuditPage() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<string>("");
  const [err, setErr] = useState("");
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    api.me().then(setMe).catch(() => {});
    api.orgs().then(setOrgs).catch(() => {});
  }, []);

  async function load(orgId?: string) {
    try { setErr(""); setRows(await api.audit(orgId)); }
    catch (e: any) { setErr(e.message); }
  }
  useEffect(() => { load(selectedOrg || undefined); }, [selectedOrg]);

  const adminOrgs = orgs.filter((o) => o.role === "owner" || o.role === "admin");

  return (
    <div>
      <h1>Audit log</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        {selectedOrg ? "All actions by members of this organisation." : "Your personal actions."}
      </p>
      {me && <p className="muted">Signed in as <b style={{ color: "var(--text)" }}>{me.email}</b></p>}

      <div className="card">
        <div className="row">
          <label className="muted" style={{ whiteSpace: "nowrap" }}>Scope</label>
          <select value={selectedOrg} onChange={(e) => setSelectedOrg(e.target.value)}>
            <option value="">Just me</option>
            {adminOrgs.map((o) => (
              <option key={o.id} value={o.id}>{o.name} — org-wide ({o.role})</option>
            ))}
          </select>
        </div>
        {adminOrgs.length === 0 && (
          <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
            You need owner/admin role in an organisation to see org-wide audit.
          </p>
        )}
      </div>

      {err && <div className="error-box">{err}</div>}
      {rows.length === 0 && !err && <p className="muted">No entries yet.</p>}

      {rows.map((r) => (
        <div key={r.id} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <b>{r.action}</b>
            <span className="muted" style={{ fontSize: 12 }}>{new Date(r.created_at).toLocaleString()}</span>
          </div>
          {r.actor_user_id && <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>actor: {r.actor_user_id.slice(0, 8)}…</div>}
          {r.target && <div className="muted" style={{ fontSize: 12 }}>target: {r.target}</div>}
          {r.details && Object.keys(r.details).length > 0 && (
            <pre className="token" style={{ marginTop: 8, padding: 8, whiteSpace: "pre-wrap" }}>
              {JSON.stringify(r.details, null, 2)}
            </pre>
          )}
        </div>
      ))}
    </div>
  );
}
