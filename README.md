# LifeOS — AI-Assisted Personal Life Operating System

## Project submission details

**Group Number:** [Your Group Number]

| Full Name | Roll Number |
|---|---|
| [Team Member 1 Full Name] | [Roll Number] |
| [Team Member 2 Full Name] | [Roll Number] |
| [Team Member 3 Full Name] | [Roll Number] |
| [Team Member 4 Full Name] | [Roll Number] |

**Faculty GitHub Username:** `Yogeshrathia07`

---

## About LifeOS

LifeOS is an AI-assisted personal life operating system designed to help users organize tasks, deadlines, schedules, habits, finances, reminders, and everyday responsibilities through a unified web application.

# LifeOS

A responsive React + TypeScript personal life dashboard inspired by the user's Romer SaaS Dashboard references. Uses Playfair Display, Alata, Source Code Pro, and a dark/sage editorial visual system.

## Start

Requires Node.js 20+. Run `npm install`, then in separate terminals `npm run dev` and `npm run server`. Visit http://localhost:5173.

The demo works without keys and saves changes in browser localStorage. For production authentication and cloud sync, create a Supabase project, execute `supabase.sql` in the SQL editor, copy `.env.example` to `.env`, and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Enable email auth in Supabase.

For AI, set `GROQ_API_KEY` in `.env` and run the Node backend. Groq usage is subject to its current free-tier limits. No AI secret belongs in Vite client variables.

For Gmail OAuth, create Google Cloud OAuth credentials, enable the Gmail API, configure the callback URI, and set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`. **Important:** The callback currently validates authorization but deliberately does not persist tokens. Actual Gmail sending, authenticated per-user token storage, refresh, and scheduled reminders are NOT implemented. Do not treat the OAuth connection as a complete reminder system.

## Features in this version

- Responsive dashboard, configurable widgets, dark/light themes, progress cards, weekly chart, overdue status.
- Tasks: add, complete, delete, undo, priorities, due date/time, recurrence field, subtasks entry, bulk actions, filters, Kanban priority drag/drop, CSV export.
- Calendar month view, `.ics` export.
- Finances: bills, subscriptions, expenses; life admin: renewals, maintenance, warranties.
- Habits with 35-day heatmaps, goals, notes, weekly summary, Groq AI assistant.
- Local-first demo, JSON backup/restore, installable PWA shell, Supabase auth and basic JSON cloud sync (when configured).

## Important limitations

- Seed data is illustrative; remove it before using personal data. Local-first data currently uses localStorage (not IndexedDB). Cloud sync is last-write-wins and has no conflict resolution. Do not use it for critical records.
- Recurrence and subtasks are stored but do not yet have an automatic recurrence engine or interactive checklist editor.
- AI task extraction works when Groq is configured; screenshot-to-task and voice capture are not implemented.
- Notifications permission UI exists, but scheduled reminders, push delivery, daily digest, and Gmail sending are not implemented.
- The Google OAuth callback is a scaffold, not a completed integration. The server uses in-memory OAuth state, so production requires persistent storage and authentication binding.
- There are no complete component/API test suites yet; CI runs a smoke test and build.
- This is a broad functional prototype, not a production-ready personal-data vault.

## Deployment recommendation

Frontend: Cloudflare Pages or Vercel. Backend: a Node-compatible host with persistent runtime for OAuth and future scheduled jobs; check free-tier availability and sleeping limits before choosing. Supabase provides auth/database. Configure environment variables on each host, correct CORS origin, and Google OAuth redirect URI. For production, replace the local JSON sync with a properly versioned per-entity sync API.

## Enhanced edition changes

- Completing a repeating task now creates the next scheduled occurrence; monthly/yearly dates clamp to the final valid day. Undo restores the previous task list.
- Task rows expose interactive subtask checklists (stored in the existing subtask strings for compatibility with older backups).
- The AI assistant adds voice dictation using supported browsers' SpeechRecognition API, and screenshot-to-task extraction via a Groq vision model. Screenshots are transmitted to Groq when you choose to upload them. Image uploads are limited to 4 MB; review extracted tasks before relying on their dates.
- `src/recurrence.test.ts` adds recurrence unit tests.
- Gmail OAuth is still only a scaffold; **do not** interpret the Connect Gmail button as enabling email reminders. Secure user-bound token storage, refresh, and a scheduler remain outstanding.
- Dependencies could not be installed in the packaging environment (installation timed out); the enhanced edition has not passed a full TypeScript build or test run. Run `npm install`, `npm run build`, and `npm test` locally.
