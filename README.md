# LifeOS — AI-Assisted Personal Life Operating System

### A little more room to live.

**React · TypeScript · Vite · Node.js · Supabase · Groq AI · Brevo · Google OAuth**

## Project submission details

**Group Number:** __________________

| Full Name | Roll Number |
|---|---|
| Shreyansh Dubey | 590024664 |
| Vedansh Pandey | 590025371 |
| Vipransh Sharma | 590022121 |

**Faculty GitHub Username:** `Yogeshrathia07`

---

## Live application

**Website:** https://shreyanshdubey007.github.io/LifeOS/

**GitHub repository:** https://github.com/Shreyanshdubey007/LifeOS

**Backend API:** https://lifeos-api-qg8q.onrender.com

**API health check:** https://lifeos-api-qg8q.onrender.com/api/health

The frontend is deployed using GitHub Pages, while the backend is independently hosted on Render. Authentication and cloud data services are provided by Supabase.

---

## 1. Project overview

LifeOS is an AI-assisted personal productivity and life management web application designed to bring everyday responsibilities into one organized workspace.

Managing tasks, schedules, bills, subscriptions, habits, notes, and recurring obligations across multiple applications can become inconvenient. LifeOS addresses this problem by combining these activities into a unified interface.

The application uses artificial intelligence to interpret natural-language task descriptions and assist users with planning, prioritization, and productivity decisions.

LifeOS follows a responsive, dark editorial dashboard design inspired by the Romer SaaS Dashboard aesthetic, with sage-green accents, clean typography, and an emphasis on usability.

### Project objectives

- Centralize everyday responsibilities within a single application.
- Reduce manual task entry using AI-assisted natural-language processing.
- Help users track deadlines, priorities, habits, and financial obligations.
- Provide accessible productivity information through dashboard visualizations.
- Support user authentication and cloud-based data storage.
- Integrate external APIs for AI assistance and email delivery.
- Provide a responsive interface for desktop, tablet, and mobile devices.
- Demonstrate full-stack development and deployment using modern web technologies.

---

## 2. Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React | Component-based user interface |
| Programming language | TypeScript | Type-safe frontend development |
| Build tool | Vite | Development server and production builds |
| Styling | CSS | Responsive layout, themes, and animations |
| Icons | Lucide React | Consistent interface icons |
| Data visualization | Recharts | Productivity graphs and charts |
| Backend | Node.js | Server-side application logic |
| HTTP server | Node.js built-in HTTP module | API routing and request handling |
| Authentication | Supabase Auth | Email/password and Google sign-in |
| Database | Supabase PostgreSQL | Cloud persistence |
| AI | Groq API | Natural-language task extraction and planning |
| Email delivery | Brevo API | Transactional email delivery |
| Google integration | Google OAuth 2.0 | Google authentication and Gmail authorization |
| Frontend hosting | GitHub Pages | Static website deployment |
| Backend hosting | Render | Hosted Node.js API |
| Version control | Git and GitHub | Source control and collaboration |
| CI/CD | GitHub Actions | Automated frontend deployment |

The backend uses Node.js's native HTTP server rather than Express.

---

## 3. System architecture

LifeOS follows a client-server architecture with external cloud services.

```text
                  USER
                   |
                   v
        GitHub Pages Frontend
          React + TypeScript
                   |
          +--------+--------+
          |                 |
          v                 v
     Supabase Auth      Render Backend
     and Database       Node.js HTTP API
          |                 |
          |          +------+------+
          |          |             |
          |          v             v
          |       Groq API      Brevo API
          |       AI Tasks      Email Delivery
          |
          v
     User Data Storage
```

### Frontend responsibilities

The frontend manages the user interface, navigation, forms, task interactions, dashboard visualizations, and local application state.

It communicates with Supabase for authentication and cloud storage and sends authenticated requests to the hosted backend for protected API operations.

### Backend responsibilities

The backend handles external API communication, request validation, authentication checks, rate limiting, and secure access to credentials.

The backend acts as an intermediary between the frontend and third-party services such as Groq and Brevo.

This architecture prevents private API keys from being embedded directly into the public frontend.

---

## 4. Core application modules

### 4.1 Dashboard

The dashboard provides an overview of the user's responsibilities and productivity.

Features include:

- Today's task progress.
- Open and completed task counts.
- Overdue task statistics.
- Upcoming deadlines.
- Weekly productivity visualization.
- Monthly subscription costs.
- Habit progress.
- Configurable dashboard widgets.

### 4.2 Task management

LifeOS supports task creation and organization through a centralized task management interface.

Capabilities include:

- Creating and deleting tasks.
- Completing and reopening tasks.
- Setting priorities: high, medium, and low.
- Assigning due dates and times.
- Organizing tasks by category.
- Creating subtasks and checklists.
- Recurring task scheduling.
- Filtering tasks by status and priority.
- Bulk task actions.
- List and Kanban-style board views.
- Undo functionality for supported actions.

### 4.3 Calendar

The calendar provides a visual representation of scheduled responsibilities.

It includes:

- Monthly calendar navigation.
- Task deadlines displayed on relevant dates.
- Calendar export using the `.ics` format.

### 4.4 Habits and goals

The habits and goals module helps users build consistency and monitor personal objectives.

It provides habit tracking, daily completion marking, a visual activity heatmap, and goal records.

### 4.5 Notes

The notes module provides a dedicated space for personal information, ideas, and planning.

Users can create and organize notes alongside their other responsibilities.

### 4.6 Finance management

The finance module helps users track financial obligations.

Supported records include:

- Expenses.
- Bills and payments.
- Subscriptions.
- Payment due dates.
- Monthly subscription totals.
- Payment status.

### 4.7 Renewals and maintenance

LifeOS includes a life administration section for important recurring or time-sensitive responsibilities, including renewals, warranties, and maintenance schedules.

### 4.8 Notifications

The application includes an in-app notification interface for pending and overdue tasks.

Notifications are generated from task data and help users identify responsibilities requiring attention.

### 4.9 Weekly review

The weekly review module summarizes task completion, outstanding responsibilities, and habit activity.

It also supports AI-assisted productivity reflection.

---

## 5. AI integration — Groq API

LifeOS integrates the Groq API to provide intelligent productivity assistance.

### Why Groq?

Groq provides API-based access to large language models with fast inference capabilities.

The project uses a Groq-hosted model for natural-language processing. The configured model can be changed through the backend environment variables.

### AI capabilities

**Natural-language task extraction**

Users can enter simple instructions such as:

```text
Complete COA assignment tomorrow evening
```

LifeOS sends the text to the backend, which forwards it to Groq with task-extraction instructions.

The AI attempts to identify the task title, deadline, priority, and recurrence information.

**Task breakdown**

The assistant can suggest smaller actionable steps for larger tasks.

**Productivity suggestions**

The assistant can recommend what to work on next using available task context.

**Rescheduling assistance**

The assistant can suggest ways to reorganize overdue responsibilities.

**Weekly review**

The assistant can generate productivity reflections based on available task information.

### AI request flow

```text
User enters text
       |
       v
React AI Assistant
       |
       v
POST /api/ai
       |
       v
Node.js Backend
       |
       v
Supabase Session Verification
       |
       v
Groq Chat Completions API
       |
       v
Structured AI Response
       |
       v
Task Preview / AI Result
```

For task extraction, the backend uses instructions designed to avoid generating unrelated tasks and returns structured task information.

The frontend allows users to review extracted tasks before saving them.

AI-generated results may occasionally be inaccurate and should be reviewed before confirmation.

---

## 6. Authentication — Supabase and Google OAuth

LifeOS uses Supabase Authentication to manage user accounts.

### Supported authentication methods

- Email and password signup.
- Email and password login.
- Google account sign-in.
- Persistent authenticated sessions.
- Account sign-out.

### Google sign-in workflow

```text
User selects Continue with Google
                |
                v
        Supabase Auth
                |
                v
        Google OAuth Consent
                |
                v
        Google Authentication
                |
                v
        Supabase Callback
                |
                v
        LifeOS Dashboard
```

Google OAuth allows users to authenticate without creating a separate password specifically for LifeOS.

Supabase manages the authentication session and provides access tokens that can be used to authorize protected backend requests.

### Data security

User-specific cloud records should be protected using Supabase Row Level Security (RLS) policies.

Authentication and database authorization are separate concerns: a successful login alone does not guarantee that database records are isolated correctly.

---

## 7. Database and data management

LifeOS uses a combination of browser-based storage and Supabase cloud persistence.

### Local storage

The application uses browser storage to retain application state locally.

This supports persistence across page refreshes in the same browser.

### Cloud storage

Supabase PostgreSQL provides cloud persistence for authenticated users.

The frontend communicates with Supabase using the official JavaScript client.

The `user_data` table is used to store user-associated application data.

### Data structure

The application manages several categories of information:

| Data category | Example fields |
|---|---|
| Tasks | ID, title, deadline, priority, status, category |
| Subtasks | Checklist entries and completion status |
| Habits | ID, title, completed dates |
| Notes | ID, title, body, type |
| Financial records | Title, amount, due date, category, payment status |
| Preferences | Theme, week-start preference, dashboard widgets |

### Data portability

LifeOS provides data export and import functionality, including JSON backup and restore, CSV task export, and `.ics` calendar export.

**Current limitation:** Browser-based persistence and cloud synchronization are implemented, but robust offline conflict resolution and comprehensive multi-device synchronization still require further validation.

---

## 8. Email integration — Brevo API

LifeOS integrates Brevo's transactional email API.

### Purpose

Brevo provides email delivery functionality for productivity-related notifications.

Potential notification categories include:

- Task deadline reminders.
- Overdue task alerts.
- Bill payment reminders.
- Subscription and renewal notifications.
- Daily productivity digests.

### Implemented functionality

The backend includes an authenticated Brevo test-email endpoint.

The test workflow has been verified on the deployed application.

### Email delivery workflow

```text
Authenticated LifeOS User
            |
            v
     Send Test Email
            |
            v
    POST /api/brevo/test
            |
            v
     Render Backend
            |
            v
 Verify Supabase Session
            |
            v
      Brevo Email API
            |
            v
    Registered User Email
```

The backend verifies the user's Supabase session and uses the authenticated account's email address as the recipient.

The Brevo API key remains on the backend.

### Automatic reminders

Scheduled deadline reminders, overdue alerts, and daily digests are planned enhancements.

The proposed configuration is:

| Setting | Value |
|---|---|
| Advance reminder | 24 hours before deadline |
| Overdue alerts | Enabled |
| Daily digest | 6:00 PM |
| Timezone | Asia/Kolkata |

Automatic delivery requires a background scheduler and persistent reminder history to avoid duplicate emails.

These scheduled reminders should not be considered operational until the scheduler has been implemented and tested.

---

## 9. Gmail integration

LifeOS includes Google OAuth integration for Gmail authorization.

The intended purpose is to allow users to connect Gmail for additional email-related functionality.

The Gmail OAuth flow is separate from Google sign-in through Supabase.

Google sign-in authenticates the user, whereas Gmail authorization requests permission to access a specific Gmail capability.

The current Gmail OAuth implementation is a foundation for future functionality. Automatic Gmail-based reminder delivery and persistent user-associated token management are not yet complete.

Brevo is used for the working transactional email test integration.

---

## 10. Backend API documentation

The backend is implemented in `server/index.mjs` and hosted on Render.

### API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend status and configuration check |
| POST | `/api/ai` | AI task extraction and productivity assistance |
| POST | `/api/ai/image` | AI image-analysis endpoint |
| POST | `/api/brevo/test` | Send an authenticated test email |
| GET | `/api/google/connect` | Initiate Gmail OAuth |
| GET | `/api/google/callback` | Process Gmail OAuth callback |

### Authentication

Protected API endpoints use a Supabase access token.

Example request header:

```http
Authorization: Bearer <SUPABASE_ACCESS_TOKEN>
Content-Type: application/json
```

### Example AI request

```http
POST /api/ai
Content-Type: application/json
Authorization: Bearer <SUPABASE_ACCESS_TOKEN>
```

```json
{
  "mode": "parse",
  "text": "Complete COA assignment tomorrow evening",
  "timezone": "Asia/Kolkata"
}
```

### Example structured response

```json
{
  "tasks": [
    {
      "title": "Complete COA assignment",
      "due": "2026-12-02",
      "timeOfDay": "evening",
      "priority": "medium",
      "repeat": "none"
    }
  ],
  "result": "One task extracted."
}
```

This response is illustrative; actual dates depend on the request date and model output.

### Error handling

The backend uses HTTP status codes and JSON responses for errors.

Common responses include:

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 404 | Unknown endpoint |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
| 503 | Service unavailable or missing configuration |

---

## 11. Frontend and backend communication

During local development, Vite proxies `/api` requests to the Node.js backend running on port `8787`.

In production, the frontend is hosted on GitHub Pages and sends API requests to the Render backend.

The production backend URL is supplied through the `VITE_API_URL` environment variable.

This separation allows the frontend and backend to be deployed independently.

### Local architecture

```text
localhost:5173
      |
      v
Vite Development Proxy
      |
      v
localhost:8787
      |
      v
External APIs
```

### Production architecture

```text
GitHub Pages
      |
      v
Render API
      |
      +---- Groq
      |
      +---- Brevo
      |
      +---- Supabase Auth Verification
```

---

## 12. Project structure

```text
LifeOS/
|
|-- .github/
|   |-- workflows/
|       |-- deploy.yml
|
|-- src/
|   |-- App.tsx
|   |-- data.ts
|   |-- style.css
|   |-- main.tsx
|
|-- server/
|   |-- index.mjs
|
|-- public/
|
|-- index.html
|-- vite.config.ts
|-- package.json
|-- package-lock.json
|-- tsconfig.json
|-- .gitignore
|-- README.md
```

### Important files

| File | Responsibility |
|---|---|
| `src/App.tsx` | Main frontend application and UI logic |
| `src/data.ts` | Data types, persistence helpers, and task utilities |
| `src/style.css` | Visual styling and responsive layouts |
| `server/index.mjs` | Backend routes, AI integration, email integration, OAuth |
| `vite.config.ts` | Vite configuration and local API proxy |
| `.github/workflows/deploy.yml` | Automated GitHub Pages deployment |
| `package.json` | Dependencies and project scripts |

---

## 13. Local installation and setup

### Prerequisites

- Node.js and npm.
- Git.
- A Supabase project.
- A Groq API key for AI functionality.
- A Brevo account and verified sender for transactional email.
- Google OAuth credentials for Google integrations.

### Clone the repository

```bash
git clone https://github.com/Shreyanshdubey007/LifeOS.git
cd LifeOS
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file in the project root.

```env
# Supabase
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key

# Groq AI
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b

# Brevo
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
BREVO_SENDER_NAME=LifeOS

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:8787/api/google/callback

# Application
FRONTEND_URL=http://localhost:5173
PORT=8787
```

The example values must be replaced with valid credentials.

### Start the frontend

```bash
npm run dev
```

### Start the backend

In another terminal:

```bash
npm run server
```

### Open the application

```text
http://localhost:5173
```

If Vite selects another available port, use the URL displayed in the terminal.

### Build for production

```bash
npm run build
```

---

## 14. Deployment

### Frontend — GitHub Pages

The React frontend is deployed through GitHub Actions.

The deployment workflow:

1. Checks out the repository.
2. Installs Node.js.
3. Installs dependencies.
4. Runs the production build.
5. Uploads the generated `dist` directory.
6. Deploys the website to GitHub Pages.

The Vite base path is configured for the `/LifeOS/` repository path.

### Backend — Render

The backend runs as a Node.js web service on Render.

**Build command:**

```bash
npm ci
```

**Start command:**

```bash
npm run server
```

Production API credentials are configured through Render environment variables.

The server listens on the port provided by the hosting environment.

### Deployment considerations

Render free instances may enter an inactive state after periods without traffic. The first request after inactivity may take additional time.

GitHub Pages serves the static frontend only; backend operations are handled by Render.

---

## 15. Security practices

LifeOS follows several important security principles:

- Private API keys are stored in backend environment variables.
- Secret credentials are excluded from Git using `.gitignore`.
- Supabase handles user authentication.
- Protected backend endpoints verify authentication tokens.
- CORS restricts browser requests to configured origins.
- API rate limiting helps reduce excessive requests.
- The Brevo test endpoint sends to the authenticated user's email.
- Google OAuth uses authorized redirect URIs.

### Important limitations

Security requires continued testing and maintenance.

Before broader production use, database RLS policies, authentication flows, input validation, rate limiting, token handling, and user-data isolation should be audited.

No private API key should be committed to this repository.

---

## 16. Testing and verification

The project has been tested through local development and live deployment checks.

### Verified integration checks

| Test | Result |
|---|---|
| Vite production build | Passed |
| GitHub Pages deployment | Successful |
| Render backend deployment | Successful |
| Backend health endpoint | Responding |
| Google sign-in | Successfully tested |
| Groq AI on deployed website | Successfully tested |
| Brevo test email | Email received |

### Additional testing priorities

- Cross-browser compatibility.
- Mobile and tablet responsiveness.
- Authentication session expiry.
- Multi-user database isolation.
- Offline/cloud synchronization.
- Recurring task edge cases.
- Automated component and API tests.
- Error recovery during external API outages.

---

## 17. Design and user experience

LifeOS uses a dark, luxury-editorial visual language inspired by modern SaaS dashboards.

### Typography

| Font | Usage |
|---|---|
| Playfair | Page titles and section headings |
| Alata | Body text, navigation, labels, and buttons |
| Source Code Pro | Dates, amounts, timestamps, and structured information |

### Design principles

- Consistent spacing and visual hierarchy.
- Sage-green accent colors.
- High-contrast editorial typography.
- Responsive navigation.
- Reusable interface components.
- Light and dark theme support.
- Loading, empty, and error states.
- Subtle animations and transitions.

The design aims to provide a calm, organized workspace while retaining the functionality expected from a productivity application.

---

## 18. Current limitations and future scope

LifeOS is an actively developed academic project.

The current implementation demonstrates a functioning frontend, authentication system, AI integration, cloud backend, and transactional email delivery.

The following improvements are planned:

1. Fully automated Brevo deadline reminders.
2. Daily productivity email digests.
3. Persistent reminder preferences and delivery history.
4. Reliable offline synchronization with conflict resolution.
5. Improved multi-device data consistency.
6. Expanded calendar synchronization.
7. More comprehensive automated tests.
8. Improved accessibility auditing.
9. Additional backend monitoring and error reporting.
10. Enhanced task analytics and productivity recommendations.

These improvements are documented as future work rather than completed functionality.

---

## 19. Development workflow and version control

The project uses Git and GitHub for version control.

Development follows a basic workflow:

1. Implement changes locally.
2. Run the build and relevant tests.
3. Review changed files.
4. Commit changes with descriptive messages.
5. Push changes to the `main` branch.
6. Verify GitHub Actions deployment.
7. Test affected functionality on the live website.

All final submission code is maintained in the repository's `main` branch.

---

## 20. Conclusion

LifeOS demonstrates the integration of modern frontend development, backend APIs, authentication, cloud storage, artificial intelligence, and transactional email services into a single personal management platform.

The project focuses on solving a practical problem: organizing everyday responsibilities without requiring users to manage multiple disconnected applications.

Through React, TypeScript, Node.js, Supabase, Groq, Brevo, and cloud deployment services, LifeOS provides a foundation for an extensible personal productivity system.

The project also demonstrates practical experience with API integration, secure credential management, Git-based collaboration, CI/CD, responsive interface development, and full-stack application deployment.

---

**LifeOS — A little more room to live.**

*Developed as an academic frontend/full-stack web development project.*
