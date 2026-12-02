/* ============================================================
   Wellbeing Hub — leaderboard settings

   The board is powered by server.js. There are no sample people
   and no demo rows: every account that signs up is added automatically
   and the board is ranked by total points across all activities.

   If the pages are on GitHub Pages / a static host and the API runs
   elsewhere, replace ALL SIX endpoints with the full HTTPS URL of
   that server, e.g. "https://api.example.com/api/scores". Both must
   be HTTPS — GitHub Pages is HTTP-insecure otherwise and the sign-in
   cookie will not be sent. Same-origin hosting is simpler.
   ============================================================ */

window.WellbeingHubLeaderboardConfig = {
  endpoint: "/api/scores",
  leaderboardEndpoint: "/api/leaderboard",
  meEndpoint: "/api/me",
  registerEndpoint: "/api/register",
  loginEndpoint: "/api/login",
  logoutEndpoint: "/api/logout"
};
