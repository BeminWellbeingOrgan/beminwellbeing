/* ============================================================
   Wellbeing Hub — leaderboard settings

   The board is powered by server.js. There are no sample people
   and no demo rows: every account that signs up is added automatically
   and the board is ranked by total points across all activities.

   If the site is hosted separately from the server, replace the
   endpoints with the full HTTPS URL of the same server:
     "https://your-server.example/api/scores"
     "https://your-server.example/api/leaderboard"
     "https://your-server.example/api/me"
   Keep both on the same server so the sign-in cookie is sent.
   ============================================================ */

window.WellbeingHubLeaderboardConfig = {
  endpoint: "/api/scores",
  leaderboardEndpoint: "/api/leaderboard",
  meEndpoint: "/api/me"
};
