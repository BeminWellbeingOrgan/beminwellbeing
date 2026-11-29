# Putting Wellbeing Hub on the school website

Good news: this is a plain static site (HTML + CSS + JavaScript). No build step,
no installs, no accounts. It works from any web server.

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

## 3. Leaderboard: private or shared?

### Default — private demo (safe to launch with)

`js/leaderboard-config.js` has `enabled: false`. That means:

- students publish an alias + score;
- entries are stored only in that browser under `wellbeingHub:leaderboardMine`;
- the board also shows clearly labelled demo scores so the page is not empty;
- nothing is sent anywhere.

### Turning on a real shared class board

Only do this after the school has approved where scores will be stored.

1. Ask IT for a small JSON endpoint over HTTPS that accepts:

   **GET** `https://your-endpoint/scores` → returns either an array or `{ "rows": [...] }`:

   ```json
   [
     { "alias": "Brave Otter", "activity": "iq", "score": 9, "at": "2026-11-27T10:30:00.000Z" }
   ]
   ```

   **POST** `https://your-endpoint/scores` with:

   ```json
   { "alias": "Brave Otter", "activity": "emoji", "score": 8, "at": "2026-11-27T10:30:00.000Z" }
   ```

   It should reply `200 OK` with `{"ok": true}` (or the updated rows).

2. In `js/leaderboard-config.js` set:

   ```js
   enabled: true,
   endpoint: "https://your-endpoint/scores"
   ```

3. IT should validate the three fields, cap alias length at 20 characters,
   reject nonsense scores, and provide a way for staff to remove unkind aliases.
   **Do not store names, year groups, survey answers or free-text notes.**

If the endpoint is unreachable, the page still works: it shows the student's own
local scores and a friendly warning instead of breaking.

---

## 4. Safeguarding checklist before you go live

- [ ] School leadership has seen the site and approved the wording.
- [ ] The "not a mental health service" note on `mood.html` is kept.
- [ ] The leaderboard says "use a nickname, not your real name".
- [ ] Staff know who can moderate leaderboard aliases (if shared mode is on).
- [ ] Privacy wording is accurate: only `localStorage` keys prefixed `wellbeingHub:` are used.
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
7. Leaderboard: publish a score; switch between activity tabs.
8. Progress page shows all of the above and **Clear my data** resets everything.

Nothing is sent to a server unless you explicitly enable the shared leaderboard.
