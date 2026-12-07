# Wellbeing Hub

A friendly, interactive website for a **Year 7–9 Wellbeing Passion Project** on the topic **Personal Strengths**, with one-time setup, level-based difficulty, daily quests, badges and streaks.

Built as HTML + CSS + JavaScript with one tiny **Node server** for accounts and the shared leaderboard. No build step. It stores data in local JSON files by default; set `DATABASE_URL` to use PostgreSQL (Neon) instead. The pages can be hosted for free on GitHub Pages, Netlify or similar; run the included server to turn on accounts and the global board.

---

## Folder structure

```
Wellbeing CAT/
├── index.html          # Homepage, daily quests, feature cards, privacy, CTA
├── strengths.html      # Feature 1: strengths survey (6 questions picked from a bank)
├── hobbies.html        # Feature 2: hobbies survey (8 questions picked from a bank, interest-weighted)
├── good.html           # Feature 3: 15 kind challenges + "Picked for you"
├── games.html          # Feature 4: ten games + Year 7/8/9 difficulty bar
├── progress.html       # Feature 5: dashboard, profile editor, badges, streak
├── bingo.html          # Kindness Bingo (5 × 5 real-world missions)
├── mood.html           # Mood check-in + gratitude jar
├── avatar.html         # CSS-drawn character creator + badge shelf
├── leaderboard.html    # Global leaderboard (real accounts only)
├── server.js           # Static server + accounts + scores API (JSON or Postgres)
├── package.json        # `npm start` shortcut for the server
├── package-lock.json   # Locked dependency versions
├── .env.example        # Copy to .env and add DATABASE_URL
├── data/               # JSON mode only: users.json, scores.json, session-secret.json
├── assets/
│   ├── bemin-logo.png       # Official Bemin Secondary College logo (header + footer)
│   └── bemin-favicon.png    # Official Bemin mark, resized for browser tabs
├── css/
│   ├── styles.css      # Core tokens: light Bemin palette, typography, layout, components
│   ├── pro.css         # Final skin loaded on every page: minimal light theme, icons, polish
│   ├── surveys.css     # Survey screens, options and result cards
│   ├── games.css       # Game cards, quiz, memory, Tic Tac Toe, Snake, Sequence
│   ├── pages.css       # Challenges and progress dashboard
│   ├── extras.css      # Onboarding, daily tasks, badges, profile card, level bar
│   ├── bingo.css       # Bingo card and mission squares
│   ├── mood.css        # Mood choices, week strip and gratitude jar
│   ├── avatar.css      # Character preview and control swatches
│   └── leaderboard.css # Score tabs, rows and alias form
├── js/
│   ├── app.js          # Shared nav + footer, reveals, toast and storage helpers
│   ├── auth.js         # Sign-up / sign-in, session and automatic score sync
│   ├── profile.js      # One-time entry form + visit streak
│   ├── badges.js       # Badge definitions and unlocking
│   ├── daily.js        # Three fresh tasks each day, based on interests
│   ├── survey-engine.js# Shared survey UI, scoring, saving and results
│   ├── strengths-data.js / hobbies-data.js  # Real questions + result copy
│   ├── iq-data.js      # Adaptive IQ-style bank, 10 difficulty levels
│   ├── mini-data.js    # Emoji Guess, Word Scramble and Would You Rather content
│   ├── strengths.js / hobbies.js            # Tiny page starters
│   ├── bingo.js / mood.js / avatar.js       # New activity behaviour
│   ├── leaderboard.js / leaderboard-config.js # Total-points board + API endpoints
│   └── good.js / games.js / progress.js     # Feature behaviour
└── README.md           # This file
```

Every page loads `app.js` → `profile.js` → `badges.js` → `daily.js` → `auth.js` before its own feature script. The two surveys share `js/survey-engine.js`, so question flow, scoring and saving are identical on both pages.

---

## How to view it

**Easiest:** double-click `index.html` to open it in your browser.

**Recommended (nicer URLs):**

```bash
cd "Wellbeing CAT"
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

**Accounts + global leaderboard:** run `npm install` once, then `node server.js` (or `npm start`) and visit <http://localhost:3000/leaderboard.html>. Sign up with a username (that is exactly what appears on the board) and you join automatically. See **DEPLOYMENT.md** for hosting.

---

## Connecting Neon PostgreSQL

The server uses local JSON files unless `DATABASE_URL` is set. Add a Neon connection string and accounts, best scores and the session secret are stored in Postgres instead.

1. Create a project at [neon.tech](https://neon.tech) and copy the **pooled** connection string (its host contains `-pooler`). It looks like `postgresql://USER:PASSWORD@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require`.
2. Install the one dependency: `npm install`.
3. Copy `.env.example` to `.env` (or `.env.local`) and paste your string into `DATABASE_URL`. `NEON_DATABASE_URL` and `POSTGRES_URL` are also accepted if your host uses those names. Or pass it directly:
   ```bash
   DATABASE_URL="postgresql://..." npm start
   ```
4. Start the server. On first run it creates the `wellbeing_users`, `wellbeing_scores` and `wellbeing_meta` tables automatically and logs `Storage: PostgreSQL via ...`.
5. Check the connection and tables directly:
   ```bash
   npm run db:check
   ```
   It prints each table and says `Neon/PostgreSQL connection: OK` when everything is ready.
6. Check <http://localhost:3000/api/health>. It should return `{"ok":true,"storage":"postgres","database":"ok"}`.

Notes:

- Never commit `.env` or `.env.local` — both are already in `.gitignore`.
- The sign-in cookie is signed with a secret saved in `wellbeing_meta`. Set `SESSION_SECRET` to the same 32+ character value on every server instance if you run more than one.
- On Render or another host, add `DATABASE_URL` in that service's **Environment** settings instead of using a persistent disk.
- The database starts empty. Existing accounts in `data/users.json` are not copied automatically; remove `DATABASE_URL` to keep using JSON mode if you need them.
- `PGSSL=no-verify` keeps TLS on but skips certificate checks for hosts Node does not trust. `PGSSL=disable` turns TLS off for a local database.

---

## What works now

| Feature | What happens |
| --- | --- |
| One-time entry | First visit asks for name, age, year level (7/8/9) and interests. Saved locally and remembered on every page. Edit any time from **My Progress**. |
| Difficulty | IQ Challenge adapts from level 1 to 10 based on your answers, up to 50 questions, then gives a rough game-style IQ estimate. Its bank mixes maths, science, geography, history, vocabulary, spatial reasoning, data, ratios and riddles. Quick Maths draws from a wider topic mix too — money, time, fractions, averages, ratio, geometry, algebra, standard form and more. Change the starting year from the bar on the games page. |
| Surveys | Six strengths questions and eight hobbies questions, each picked at random from a larger bank, with real scoring and friendly results. Hobby results give a small boost to hobbies linked to the interests entered at setup. |
| Challenges | 15 real kind challenges with filters, done/undo, strength tips and three interest-based picks. |
| Daily quests | Three fresh prompts each day on the homepage, chosen from saved interests and worded for the chosen year level. |
| Journey | A 12-step path across the whole hub. One survey now moves you about 8% instead of 25%. |
| Badges | 34 achievements unlock quietly after surveys, games, challenges, daily quests, streaks and bingo. Shown on **My Progress**. |
| Streak | Visit streak counts consecutive days and is shown on the homepage and dashboard. |
| Privacy | Everything except your account and best scores lives in this browser under `wellbeingHub:` keys. **Clear my data** removes local data; the server account can be left in place. |
| Accounts | Sign up anywhere with a username + password. Your username is what the board shows. Signing in adds you to the board straight away. |
| Global leaderboard | One ranking by total points across all activities. Your best scores sync automatically as you play. No demo players, bots or anonymous aliases. |

---

## Build history

| Step | What was built |
| --- | --- |
| ✅ 1 | Homepage, navigation, design system, working placeholder pages |
| ✅ 2 | Discover Your Strengths survey + results (6 real questions, drawn from a bank) |
| ✅ 3 | Discover Your Hobbies survey + recommendations (8 real questions, drawn from a bank) |
| ✅ 4 | What Good Can You Do? challenges (15 real challenges with filters) |
| ✅ 5 | Ten playable games with saved best scores and real IQ questions |
| ✅ 6 | Personal Progress dashboard + clear data |
| ✅ 7 | Polish wording, responsive layout and DOM-level audit (`test-site.js`, 143 checks) |
| ✅ 8 | One-time profile, Year 7/8/9 difficulty, daily quests, badges, interest picks, streak counter |

> All ten pages are **live**. Surveys ask real questions, games are playable and every result is saved locally for the Progress page.

---

## Quick &amp; replayable activities (added for real student use)

| Activity | What it does |
| --- | --- |
| Ten games | The original four plus **Emoji Guess**, **Word Scramble**, **Would You Rather?**, **Tic Tac Toe** (vs bot or two players), **Snake** (edges wrap around) and **Sequence Flash** — short, replayable and saved like the others. Memory Match has 10 levels, growing from 6 to 24 cards. |
| Kindness Bingo | A fresh 5 × 5 card of 24 real-world kind missions plus a free centre. Detect rows, columns and diagonals; stamps and total kind acts are saved. |
| Mood &amp; Gratitude | Five daily mood choices with gentle ideas, a 7-day check-in strip and a private gratitude jar. Includes a clear "not a mental health service" note. |
| My Character | A CSS-drawn character with skin, hair, eyes, outfit, accessory and background choices. Earned badges appear on the character's shelf. |
| Leaderboard | **Global board for real accounts only.** Create a username to join; best scores from all 15 activities (including both completed surveys) are added automatically and the player with the most total points is first for everyone. Signing out hides you from the board while keeping your points for next time, and a new account on the same device always starts at zero. |
| More badges | More achievements for the new games, bingo lines, gratitude, check-ins, character and leaderboard scores. The journey now has 12 steps. |

Local activity data stays on the device. The only server data is your username, a password hash, and the best score from each activity you play after signing in. See **DEPLOYMENT.md** before putting it on the school website.

---

## Design system quick reference

Defined at the top of `css/styles.css` in `:root`, with final overrides in `css/pro.css`:

- **Light surfaces** `#ffffff` / `#f6faf9` with navy text `#10284b`
- **Bemin green** `#2a7c6f` — main actions, links, highlights and focused states
- **Bemin blue** `#005394`, **gold** `#f6b319`, **red** `#ab0634` — supporting accents
- **Soft corners** via `--radius-sm` (6px), `--radius` (8px), `--radius-lg` (12px)
- **Minimal depth** via thin borders and light shadows; decorative emoji are replaced by numbered chips
- **Fonts** Space Grotesk for headings, Inter for body copy, IBM Plex Mono for labels

Palette and logo come from [Bemin Secondary College](https://www.beminsc.vic.edu.au/) (site palette and official horizontal logo / favicon). The logo is shown beside the hub name in the shared header and footer rendered by `js/app.js`.

Reusable classes you can use on any new page:

- `.btn`, `.btn--primary`, `.btn--secondary`, `.btn--outline`, `.btn--light`
- `.card`, `.feature-grid`, `.step`, `.chip`, `.callout`, `.cta-panel`
- `.progress` + `.progress__bar` (set the bar's `style="width: X%"`)
- `.eyebrow`, `.gradient-text`, `.toast`, `[data-reveal]`
- `.onboarding`, `.interest-chip`, `.daily-panel`, `.badge-grid`, `.level-chip`, `.picked-note`

---

## Privacy promise

The setup screen asks for a first name, age, year level and interests. These are stored only in the browser's `localStorage`, with keys prefixed `wellbeingHub:` via `WellbeingHub.storage`. Local progress is scoped to the signed-in account (`wellbeingHub:u:<account id>:...`), so switching accounts on one device never shares points or profile details. Nothing from the setup screen or surveys is sent anywhere. The leaderboard account stores only a username, a salted password hash and best scores — never a real name, age, year group or answer. The **Clear my data** button on the Progress page deletes local saved values and cannot be undone.

---

## Tone reminders

- Everyone has different strengths — never rank or judge users.
- Say "a strength you might already have", not "you are bad at…".
- Games are for fun and practice, **not** official IQ tests.
- Keep sentences short and friendly for Year 7–9 readers.
