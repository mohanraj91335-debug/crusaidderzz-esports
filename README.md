# CRUSAIDERZZ ESPORTS — Web App Starter

A responsive React + TypeScript esports command-centre starter for CRUSAIDERZZ ESPORTS. It includes a working frontend shell, Supabase client integration, tournament creation/listing, guild-war submission/listing, active member directory, sign-in, database schema and initial RLS policies.

> **Important:** This is a deployable starter, not a fully finished production platform. The admin review UI, team registration workflow, group/bracket editor, match-result editor, attendance editor, computed leaderboard, announcement editor, CSV exports and full role-management UI still need implementation and testing. Do not publish it as a finished service until those workflows and RLS policies have been tested.

## Requirements
- Node.js 20 or newer
- A free Supabase project
- GitHub account
- Netlify or Vercel account

## Run locally

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` and add your Supabase **Project URL** and **anon/public key** from Supabase → Project Settings → API. Never put the `service_role` key in this frontend project.

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Supabase setup

1. Create a Supabase project.
2. Open SQL Editor.
3. Paste and run `supabase/migrations/001_initial_schema.sql` once.
4. In Authentication → Providers, enable Email.
5. Create the first account using Supabase Authentication → Users → Add user (or enable email sign-up temporarily and create it yourself).
6. Copy that user's UUID from Authentication → Users.
7. In SQL Editor, assign the owner role (replace the UUID):

```sql
update public.user_roles
set role = 'super_admin'
where user_id = 'PASTE-YOUR-USER-UUID-HERE';
```

8. Add your guild roster through Table Editor → `guild_members`; set `status` to `active` for approved players and optionally link `user_id` to their auth account.
9. Keep email sign-up disabled for public users if you want admins to provision accounts. The frontend currently provides sign-in, not a public registration flow.

The schema creates a public `player-avatars` storage bucket. Check its policies in Supabase Storage after migration.

## Deploy to Netlify

1. Push this folder to a new GitHub repository.
2. In Netlify choose **Add new site → Import an existing project** and select the repository.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Deploy. Netlify will provide your public website URL.

For Vercel, import the repository, use `npm run build`, output directory `dist`, and add the same environment variables.

## Security notes
- Frontend uses only the Supabase anon/public key; database access is restricted by RLS.
- Never commit `.env.local` or a service-role key.
- The initial owner role assignment is a one-time manual bootstrap operation.
- Review all RLS policies with test accounts before adding real player data.
- For production, add rate limiting/abuse controls and audit all admin mutations.

## Main routes
- `/` Overview
- `/tournaments` Tournament Centre
- `/guild-war` Guild War Command
- `/members` Active Guild Members
- `/matches` Match History workspace
- `/announcements` Announcements workspace
- `/about` About CRUSAIDERZZ
- `/login` Member Login

## Current feature status

| Feature | Status |
|---|---|
| Responsive dark esports UI | Included |
| Supabase client and env setup | Included |
| Email/password sign-in | Included |
| Tournament create/list | Included (admin role required by RLS) |
| Guild-war submit/list | Included (submission pending admin review) |
| Active member directory | Included |
| Database tables and starter RLS | Included |
| Admin review/approval screen | Not yet implemented |
| Tournament team registration/groups/results | Schema only; UI not yet implemented |
| Attendance and computed player leaderboard | Schema only; UI/calculation not yet implemented |
| Announcements management and CSV export | Not yet implemented |
