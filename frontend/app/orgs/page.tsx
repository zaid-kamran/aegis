"use client";
import { useEffect, useState } from "react";
import { api, Org, Member, Invite, Agent, Me, Team, Project } from "@/lib/api";

export default function OrgsPage() {
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string>("");
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [agentName, setAgentName] = useState("");
  const [teamName, setTeamName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [err, setErr] = useState("");
  const [me, setMe] = useState<Me | null>(null);

  async function loadOrgs() {
    try {
      const o = await api.orgs();
      setOrgs(o);
      setErr("");
      if (o[0] && !selected) setSelected(o[0].id);
    } catch (e: any) { setErr(e.message); }
  }

  useEffect(() => {
    api.me().then(setMe).catch(() => {});
    loadOrgs();
  }, []);

  async function loadDetail(id: string) {
    setSelected(id);
    try { setMembers(await api.members(id)); } catch { /* ignore */ }
    try { setInvites(await api.invites(id)); } catch { setInvites([]); }
    try { setAgents(await api.orgAgents(id)); } catch { setAgents([]); }
    try { setTeams(await api.orgTeams(id)); } catch { setTeams([]); }
    try { setProjects(await api.orgProjects(id)); } catch { setProjects([]); }
  }

  useEffect(() => { if (selected) loadDetail(selected); }, [selected]);

  async function addOrg() {
    if (!name) return;
    try { await api.addOrg(name); setName(""); await loadOrgs(); }
    catch (e: any) { setErr(e.message); }
  }
  async function sendInvite() {
    if (!inviteEmail || !selected) return;
    try { await api.invite({ org_id: selected, email: inviteEmail, role: inviteRole }); setInviteEmail(""); await loadDetail(selected); }
    catch (e: any) { setErr(e.message); }
  }
  async function addAgent() {
    if (!agentName || !selected) return;
    try { await api.addOrgAgent(selected, agentName); setAgentName(""); await loadDetail(selected); }
    catch (e: any) { setErr(e.message); }
  }
  async function delAgent(id: string) {
    if (!selected) return;
    setErr("");
    setAgents((prev) => prev.filter((a) => a.id !== id));
    try { await api.deleteOrgAgent(selected, id); }
    catch (e: any) { if (!String(e.message).toLowerCase().includes("not found")) setErr(e.message); }
    await loadDetail(selected);
  }
  async function addTeam() {
    if (!teamName || !selected) return;
    try { await api.addOrgTeam(selected, teamName); setTeamName(""); await loadDetail(selected); }
    catch (e: any) { setErr(e.message); }
  }
  async function delTeam(id: string) {
    if (!selected) return;
    setErr("");
    setTeams((prev) => prev.filter((t) => t.id !== id));
    try { await api.deleteOrgTeam(selected, id); }
    catch (e: any) { if (!String(e.message).toLowerCase().includes("not found")) setErr(e.message); }
    await loadDetail(selected);
  }
  async function addProject() {
    if (!projectName || !selected) return;
    try { await api.addOrgProject(selected, projectName); setProjectName(""); await loadDetail(selected); }
    catch (e: any) { setErr(e.message); }
  }
  async function delProject(id: string) {
    if (!selected) return;
    setErr("");
    setProjects((prev) => prev.filter((p) => p.id !== id));
    try { await api.deleteOrgProject(selected, id); }
    catch (e: any) { if (!String(e.message).toLowerCase().includes("not found")) setErr(e.message); }
    await loadDetail(selected);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
        <div>
          <h1>Organisations</h1>
          {me && (
            <p className="muted" style={{ margin: 0 }}>
              Signed in as <b style={{ color: "var(--text)" }}>{me.email}</b> —{" "}
              <a href="/">switch account</a>
            </p>
          )}
        </div>
      </div>

      {err && <div className="error-box">{err} <a href="/">Account</a></div>}

      <div className="card">
        <div className="row">
          <input placeholder="New organisation name" value={name} onChange={(e) => setName(e.target.value)} />
          <button onClick={addOrg} disabled={!name}>Create organisation</button>
        </div>
      </div>

      {orgs.length === 0 && !err && <p className="muted">No organisations yet.</p>}

      {orgs.map((o) => (
        <div key={o.id} onClick={() => loadDetail(o.id)}
          className={"card clickable" + (selected === o.id ? " selected" : "")}
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b>{o.name}</b>
          <span className={`badge ${o.role}`}>{o.role}</span>
        </div>
      ))}

      {selected && (
        <div style={{ marginTop: 24 }}>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Members</h2>
            {members.map((m) => (
              <div key={m.user_id} className="list-item">
                <div>
                  <div>{m.email}</div>
                  {m.display_name && <div className="muted" style={{ fontSize: 12 }}>{m.display_name}</div>}
                </div>
                <span className={`badge ${m.role}`}>{m.role}</span>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Invites</h2>
            <div className="row" style={{ marginBottom: 10 }}>
              <input placeholder="Email to invite" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
              <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} style={{ maxWidth: 120 }}>
                <option value="admin">admin</option>
                <option value="member">member</option>
                <option value="viewer">viewer</option>
              </select>
              <button onClick={sendInvite} disabled={!inviteEmail}>Invite</button>
            </div>
            {invites.length === 0 && <p className="muted" style={{ margin: 0 }}>No invites yet. (Only admins/owners can view invites.)</p>}
            {invites.map((i) => (
              <div key={i.id} className="list-item">
                <div>
                  <div>{i.email} <span className={`badge ${i.role}`}>{i.role}</span></div>
                  <div className="token" style={{ marginTop: 4 }}>{i.token}</div>
                </div>
                <span className={`badge ${i.accepted_at ? "approved" : "pending"}`}>
                  {i.accepted_at ? "accepted" : "pending"}
                </span>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Teams</h2>
            <div className="row" style={{ marginBottom: 10 }}>
              <input placeholder="Team name" value={teamName} onChange={(e) => setTeamName(e.target.value)} />
              <button onClick={addTeam} disabled={!teamName}>Create</button>
            </div>
            {teams.length === 0 && <p className="muted" style={{ margin: 0 }}>No teams yet.</p>}
            {teams.map((t) => (
              <div key={t.id} className="list-item">
                <b>{t.name}</b>
                <button className="danger" onClick={() => delTeam(t.id)}>Delete</button>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Projects</h2>
            <div className="row" style={{ marginBottom: 10 }}>
              <input placeholder="Project name" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
              <button onClick={addProject} disabled={!projectName}>Create</button>
            </div>
            {projects.length === 0 && <p className="muted" style={{ margin: 0 }}>No projects yet.</p>}
            {projects.map((p) => (
              <div key={p.id} className="list-item">
                <b>{p.name}</b>
                <button className="danger" onClick={() => delProject(p.id)}>Delete</button>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Org agents</h2>
            <div className="row" style={{ marginBottom: 10 }}>
              <input placeholder="Agent name" value={agentName} onChange={(e) => setAgentName(e.target.value)} />
              <button onClick={addAgent} disabled={!agentName}>Create</button>
            </div>
            {agents.length === 0 && <p className="muted" style={{ margin: 0 }}>No org agents yet.</p>}
            {agents.map((a) => (
              <div key={a.id} className="list-item">
                <div>
                  <b>{a.name}</b>
                  <div className="muted" style={{ fontSize: 12 }}>ID: {a.id.slice(0, 8)}…</div>
                </div>
                <button className="danger" onClick={() => delAgent(a.id)}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
