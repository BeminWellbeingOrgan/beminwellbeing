/* ============================================================
   Wellbeing Hub — leaderboard settings
   ------------------------------------------------------------
   DEFAULT (enabled: false) = private demo board. Nothing leaves
   the device. Safe to ship to a school website as-is.

   To turn on a real shared class board, the school needs to:
   1. Provide a simple JSON endpoint that accepts GET and POST.
   2. Approve what is stored (alias + activity + score + time).
   3. Set enabled: true and paste the endpoint URL below.

   See DEPLOYMENT.md for the exact data format and examples.
   ============================================================ */

window.WellbeingHubLeaderboardConfig = {
  enabled: false,
  endpoint: "",
  demoRows: [
    { alias: "Brave Otter", activity: "iq", score: 9 },
    { alias: "Sunny Fox", activity: "iq", score: 8 },
    { alias: "Quiet Panda", activity: "iq", score: 7 },
    { alias: "Pixel Turtle", activity: "emoji", score: 8 },
    { alias: "Mint Dragon", activity: "emoji", score: 7 },
    { alias: "Clever Koala", activity: "scramble", score: 7 },
    { alias: "Lucky Finch", activity: "scramble", score: 6 },
    { alias: "Kind Badger", activity: "bingo", score: 5 },
    { alias: "Bright Heron", activity: "bingo", score: 3 },
    { alias: "Calm Puffin", activity: "mood", score: 12 },
    { alias: "Wise Rabbit", activity: "gratitude", score: 15 },
    { alias: "Nova Cat", activity: "maths", score: 10 }
  ]
};
