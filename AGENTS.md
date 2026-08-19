# IronPath

Fitness RPG web app for high school student athletes. React 19 + Vite + Tailwind 4 + Express. AI coach/tips/avatars use Gemini (`GEMINI_API_KEY`); missing keys fall back to offline copy.

## Run

```bash
npm install
npm run dev
```

Server prefers port **5173** (`PORT` env overrides). If that port is taken it auto-picks the next free one and prints the URL. Do **not** start a second `npm run dev` — leftover `tsx server.ts` will hit `EADDRINUSE`.

Gemini is optional. Coach and tactical cues have offline fallbacks. Avatars need a real key.

Copy `.env.example` → `.env.local` for keys.

## Layout

- `server.ts` — Express + Vite middleware, `/api/ai/{coach,tips,avatar}`
- `src/App.tsx` — vault, tabs, rest timer, progression
- `src/schedule.ts` — weekday → date keys, streaks
- `src/data.ts` — workouts, ranks, achievements, rituals
- `src/components/` — screens; shared UI in `src/components/ui/`
- `mobile/` — Expo WebView shell (optional). See `MOBILE.md`.

Athlete data lives in `localStorage` key `iron_mat_vault_v3`.

## Rules that matter

- Set logs are keyed by **calendar date**: `YYYY-MM-DD-exIdx-sIdx` via `getDateKeyForWeekday`. Count truthy sets; **delete** keys on uncheck.
- Completing all sets auto-logs `completedWorkouts`. `applyProgression` must stay pure (StrictMode-safe).
- Tab wrappers and `.tab-content-enter` must stay **opacity-only**. A CSS/Motion `transform` on an ancestor breaks `position: fixed` descendants (modals, sticky workout bar, toasts). Keep `animation-fill-mode: backwards` on stagger, not `both`.
- This is a **browser app**. Do not convert it into a native iOS/Android product unless explicitly asked.
- Do not start extra long-running servers if 5173 is already serving.

## Scripts

- `npm run lint` — `tsc --noEmit`
- `npm run build` — Vite client + bundled Express
- `npm run expo` — mobile shell (needs web server running)
