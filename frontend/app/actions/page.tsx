"use client";
import { useEffect, useState } from "react";
import { api, Action, Org, Me } from "@/lib/api";

export default function ActionsPage() {
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [selected, setSelected] = useState("");
  const [actions, setActions] = useState<Action[]>([]);
  const [kind, setKind] = useState("refund");
  const [amount, setAmount] = useState("50");
  const [err, setErr] = useState("");
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    api.me().then(setMe).catch(() => {});
    api.orgs().then((o) => {
      setOrgs(o);
      if (o[0]) setSelected(o[0].id);
    }).catch((e) => setErr(e.message));
  }, []);

  async function load(id: string) {
    try { setActions(await api.actions(id)); setErr(""); }
    catch (e: any) { setErr(e.message); }
  }
  useEffect(() => { if (selected) load(selected); }, [selected]);

  async function propose() {
    if (!selected) return;
    try {
      await api.proposeAction({ org_id: selected, kind, payload: { amount: Number(amount) || 0 } });
      await load(selected);
    } catch (e: any) { setErr(e.message); }
  }

  async function decide(id: string, status: "approved" | "rejected") {
    try { await api.decideAction(id, status); await load(selected); }
    catch (e: any) { setErr(e.message); }
  }

  const currentOrg = orgs.find((o) => o.id === selected);
  const isAdmin = currentOrg && (currentOrg.role === "owner" || currentOrg.role === "admin");

  return (
    <div>
      <h1>Approvals</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Agents propose sensitive actions. A human owner/admin must approve or reject.
      </p>
      {me && <p className="muted">Signed in as <b style={{ color: "var(--text)" }}>{me.email}</b></p>}
      {err && <div className="error-box">{err}</div>}

      <div className="card">
        <div className="row">
          <label className="muted" style={{ whiteSpace: "nowrap" }}>Organisation</label>
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            {orgs.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.role})</option>)}
          </select>
        </div>
        {orgs.length === 0 && <p className="muted" style={{ marginBottom: 0 }}>You are not in any organisation yet.</p>}
      </div>

      {selected && (
        <>
          <div className="card">
            <h3>Propose an action</h3>
            <div className="row">
              <select value={kind} onChange={(e) => setKind(e.target.value)} style={{ maxWidth: 160 }}>
                <option value="refund">refund</option>
                <option value="delete_data">delete_data</option>
                <option value="send_email">send_email</option>
                <option value="payout">payout</option>
              </select>
              <input placeholder="Amount / value" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <button onClick={propose}>Propose</button>
            </div>
            <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
              Any member can propose. Only owners/admins can approve or reject.
            </p>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Pending &amp; history</h2>
            {actions.length === 0 && <p className="muted" style={{ margin: 0 }}>No actions yet.</p>}
            {actions.map((a) => (
              <div key={a.id} className="list-item">
                <div>
                  <div>
                    <b>{a.kind}</b>{" "}
                    <span className="token">{JSON.stringify(a.payload)}</span>
                  </div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {new Date(a.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <span className={`badge ${a.status === "pending" ? "pending" : a.status === "approved" ? "approved" : "rejected"}`}>
                    {a.status}
                  </span>
                  {a.status === "pending" && isAdmin && (
                    <>
                      <button onClick={() => decide(a.id, "approved")}>Approve</button>
                      <button className="danger" onClick={() => decide(a.id, "rejected")}>Reject</button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {!isAdmin && actions.some((a) => a.status === "pending") && (
              <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
                You can see pending actions but need owner/admin role to decide.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
