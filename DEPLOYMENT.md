# Putting Wellbeing Hub on the school website

Good news: the pages are plain static HTML + CSS + JavaScript. One tiny,
zero-dependency Node server (`server.js`) powers the shared leaderboard. No build
step, no installs, no accounts. It works from any web server.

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

## 3. Leaderboard: global and account-free

The leaderboard is **on by default** and shared worldwide: anyone who opens the
site can publish an alias + score and see everyone else's scores. No sign-in,
no names, no personal details. The board starts empty — real players fill it.

### How it works

1. `js/leaderboard-config.js` has `enabled: true` and `endpoint: "/api/scores"`.
2. `server.js` serves the site and that endpoint. Start it with `node server.js`
   (or `npm start`), optionally setting `PORT`. Scores are saved to
   `data/scores.json` on the server, created on first publish.
3. The server accepts only alias (1–20 characters), activity (a fixed list),
   score (a finite number between 0 and 1,000,000) and time. It allows 20
   publishes per minute per IP. It never asks for a name, age, year group or
   survey answer.
4. If the endpoint cannot be reached, the page quietly switches to a private
   on-device board — students never get an error page.

### Hosting options

- **Everything on one server (easiest for a global board):** upload the whole
  folder to a host that runs Node with a persistent disk for `data/scores.json`
  (a VPS, or a platform with a persistent volume). Set `PORT` if the host asks
  for it. The site and API share an origin, so nothing else needs editing.
- **Pages kept static (GitHub Pages / Netlify) + API elsewhere:** deploy
  `server.js` separately, then set `endpoint` in `js/leaderboard-config.js` to
  the full HTTPS URL, e.g. `"https://your-server.example/api/scores"`.
  Cross-origin requests are allowed. Use HTTPS for both — browsers block HTTP
  APIs from HTTPS pages.
- **No shared board at all:** set `enabled: false`. Scores stay in that browser.

### Keeping it kind

- Check `data/scores.json` occasionally and delete rows with unkind aliases;
  the board reloads from the file on every visit.
- Back up that file if you want to keep scores across server rebuilds.
- Remind students to use nicknames, never real names.

If you already have your own JSON API, point `endpoint` at it. It should answer
GET with an array (or `{ "rows": [...] }`) and accept the same POST format:

```json
{ "alias": "Brave Otter", "activity": "emoji", "score": 8, "at": "2026-11-27T10:30:00.000Z", "clientId": "optional-client-id" }
```

`clientId` is optional: echoing it back in the stored rows lets the page avoid
showing a published score twice.

---

## 4. Safeguarding checklist before you go live

- [ ] School leadership has seen the site and approved the wording.
- [ ] The "not a mental health service" note on `mood.html` is kept.
- [ ] The leaderboard says "use a nickname, not your real name".
- [ ] Staff know who can moderate leaderboard aliases in `data/scores.json`.
- [ ] Privacy wording is accurate: only `wellbeingHub:` localStorage keys on device, plus alias + activity + score on the leaderboard server.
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
7. Leaderboard: publish a score from two different browsers/devices; both appear for everyone. Switch between activity tabs.
8. Progress page shows all of the above and **Clear my data** resets everything.

Only published alias + score pairs are sent to the leaderboard server. Everything else stays on the device.
