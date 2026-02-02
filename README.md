# AOU GRAVITY - Student Portal

A modern, comprehensive Student Portal built with React, TypeScript, and Supabase.

## Features

- **Authentication:** Secure login with Supabase Auth.
- **Role-Based Access:** Admin, Supervisor, and Student roles with specific dashboards.
- **Live Sync:** Real-time data synchronization.
- **Theming:** Fast, CSS-variable based theming with Dark Mode support.
- **Deployment:** Vercel ready.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Copy `.env.example` to `.env` and add your Supabase credentials:
   ```bash
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```

3. **Database Setup**
   Run the SQL in `supabase_schema.sql` in your Supabase Dashboard SQL Editor.

4. **Run Locally**
   ```bash
   npm run dev
   ```

## Architecture
- **Frontend:** Vite + React + TypeScript
- **Backend:** Supabase (Auth + Postgres + Realtime)
- **Styling:** Vanilla CSS + CSS Modules approach
