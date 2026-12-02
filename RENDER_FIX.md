# Fix the live Render site

The live site at `https://beminwellbeing.onrender.com` is currently a **Static
Site**. A Static Site only serves files. It cannot run `server.js`, so these
addresses return `Not Found`:

- `/api/register`
- `/api/login`
- `/api/me`
- `/api/leaderboard`
- `/api/scores`

That is why sign-in and the leaderboard do not work on the live site, even
though the files look up to date. The site must run as a **Web Service**.

## Fix it in the Render dashboard

1. Open <https://dashboard.render.com>.
2. Open the existing **beminwellbeing** service.
3. Go to **Settings → Name** and rename it to `beminwellbeing-old`. This frees
   the `beminwellbeing.onrender.com` address.
4. Click **New → Web Service**.
5. Connect the `veerbarot/beminwellbeing` GitHub repository.
6. Use these settings:
   - **Name:** `beminwellbeing`
   - **Runtime:** Node
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Health check path:** `/api/health`
7. Add an environment variable:
   - **Key:** `DATABASE_URL`
   - **Value:** your Neon pooled connection string (starts with
     `postgresql://...`).
8. Click **Create Web Service** and wait for the deploy to finish.
9. Open <https://beminwellbeing.onrender.com/api/health>. It should return JSON
   containing `"ok": true`, not `Not Found`.
10. Test <https://beminwellbeing.onrender.com/leaderboard.html>: create an
    account, then refresh the board. The new username should appear immediately,
    even with zero points.

You can delete `beminwellbeing-old` once the new service is working.

## Or use the blueprint

This repository includes `render.yaml`. After renaming or deleting the old
Static Site, use **New → Blueprint**, connect the repository, and enter the
`DATABASE_URL` value when Render asks for it.

## If you want to keep the Static Site

It is possible to keep the Static Site for the pages and run the API on a
separate Render Web Service. In that case, set all six endpoint values in
`js/leaderboard-config.js` to the API's HTTPS address, for example:

```js
window.WellbeingHubLeaderboardConfig = {
  endpoint: "https://beminwellbeing-api.onrender.com/api/scores",
  leaderboardEndpoint: "https://beminwellbeing-api.onrender.com/api/leaderboard",
  meEndpoint: "https://beminwellbeing-api.onrender.com/api/me",
  registerEndpoint: "https://beminwellbeing-api.onrender.com/api/register",
  loginEndpoint: "https://beminwellbeing-api.onrender.com/api/login",
  logoutEndpoint: "https://beminwellbeing-api.onrender.com/api/logout"
};
```

Then push and redeploy the Static Site. The one-service setup above is simpler
and keeps everything on the same address.
