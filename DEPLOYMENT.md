# Putting Wellbeing Hub on the school website

Good news: the pages are plain static HTML + CSS + JavaScript. One tiny Node
server (`server.js`) powers accounts and the shared leaderboard. No build step;
`npm install` pulls in `pg` for database mode. It works from any web server.

---

## 1. Choose how it appears

### Option A — host it separately and link to it (easiest, recommended)

1. Create a GitHub repository and upload this whole folder.
2. **Settings → Pages → Source:** `Deploy from a branch` → `main` → `/root` → Save.
3. You get a URL like `https://yourschool.github.io/wellbeing-hub/`.
4. Add a button on the school website linking to that URL (open in a new tab).

Netlify, Vercel or the school's own web host work the same way: drag in the folder.

### Option B — show it inside a school page (iframe)

If the school uses Google Sites, Canvas, WordPress or similar and will not upload
a folder, embed it:

```html
<iframe
  src="https://yourschool.github.io/wellbeing-hub/"
  title="Wellbeing Hub"
  style="width:100%;height:900px;border:0;"
  loading="lazy"
></iframe>
```

Notes:

- Give the iframe room — about `900px` on desktop. On phones it can be shorter.
- Some Google Sites/Canvas setups strip iframes. If that happens, use Option A
  and link out instead.
- Always use an **https://** URL, not a local file path.

### Option C — upload to the school's web server

Upload the folder as-is (including `css/` and `js/`) into a subfolder such as
`/wellbeing/`. All links are relative, so nothing needs editing. Visit
`https://www.school.example/wellbeing/` to check it.

---

## 2. Make it feel like the school's own

A few quick edits before launch:

| What | Where |
| --- | --- |
| Navigation label and footer | `js/app.js` → `NAV_ITEMS` and `renderFooter()` |
| Page titles / descriptions | the `<title>` and `<meta name="description">` tags in each `.html` file |
| "Year 7–9 Passion Project" label | `index.html` hero eyebrow and `js/app.js` footer text |
| "Made with care" footer line | `js/app.js` → `footer__bottom` |
| School logo | already included: `assets/bemin-logo.png` is rendered in `.brand` by `js/app.js`; swap the file to use a different logo |

If the school blocks Google Fonts, the pages still work — they fall back to
system fonts. You can remove the three font `<link>` tags in each HTML file.

---

## 3. Leaderboard: real accounts only

The leaderboard is shared worldwide and shows **only real accounts**. There are
no demo rows, bots, aliases or anonymous scores. Signing up puts a username on
the board immediately; best scores from all 15 activities (including both
completed surveys) sync automatically and one total ranking is shown to everyone.
Signing out removes that player from the board without deleting their scores — signing back in restores the same
points exactly where they left off. Local progress is stored per account, so a
brand-new account made on the same device starts at zero.

### Database setup (Neon, recommended)

The server reads `DATABASE_URL` (or `NEON_DATABASE_URL` / `POSTGRES_URL`). When
one is set, accounts and scores live in PostgreSQL instead of local files, so no
persistent disk is needed.

1. Create a project at <https://neon.tech> and copy the **pooled** connection
   string from **Connect** (its host contains `-pooler`).
2. Add it to the server's environment as `DATABASE_URL`, e.g.
   `postgresql://USER:PASSWORD@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require`.
   Locally, copy `.env.example` to `.env` (or `.env.local`) and paste it there.
3. Deploy or restart. On first boot the server creates `wellbeing_users`,
   `wellbeing_scores` and `wellbeing_meta` automatically.
4. Run `npm run db:check` locally to confirm the connection and all three
   tables, or open `/api/health`. It should return
   `{"ok":true,"storage":"postgres","database":"ok"}`.

Set the same `SESSION_SECRET` (32+ characters) on every instance if you run more
than one; otherwise the generated secret is saved in `wellbeing_meta`. The
database starts empty, so existing JSON accounts are not copied automatically.
Remove `DATABASE_URL` to go back to JSON-file storage.

### How it works

1. `js/leaderboard-config.js` points at `/api/leaderboard`, `/api/scores` and
   `/api/me` on the same server.
2. `server.js` serves the site and those endpoints. Run `npm install` once,
   then start it with `node server.js` (or `npm start`), optionally setting
   `PORT`.
3. Storage depends on `DATABASE_URL`:
   - **Set:** accounts are rows in `wellbeing_users`, best scores in
     `wellbeing_scores`, and the cookie secret in `wellbeing_meta`.
   - **Not set:** accounts are stored in `data/users.json`, scores in
     `data/scores.json`, and the cookie secret in `data/session-secret.json`.
4. The API accepts a username (2–20 characters, letters/numbers/space/._-), a
   password (4–100 characters), an activity from the fixed list and a finite
   score between 0 and 1,000,000. Old demo names such as "Brave Otter" are
   rejected. Auth is limited to 10 attempts/minute/IP; scores to 20/minute/IP.
   No real name, age, year group or survey answer is stored.
5. Only the best result per account per activity is kept. Points from all
   activities are added for the board (Reaction Rush converts a fast time into
   points). A score that is not an improvement is ignored.
6. If the API cannot be reached, the board shows an error message; local game
   scores still stay on the device and sync on the next successful visit.

### Hosting options

- **Everything on one server + Neon (recommended):** upload the whole folder to
  a host that runs Node, add a Neon project and set `DATABASE_URL` as described
  above. Set `PORT` if the host asks for it. No persistent disk is needed. The
  site and API share an origin, so nothing else needs editing. Use HTTPS so the
  sign-in cookie is secure. Without `DATABASE_URL`, mount a persistent disk and
  set `DATA_DIR` instead.
- **Pages kept static (GitHub Pages / Netlify) + API elsewhere:** deploy
  `server.js` separately and set all three endpoints in
  `js/leaderboard-config.js` to the full HTTPS URL of that server, e.g.
  `"https://your-server.example/api/leaderboard"`. Keep them on the same host
  as `/api/register`, `/api/login`, `/api/logout`, `/api/me` and `/api/scores`.
  Both sites must be HTTPS for the cookie to be sent cross-site.
- **No shared board at all:** host the static pages without running `server.js`.
  Games and local progress still work; the board cannot load.

### Keeping it kind

- Check the `wellbeing_users` and `wellbeing_scores` tables occasionally (or
  `data/users.json` and `data/scores.json` in JSON mode) and remove accounts or
  scores that break the rules; the board reloads from storage.
- With Neon, use its branches and backup features. In JSON mode, back up the
  whole `data/` folder if you want to keep accounts and scores across server
  rebuilds. In either mode, changing `SESSION_SECRET` (or removing the stored
  secret) signs everyone out.
- Remind students that their username is public on the board, so do not use a
  real name.

### API shape (if you build your own backend)

- `POST /api/register` and `POST /api/login` take
  `{ "username": "AlexG", "password": "..." }` and return
  `{ "ok": true, "user": { "id": "...", "username": "AlexG", "joinedAt": "..." } }`
  with a session cookie.
- `GET /api/me` returns `{ "user": ... }` or `{ "user": null }`.
- `POST /api/logout` clears the cookie.
- `GET /api/leaderboard` returns
  `{ "rows": [{ "userId": "...", "username": "AlexG", "total": 42, "activities": 3, "best": { "iq": 9 } }], "me": "..."|null }`.
  Sort `rows` by `total` descending. Every real account is included, even with
  zero points, so a new player always appears after signing in.
- `POST /api/scores` (signed in only) takes
  `{ "activity": "emoji", "score": 8, "at": "2026-11-27T10:30:00.000Z" }`
  and stores the best score for that account and activity.

### If a friend already put it on Render with a custom domain

Changes only go live when they are pushed to the GitHub repo that Render
deploys. Also, the old static-file setup cannot run accounts: Render must run
`server.js` as a **Web Service**, not a Static Site. See `RENDER_FIX.md` for a
step-by-step dashboard fix and the included `render.yaml` blueprint.

1. Push these changes to that repo's `main` branch. Render auto-deploys.
2. In Render → the service → **Settings**:
   - Runtime: **Node**
   - Build command: `npm install` (there are no packages, but this is harmless)
   - Start command: `npm start`
   - It already sets `PORT`; `server.js` uses it automatically.
3. Add environment variable `DATABASE_URL` with the Neon pooled connection
   string. The tables are created on the next deploy, so no persistent disk is
   needed. (Without `DATABASE_URL`, add a persistent disk at `/data` plus
   `DATA_DIR=/data` instead; otherwise every restart wipes the JSON files.)
4. Keep the friend's custom domain on this Web Service (Render → **Custom
   Domains**), and make sure it is `https://`.
5. Test `https://their-domain/leaderboard.html`: sign up, then play a game and
   check the score appears without pressing publish.

If the domain currently serves a **Static Site** elsewhere (GitHub Pages,
Netlify, etc.) and the API runs on a different Render URL, set all three URLs in
`js/leaderboard-config.js` to the Render HTTPS URL. Both pages must be HTTPS or
the sign-in cookie will not be sent; hosting the site and API on the same
service is simpler and recommended.

### If the site is on GitHub Pages right now

GitHub Pages cannot run `server.js`. Pushing code updates the pages, but
`/api/me`, `/api/leaderboard` and `/api/scores` return 404, so accounts will not
work until an API server is added:

1. Deploy `server.js` as a **Web Service** (Render or any Node host) with a
   persistent `DATA_DIR`, as described above. Give it an HTTPS URL.
2. In `js/leaderboard-config.js`, set all three endpoints to that URL, e.g.
   `https://wellbeing-api.onrender.com/api/scores`,
   `https://wellbeing-api.onrender.com/api/leaderboard` and
   `https://wellbeing-api.onrender.com/api/me`, then push.
3. Both the GitHub Pages site and the API must be `https://`. The server now
   sends `SameSite=None; Secure` cookies when the request comes from another
   domain, so sign-in works cross-domain.
4. Better long-term: move the custom domain from GitHub Pages to the Web Service
   so pages and API share one origin, then leave the config endpoints as
   `/api/...`.

---

## 4. Safeguarding checklist before you go live

- [ ] School leadership has seen the site and approved the wording.
- [ ] The "not a mental health service" note on `mood.html` is kept.
- [ ] The leaderboard explains that the username is public and real names should not be used.
- [ ] Staff know who can moderate accounts and scores (Neon tables, or `data/users.json` and `data/scores.json` in JSON mode).
- [ ] Privacy wording is accurate: only `wellbeingHub:` localStorage keys on device, plus username, password hash and best scores on the server.
- [ ] The **Clear my data** button on `progress.html` has been tested.
- [ ] Tested on a school laptop, a phone and the school's browser settings.
- [ ] Checked that links open correctly when embedded (add `target="_blank"` to the outer school link if needed).
- [ ] Accessibility spot-check: keyboard navigation, focus outlines, readable font sizes.

---

## 5. Quick test after upload

Tick through these in the browser:

1. First visit asks for name, age, year level and interests.
2. Strengths and hobbies surveys finish and show results.
3. All ten games open, play and save a best score.
4. Bingo: stamp a square, get a line, refresh — stamp survives.
5. Mood: save a check-in and a gratitude note, refresh — both survive.
6. Avatar: change options, save, refresh — look survives and badge shelf updates.
7. Leaderboard: create an account with a username; it appears immediately with 0 points. Play a game in another tab and the score appears on the board without pressing publish. Sign in as the same user on a second device — the same total appears.
8. Sign out: the account disappears from the board. Sign back in: it returns with exactly the same points. Create a brand-new account on the same device: it starts at 0, not with the previous account's points.
9. Progress page shows all of the above and **Clear my data** resets local data.

Only the username, a password hash and best scores are sent to the leaderboard server. Everything else stays on the device.
