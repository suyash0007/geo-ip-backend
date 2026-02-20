# Geo IP Tracker — Backend

## Introduction

This is the **backend** for Geo IP Tracker. It handles user login (email/password validated against a Supabase database, JWT tokens for sessions) and proxies requests to the IPinfo.io API so the frontend can fetch geolocation for the current user’s IP or any searched IP without exposing the API token in the browser. The server is built with Express and TypeScript and is intended to be run alongside the frontend for the full app.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment**  
   Copy `.env.example` to `.env` and set:
   - `SUPABASE_URL` — your Supabase project URL
   - `SUPABASE_KEY` — Supabase anon key
   - `PORT` — server port (default `8000`)
   - `JWT_SECRET` — secret for signing JWTs
   - `IPINFO_TOKEN` — token from [ipinfo.io](https://ipinfo.io/signup) for IP lookup

## Run

- **Seed** (creates user `user@example.com` / `password123`):
  ```bash
  npm run seed
  ```
- **Start server**
  ```bash
  npm start
  ```
- **Seed then start**
  ```bash
  npm run dev
  ```

If you see `'ts-node' is not recognized`, run `npm install` in this folder first.

## API

- `POST /api/login` — body: `{ email, password }`; returns `{ token, user }`
- `GET /api/ipinfo` — current request IP geolocation (uses `IPINFO_TOKEN`)
- `GET /api/ipinfo/:ip` — geolocation for a given IP
