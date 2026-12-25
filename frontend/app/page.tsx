"use client";
import { useEffect, useState } from "react";
import { api, Me } from "@/lib/api";

export default function Home() {
  const [me, setMe] = useState<Me | null>(null);
  const [checked, setChecked] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const [inviteMsg, setInviteMsg] = useState("");
  const [inviteErr, setInviteErr] = useState("");

  async function refresh() {
    try { setMe(await api.me()); } catch { setMe(null); }
    setChecked(true);
  }
  useEffect(() => { refresh(); }, []);

  async function submit() {
    setErr(""); setBusy(true);
    try {
      if (mode === "login") await api.login({ email, password });
      else await api.register({ email, password, display_name: displayName });
      await refresh();
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }

  async function logout() {
    await api.logout();
    setMe(null);
    setInviteMsg("");
    setInviteErr("");
  }

  async function accept() {
    setInviteMsg(""); setInviteErr("");
    try {
      const r = await api.acceptInvite(token);
      setInviteMsg(`Accepted! Joined organisation as ${r.role}.`);
      setToken("");
    } catch (e: any) { setInviteErr(e.message); }
  }

  if (!checked) return <p className="muted">Loading…</p>;

  if (me) {
    return (
      <div>
        <h1>Account</h1>
        <p className="muted" style={{ marginTop: 0 }}>
          Signed in as <b style={{ color: "var(--text)" }}>{me.email}</b>
          {me.display_name ? ` (${me.display_name})` : ""}
        </p>
        <button onClick={logout} className="secondary">Log out</button>

        <div className="card" style={{ marginTop: 28, maxWidth: 560 }}>
          <h3>Accept an invite</h3>
          <p className="muted" style={{ marginTop: 0 }}>
            Paste an invite token below. You must be signed in as the invited email.
          </p>
          <div className="row">
            <input placeholder="Invite token" value={token} onChange={(e) => setToken(e.target.value)} />
            <button onClick={accept} disabled={!token}>Accept</button>
          </div>

          {inviteMsg && (
            <div className="success-box" style={{ marginTop: 12, marginBottom: 0 }}>
              {inviteMsg}{" "}
              <a href="/orgs" style={{ marginLeft: 6 }}>Go to Organisations →</a>
            </div>
          )}

          {inviteErr && (
            <div className="error-box" style={{ marginTop: 12, marginBottom: 0 }}>
              <b>Can&apos;t accept this invite:</b> {inviteErr}
              <div className="muted" style={{ marginTop: 6 }}>
                If the invite is for a different email, click <b>Log out</b>, then sign in or register with the invited email.
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 360 }}>
      <h1>{mode === "login" ? "Log in" : "Create account"}</h1>
      <p className="muted" style={{ marginTop: 0 }}>AI agent security platform</p>
      <div className="card">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {mode === "register" && (
            <input placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          )}
          <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input placeholder="Password (min 8 chars)" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {err && <div className="error-box" style={{ marginBottom: 0 }}>{err}</div>}
          <button onClick={submit} disabled={busy || !email || !password}>
            {busy ? "…" : mode === "login" ? "Log in" : "Create account"}
          </button>
          <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setErr(""); }}
            className="secondary" style={{ background: "transparent", border: "none", color: "var(--accent)" }}>
            {mode === "login" ? "Need an account? Register" : "Already have an account? Log in"}
          </button>
        </div>
      </div>
    </div>
  );
}
