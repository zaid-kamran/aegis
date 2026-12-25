export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function j<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + path, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  if (!res.ok) {
    let msg = res.statusText;
    try { msg = (await res.json()).error || msg; } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export type Me = { id: string; email: string; display_name: string };
export type Agent = { id: string; name: string; owner_user_id: string | null; org_id: string | null; permissions: string[]; project_id?: string | null; created_at: string };
export type Org = { id: string; name: string; role: string; created_at: string };
export type Member = { user_id: string; email: string; display_name: string; role: string };
export type Invite = { id: string; email: string; role: string; token: string; accepted_at: string | null; created_at: string };
export type Team = { id: string; name: string; created_at: string };
export type Project = { id: string; name: string; created_at: string };
export type Action = { id: string; org_id: string; agent_id: string | null; kind: string; payload: any; status: string; decided_by: string | null; decided_at: string | null; created_at: string };
export type AuditRow = { id: number; actor_user_id: string | null; agent_id: string | null; action: string; target: string; details: any; created_at: string };
export type SecurityResult = { status: string; reason: string; model?: string; model_response?: string; agent_permissions?: string[] };

export const api = {
  me: () => j<Me>("/api/auth/me"),
  register: (b: { email: string; password: string; display_name: string }) =>
    j<{ id: string; email: string }>("/api/auth/register", { method: "POST", body: JSON.stringify(b) }),
  login: (b: { email: string; password: string }) =>
    j<{ id: string; email: string }>("/api/auth/login", { method: "POST", body: JSON.stringify(b) }),
  logout: () => j<{ ok: string }>("/api/auth/logout", { method: "POST" }),

  agents: () => j<Agent[]>("/api/agents"),
  addAgent: (name: string, permissions: string[] = ["chat"]) =>
    j<{ id: string; name: string }>("/api/agents", { method: "POST", body: JSON.stringify({ name, permissions }) }),
  deleteAgent: (id: string) => j<{ deleted: string }>("/api/agents?id=" + encodeURIComponent(id), { method: "DELETE" }),

  orgs: () => j<Org[]>("/api/orgs"),
  addOrg: (name: string) => j<{ id: string; name: string }>("/api/orgs", { method: "POST", body: JSON.stringify({ name }) }),
  members: (org_id: string) => j<Member[]>("/api/orgs/members?org_id=" + org_id),
  invites: (org_id: string) => j<Invite[]>("/api/orgs/invites?org_id=" + org_id),
  invite: (b: { org_id: string; email: string; role: string }) =>
    j<{ id: string; token: string }>("/api/orgs/invites", { method: "POST", body: JSON.stringify(b) }),
  acceptInvite: (token: string) =>
    j<{ org_id: string; role: string }>("/api/invites/accept", { method: "POST", body: JSON.stringify({ token }) }),

  orgAgents: (org_id: string) => j<Agent[]>("/api/orgs/agents?org_id=" + org_id),
  addOrgAgent: (org_id: string, name: string, permissions: string[] = ["chat"]) =>
    j<{ id: string; name: string }>("/api/orgs/agents", { method: "POST", body: JSON.stringify({ org_id, name, permissions }) }),
  deleteOrgAgent: (org_id: string, id: string) =>
    j<{ deleted: string }>("/api/orgs/agents?org_id=" + encodeURIComponent(org_id) + "&id=" + encodeURIComponent(id), { method: "DELETE" }),

  orgTeams: (org_id: string) => j<Team[]>("/api/orgs/teams?org_id=" + org_id),
  addOrgTeam: (org_id: string, name: string) =>
    j<{ id: string; name: string }>("/api/orgs/teams", { method: "POST", body: JSON.stringify({ org_id, name }) }),
  deleteOrgTeam: (org_id: string, id: string) =>
    j<{ deleted: string }>("/api/orgs/teams?org_id=" + encodeURIComponent(org_id) + "&id=" + encodeURIComponent(id), { method: "DELETE" }),

  orgProjects: (org_id: string) => j<Project[]>("/api/orgs/projects?org_id=" + org_id),
  addOrgProject: (org_id: string, name: string) =>
    j<{ id: string; name: string }>("/api/orgs/projects", { method: "POST", body: JSON.stringify({ org_id, name }) }),
  deleteOrgProject: (org_id: string, id: string) =>
    j<{ deleted: string }>("/api/orgs/projects?org_id=" + encodeURIComponent(org_id) + "&id=" + encodeURIComponent(id), { method: "DELETE" }),

  actions: (org_id: string) => j<Action[]>("/api/actions?org_id=" + org_id),
  proposeAction: (b: { org_id: string; agent_id?: string; kind: string; payload?: any }) =>
    j<{ id: string }>("/api/actions", { method: "POST", body: JSON.stringify(b) }),
  decideAction: (id: string, status: "approved" | "rejected") =>
    j<{ id: string; status: string }>("/api/actions/decide", { method: "POST", body: JSON.stringify({ id, status }) }),

  securityTest: (b: { agent_id: string; kind: string; prompt: string }) =>
    j<SecurityResult>("/api/security/test", { method: "POST", body: JSON.stringify(b) }),

  audit: (org_id?: string) => j<AuditRow[]>(org_id ? "/api/audit?org_id=" + encodeURIComponent(org_id) : "/api/audit"),
};
