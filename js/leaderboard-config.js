/* ============================================================
   Wellbeing Hub — leaderboard settings
   ------------------------------------------------------------
   DEFAULT (enabled: true) = global board served by server.js.
   Anyone who opens the site, anywhere in the world, can publish
   an alias + score and see everyone else's scores. No sign-in.

   Only alias, activity, score and time are stored — never a real
   name, age, year group, survey answer or other personal detail.

   If the site is hosted separately from the server (e.g. GitHub
   Pages), replace endpoint with the full HTTPS URL of the API:
   "https://your-server.example/api/scores"

   Set enabled: false to keep scores private to each device.
   If the API is unreachable, the page falls back to a private
   on-device board. See DEPLOYMENT.md for hosting details.
   ============================================================ */

window.WellbeingHubLeaderboardConfig = {
  enabled: true,
  endpoint: "/api/scores",
  // No sample people: the board stays empty until real users join.
  demoRows: []
};
