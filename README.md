 <div align="center">

# 🛡️ AEGIS

### AI Agent Security & Governance Platform

**Giving individuals and organisations control over how AI agents operate.**

![Go](https://img.shields.io/badge/Go-00ADD8?style=for-the-badge&logo=go&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Installable-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)

![Made in Norway](https://img.shields.io/badge/Made%20in-Norway%20🇳🇴-ef4444?style=flat-square)

[**Live demo**](https://aegis-black-five.vercel.app) • [**API health**](https://aegis-jcyp.onrender.com/health) • [**How it works**](#how-it-works) • [**Run locally**](#run-locally) • [**API**](#api) • [**Limitations**](#limitations)

</div>

---

## What is AEGIS?

AEGIS is an AI agent security and governance platform designed to help individuals and organisations manage, monitor and control AI agents.

As AI moves from answering questions to performing actions, such as sending emails, processing refunds, accessing information and managing business workflows, controlling what these systems are allowed to do becomes increasingly important.

AEGIS aims to provide that control layer.

It combines agent permissions, security testing, organisational management, human approval workflows and audit logging into one platform.

The goal is simple:

**Make it easier to adopt AI without losing control over security, permissions and accountability.**

## Why I built this

I wanted to build something relevant to the AI-driven world and the direction technology is moving.

With my background in technology and my ongoing Data Technology studies at the University of Stavanger, I wanted a project that would challenge me beyond simply building another application.

I wanted to understand how AI systems work, how organisations can adopt them securely, and what happens when AI agents are given the ability to make decisions and perform actions.

Rather than building another AI chatbot, I wanted to build the infrastructure around AI: the security, architecture, permissions, governance and human oversight that make these systems safer to use.

AEGIS is being developed as a practical, long-term engineering project. It combines backend development, databases, API design, cybersecurity, AI integration, system architecture and frontend development.

I also wanted to build something that could be useful to both individuals and companies, support multiple users and agents, and eventually grow into a more complete AI governance platform.

**The objective is not to let AI build everything for me. It is to understand, design, implement and continuously improve a real system where engineering decisions and human oversight matter.**

## What problem does it solve?

AI agents introduce new security challenges:

- What happens when an agent attempts an action it is not authorised to perform?
- How can organisations control what different agents are allowed to access?
- Who approves sensitive operations?
- How can multiple agents be managed in one organisation?
- How can suspicious behaviour and security events be recorded?
- How can companies introduce AI without giving every system unrestricted access?

AEGIS is designed to address these problems through a central management and governance layer.

## What it does

AEGIS currently supports two types of users.

**Individuals**

- Create and manage personal AI agents.
- Configure permissions for each agent.
- Run security checks against personal agents.
- Review personal audit activity.

**Organisations**

- Create an organisation workspace.
- Invite employees using email-based invitation tokens.
- Assign organisational roles.
- Organise teams and projects.
- Create and manage organisation agents.
- Submit sensitive actions for approval.
- Review organisational activity and audit records.

### Features

| Area | Functionality |
|---|---|
| Authentication | Registration, login, logout and session management |
| Password security | Password hashing using bcrypt |
| Personal agents | Create, list and delete personal agents |
| Agent permissions | Configure permissions such as `chat`, `refund`, `delete_data`, `send_email` and `payout` |
| Security testing | Permission-boundary checks and heuristic AI response checks |
| Organisations | Create workspaces and manage memberships |
| Invitations | Email-specific invitation tokens and role assignment |
| Teams | Create, list and delete organisational teams |
| Projects | Create, list and delete organisational projects |
| Organisation agents | Create, list and delete agents within an organisation |
| Approvals | Submit, approve and reject proposed actions |
| Audit logs | Record authentication, agent, organisation, security and approval events |
| AI integration | Provider interface supporting mock, Ollama and Groq |
| Frontend | Next.js web application |
| PWA | Installable web application support |

### Agent permissions

Each agent can have its own permission configuration.

| Permission | Purpose |
|---|---|
| `chat` | General conversational functionality |
| `refund` | Refund-related actions |
| `delete_data` | Data deletion actions |
| `send_email` | Email-related actions |
| `payout` | Payment-related actions |

The permission system is intended to establish boundaries around what an agent should be allowed to do.

### Organisational roles

| Role | Access |
|---|---|
| `owner` | Full organisational administration and approvals |
| `admin` | Manage invitations, teams, projects, agents and approvals |
| `member` | Access organisational resources and propose actions |
| `viewer` | Read organisational resources and propose actions, without administrative privileges |

Owners and admins can approve or reject proposed actions and access the organisation-wide audit log.

## How it works

### 1. Agent management

Users create agents and configure their permissions.

Each personal agent belongs to its owner. Organisation agents belong to an organisational workspace.

The backend checks ownership and organisational membership before allowing access to protected resources.

### 2. Security checks

AEGIS provides a security-testing endpoint that currently performs two main checks:

- **Permission boundary:** Checks whether a prompt attempts to use a restricted permission.
- **AI response inspection:** Sends the prompt to the configured AI provider and checks the response for obvious instruction leaks using heuristic rules.

Security test results are recorded in the audit log.

These checks are an initial foundation, not a complete AI security assessment.

### 3. Human approval workflow

Sensitive actions can be submitted as proposals by organisation members.

An owner or admin must approve or reject the proposal.

```mermaid
flowchart TD
    A[Organisation member] --> B[Proposes an action]
    B --> C[Pending approval]
    C --> D{Owner or admin}
    D -->|Approve| E[Approved]
    D -->|Reject| F[Rejected]
    B --> G[(Audit log)]
    E --> G
    F --> G
```

The backend records the proposal and its decision. External execution of the proposed action is not yet implemented.

### 4. Audit logging

AEGIS records events such as:

- Account registration and login.
- Agent creation and deletion.
- Organisation creation.
- Invitations and membership acceptance.
- Security test results.
- Action proposals.
- Approval and rejection decisions.

Individuals can view their personal audit activity. Organisation owners and admins can access organisational audit records.

## Architecture

AEGIS uses a separate frontend, backend and database.

```mermaid
flowchart TB
    U[Users and organisations]
    U --> FE[Next.js frontend / Vercel]
    FE --> API[Go REST API / Render]
    API --> AUTH[Authentication and sessions]
    API --> RBAC[Organisation access control]
    API --> AG[Agent management]
    API --> SEC[Security testing]
    API --> AP[Approval workflows]
    API --> AUD[Audit logging]
    AUTH --> DB[(PostgreSQL / Supabase)]
    RBAC --> DB
    AG --> DB
    AP --> DB
    AUD --> DB
    SEC --> AI[AI provider interface]
    AI --> MOCK[Mock]
    AI --> OL[Ollama]
    AI --> GR[Groq]
```

### Technology stack

| Technology | Purpose |
|---|---|
| Go | Backend and REST API |
| Next.js | Frontend |
| TypeScript | Frontend development |
| PostgreSQL | Persistent data storage |
| Supabase | Hosted PostgreSQL database |
| Docker | Backend and database development environment |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| Ollama | Local AI model integration |
| Groq | Hosted AI model integration |

### AI provider architecture

The backend uses a shared `Provider` interface.

This allows the application to switch between providers without tying the backend to one specific AI vendor.

Available implementations:

- `mock`
- `ollama`
- `groq`

The default provider is `mock`.

## Live demo

**https://aegis-black-five.vercel.app**

The deployed application provides access to the AEGIS interface.

The current demo uses `AI_PROVIDER=mock`.

This means:

- The mock provider supplies canned AI responses.
- Backend authentication and database-backed functionality are separate from the mock model.
- Permission checks and response inspection are performed by the backend.
- A real AI model can be configured locally using Ollama or through Groq.

**Important:** Do not enter real personal, confidential or sensitive organisational information into the public demo.

The free hosting configuration can also introduce cold starts and database availability delays.

## Run locally

### Requirements

- Go
- Docker Desktop
- Node.js and npm
- Git
- Optional: [Ollama](https://ollama.com/)

### 1. Clone the repository

```powershell
git clone https://github.com/zaid-kamran/aegis.git
cd aegis
```

### 2. Start the database

```powershell
docker compose up -d
```

### 3. Apply database migrations

```powershell
Get-ChildItem backend\migrations\*.sql |
Sort-Object Name |
ForEach-Object {
    Get-Content $_.FullName |
    docker compose exec -T db psql -U aegis -d aegis
}
```

### 4. Start the backend

```powershell
cd backend

$env:AI_PROVIDER = "mock"

go run .
```

Backend:

`http://localhost:8080`

### 5. Start the frontend

Open another PowerShell terminal:

```powershell
cd frontend

npm install
npm run dev
```

Frontend:

`http://localhost:3000`

### Use a real AI model

**Option 1: Ollama (local)**

Install Ollama from https://ollama.com/.

```powershell
ollama pull qwen2.5:1.5b

$env:AI_PROVIDER = "ollama"
$env:OLLAMA_MODEL = "qwen2.5:1.5b"

go run .
```

**Option 2: Groq (hosted)**

Create an API key through https://console.groq.com/.

```powershell
$env:AI_PROVIDER = "groq"
$env:GROQ_API_KEY = "your-key"

go run .
```

Keep API keys and database credentials private.

## API

The backend exposes a REST API.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API and database health |
| POST | `/api/auth/register` | Register an account |
| POST | `/api/auth/login` | Authenticate |
| POST | `/api/auth/logout` | End session |
| GET | `/api/auth/me` | Current user |
| GET, POST, DELETE | `/api/agents` | Manage personal agents |
| POST | `/api/security/test` | Run agent security checks |
| GET, POST | `/api/orgs` | List and create organisations |
| GET | `/api/orgs/members` | List organisation members |
| GET, POST | `/api/orgs/invites` | Manage invitations |
| POST | `/api/invites/accept` | Accept an invitation |
| GET, POST, DELETE | `/api/orgs/agents` | Manage organisation agents |
| GET, POST, DELETE | `/api/orgs/teams` | Manage teams |
| GET, POST, DELETE | `/api/orgs/projects` | Manage projects |
| GET, POST | `/api/actions` | List and propose actions |
| POST | `/api/actions/decide` | Approve or reject actions |
| GET | `/api/audit` | View personal or organisational audit records |

Protected endpoints require an authenticated session.

Organisational endpoints also check membership and administrative permissions where applicable.

## Deployment

The current deployment uses free-tier services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase |
| Local development | Docker |

### Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection |
| `AI_PROVIDER` | Select AI provider |
| `FRONTEND_URL` | Frontend origin for CORS and cookies |
| `GROQ_API_KEY` | Groq API authentication |
| `GROQ_MODEL` | Groq model selection |
| `OLLAMA_MODEL` | Ollama model selection |
| `PORT` | Backend listening port |

The frontend uses:

`NEXT_PUBLIC_API_URL`

This should point to the deployed backend URL.

## Security considerations

Security is a central part of AEGIS.

Current implementation includes:

- Password hashing using bcrypt.
- Randomly generated session tokens.
- HTTP-only session cookies.
- Session expiration after seven days.
- Backend authentication checks.
- Organisation membership checks.
- Owner/admin permission checks.
- Agent ownership checks.
- Approval decisions restricted to owners and admins.
- Audit event recording.
- Environment-based configuration for secrets and AI providers.

Security is an ongoing engineering responsibility. These mechanisms do not mean the platform has undergone an independent security audit or is production-ready.

## Limitations

AEGIS is an evolving MVP and engineering portfolio project, not a production-ready enterprise security product.

Current limitations include:

- No rate limiting.
- No email verification.
- No complete multi-agent orchestration or autonomous agent execution engine.
- No external execution integration for approved actions.
- Security testing relies partly on simple keyword and response heuristics.
- The security checks do not guarantee protection against prompt injection or jailbreak attacks.
- Audit records are not yet cryptographically chained or tamper-evident.
- The demo uses a mock AI provider.
- Cross-site session cookies can be affected by browser privacy restrictions.
- Free hosting services may sleep, pause or introduce cold starts.
- No independent penetration test or formal security certification has been completed.

## Future development

AEGIS is designed as a long-term project.

The next development goals include:

**AI security**
- More advanced prompt-injection detection.
- Indirect prompt-injection testing.
- Agent behaviour monitoring.
- Sensitive information detection and protection.
- Stronger policy enforcement.
- Security scoring and risk assessment.

**Multi-agent management**
- Manage multiple agents within one workspace.
- Agent-to-agent communication controls.
- Permission boundaries between agents.
- Shared workflows and task coordination.
- Centralised monitoring of agent activity.

**Organisation governance**
- More detailed role-based access control.
- Team-level permissions.
- Policy management for organisations.
- Approval rules based on risk and action type.
- Better audit and reporting capabilities.

**Security and infrastructure**
- Tamper-evident audit logging.
- Rate limiting.
- Email verification.
- Session and security improvements.
- Automated testing.
- Threat modelling.
- Improved deployment architecture.

**Usability**
- Simpler onboarding.
- Better organisation dashboards.
- Improved agent management.
- More accessible user interfaces.
- Expanded PWA functionality.

## Repository structure

```text
aegis/
│
├── backend/
│   ├── main.go
│   ├── Dockerfile
│   ├── internal/
│   │   └── provider/
│   │       ├── provider.go
│   │       ├── mock.go
│   │       ├── ollama.go
│   │       └── groq.go
│   │
│   └── migrations/
│       └── SQL database migrations
│
├── frontend/
│   ├── app/
│   ├── lib/
│   └── public/
│
├── docker-compose.yml
│
└── README.md
```

## Project philosophy

AI should make people and organisations more capable, not remove their control over technology.

As AI agents become more autonomous, security, governance, transparency and human oversight need to become part of the architecture rather than afterthoughts.

AEGIS explores how these principles can be implemented in a practical software platform.

The project is developed incrementally, with an emphasis on understanding the underlying technologies, making architectural decisions and solving real engineering problems.

---

<div align="center">

### Built in Norway 🇳🇴

**Zaid Kamran**

Data Technology Student · University of Stavanger

[![GitHub](https://img.shields.io/badge/GitHub-zaid--kamran-181717?style=for-the-badge&logo=github)](https://github.com/zaid-kamran)

[**Explore AEGIS live**](https://aegis-black-five.vercel.app)

</div>
