# Wellbeing Hub

A friendly, interactive website for a **Year 7–9 Wellbeing Passion Project** on the topic **Personal Strengths**, with one-time setup, level-based difficulty, daily quests, badges and streaks.

Built as HTML + CSS + JavaScript with one tiny **zero-dependency Node server** for the shared leaderboard. No build step, no installs, no accounts. The pages can be hosted for free on GitHub Pages, Netlify or similar; run the included server to turn on the global board.

---

## Folder structure

```
Wellbeing CAT/
├── index.html          # Homepage, daily quests, feature cards, privacy, CTA
├── strengths.html      # Feature 1: 10-question strengths survey
├── hobbies.html        # Feature 2: 8-question hobbies survey (interest-weighted)
├── good.html           # Feature 3: 15 kind challenges + "Picked for you"
├── games.html          # Feature 4: ten games + Year 7/8/9 difficulty bar
├── progress.html       # Feature 5: dashboard, profile editor, badges, streak
├── bingo.html          # Kindness Bingo (5 × 5 real-world missions)
├── mood.html           # Mood check-in + gratitude jar
├── avatar.html         # CSS-drawn character creator + badge shelf
├── leaderboard.html    # Global, alias-only scoreboard
├── server.js           # Zero-dependency static server + /api/scores
├── package.json        # `npm start` shortcut for the server
├── data/               # Created at runtime: scores.json (global board)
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
│   ├── profile.js      # One-time entry form + visit streak
│   ├── badges.js       # Badge definitions and unlocking
│   ├── daily.js        # Three fresh tasks each day, based on interests
│   ├── survey-engine.js# Shared survey UI, scoring, saving and results
│   ├── strengths-data.js / hobbies-data.js  # Real questions + result copy
│   ├── iq-data.js      # Adaptive IQ-style bank, 10 difficulty levels
│   ├── mini-data.js    # Emoji Guess, Word Scramble and Would You Rather content
│   ├── strengths.js / hobbies.js            # Tiny page starters
│   ├── bingo.js / mood.js / avatar.js       # New activity behaviour
│   ├── leaderboard.js / leaderboard-config.js # Scoreboard + plug-in backend
│   └── good.js / games.js / progress.js     # Feature behaviour
└── README.md           # This file
```

Every page loads `app.js` → `profile.js` → `badges.js` → `daily.js` before its own feature script. The two surveys share `js/survey-engine.js`, so question flow, scoring and saving are identical on both pages.

---

## How to view it

**Easiest:** double-click `index.html` to open it in your browser.

**Recommended (nicer URLs):**

```bash
cd "Wellbeing CAT"
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

**Global leaderboard:** run `node server.js` (or `npm start`) and visit <http://localhost:3000/leaderboard.html>. Anyone who can reach your server can publish and see scores — no sign-in required. See **DEPLOYMENT.md** for hosting.

---

## What works now

| Feature | What happens |
| --- | --- |
| One-time entry | First visit asks for name, age, year level (7/8/9) and interests. Saved locally and remembered on every page. Edit any time from **My Progress**. |
| Difficulty | IQ Challenge adapts from level 1 to 10 based on your answers, up to 50 questions, then gives a rough game-style IQ estimate. Quick Maths generates easier sums for Year 7, two-step/division for Year 8 and algebra, indices, percentages and gradients for Year 9. Change the starting year from the bar on the games page. |
| Surveys | 10 strengths questions and 8 hobbies questions with real scoring and friendly results. Hobby results give a small boost to hobbies linked to the interests entered at setup. |
| Challenges | 15 real kind challenges with filters, done/undo, strength tips and three interest-based picks. |
| Daily quests | Three fresh prompts each day on the homepage, chosen from saved interests and worded for the chosen year level. |
| Journey | A 12-step path across the whole hub. One survey now moves you about 8% instead of 25%. |
| Badges | 34 achievements unlock quietly after surveys, games, challenges, daily quests, streaks and bingo. Shown on **My Progress**. |
| Streak | Visit streak counts consecutive days and is shown on the homepage and dashboard. |
| Privacy | Everything except published leaderboard scores lives in this browser under `wellbeingHub:` keys. **Clear my data** removes all of it, including the profile, and asks the setup questions again. |
| Global leaderboard | Publish an alias + best score; anyone, anywhere can see and join without an account. If the API is offline, the board falls back to private on-device scores. |

---

## Build history

| Step | What was built |
| --- | --- |
| ✅ 1 | Homepage, navigation, design system, working placeholder pages |
| ✅ 2 | Discover Your Strengths survey + results (10 real questions) |
| ✅ 3 | Discover Your Hobbies survey + recommendations (8 real questions) |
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
| Leaderboard | **Global shared board by default.** Publish an alias + one score; anyone, anywhere can see it. Falls back to a private on-device board if the API is unavailable. Set `enabled: false` in `js/leaderboard-config.js` to opt out. |
| More badges | More achievements for the new games, bingo lines, gratitude, check-ins, character and published scores. The journey now has 12 steps. |

Everything is account-free and local-first, apart from the alias + score pairs published to the global board. See **DEPLOYMENT.md** before putting it on the school website.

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

The setup screen asks for a first name, age, year level and interests. These are stored only in the browser's `localStorage`, with keys prefixed `wellbeingHub:` via `WellbeingHub.storage`. Nothing from the setup screen or surveys is sent anywhere, and there are no accounts or emails. The only data sent to a server is an alias + activity + score if a student chooses to publish to the global leaderboard. The **Clear my data** button on the Progress page deletes every saved value (including the profile) and cannot be undone.

---

## Tone reminders

- Everyone has different strengths — never rank or judge users.
- Say "a strength you might already have", not "you are bad at…".
- Games are for fun and practice, **not** official IQ tests.
- Keep sentences short and friendly for Year 7–9 readers.
