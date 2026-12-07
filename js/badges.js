/* ============================================================
   Wellbeing Hub — badges and achievements
   Checked quietly on every page and after every action.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;

  function plays(ctx) {
    if (!ctx.games) return 0;
    return Object.keys(ctx.games).reduce(function (sum, key) {
      return sum + (ctx.games[key].plays || 0);
    }, 0);
  }

  var BADGES = [
    { id: "welcome", name: "New Friend", icon: "👋", desc: "Joined the hub", test: function (c) { return !!c.profile; } },
    { id: "strengths-star", name: "Strengths Star", icon: "🌟", desc: "Finished the strengths survey", test: function (c) { return !!(c.strengths && c.strengths.top && c.strengths.top.length); } },
    { id: "hobby-explorer", name: "Hobby Explorer", icon: "🎨", desc: "Finished the hobbies survey", test: function (c) { return !!(c.hobbies && c.hobbies.top && c.hobbies.top.length); } },
    { id: "kind-helper", name: "Kind Helper", icon: "💛", desc: "Completed a kind challenge", test: function (c) { return c.done >= 1; } },
    { id: "kindness-champion", name: "Kindness Champion", icon: "🌍", desc: "Completed 5 kind challenges", test: function (c) { return c.done >= 5; } },
    { id: "game-player", name: "First Play", icon: "🎮", desc: "Played a brain game", test: function (c) { return plays(c) >= 1; } },
    { id: "brain-trainer", name: "Brain Trainer", icon: "🧠", desc: "Played 3 brain games", test: function (c) { return plays(c) >= 3; } },
    { id: "iq-sharp", name: "Sharp Thinker", icon: "🧩", desc: "Estimated IQ of 110+ in the IQ Challenge", test: function (c) { return !!(c.games && c.games.iq && c.games.iq.best >= 110); } },
    { id: "memory-pro", name: "Memory Pro", icon: "🃏", desc: "Cleared level 5 of Memory Match", test: function (c) { return !!(c.games && c.games.memory && c.games.memory.best >= 5); } },
    { id: "speedster", name: "Quick Reflexes", icon: "⚡", desc: "Average reaction of 300 ms or less", test: function (c) { return !!(c.games && c.games.reaction && c.games.reaction.best <= 300); } },
    { id: "streak-3", name: "Three in a Row", icon: "🔥", desc: "Visited on 3 days in a row", test: function (c) { return !!(c.streak && c.streak.current >= 3); } },
    { id: "daily-doer", name: "Daily Doer", icon: "✅", desc: "Finished all of today's tasks", test: function (c) { return !!(c.daily && c.daily.tasks.length && c.daily.tasks.every(function (t) { return t.done; })); } },
    { id: "all-zones", name: "Explorer", icon: "🗺️", desc: "Tried all four zones", test: function (c) { return c.zones === 4; } },
    { id: "curious-mind", name: "Curious Mind", icon: "🔍", desc: "Picked 5 or more interests", test: function (c) { return !!(c.profile && c.profile.interests && c.profile.interests.length >= 5); } },
    { id: "emoji-pro", name: "Emoji Expert", icon: "🔤", desc: "Got all 8 emoji guesses right", test: function (c) { return !!(c.games && c.games.emoji && c.games.emoji.best >= 8); } },
    { id: "word-wizard", name: "Word Wizard", icon: "🔀", desc: "Unscrambled all 8 words", test: function (c) { return !!(c.games && c.games.scramble && c.games.scramble.best >= 8); } },
    { id: "bingo-first", name: "First Bingo", icon: "💛", desc: "Completed a kindness bingo line", test: function (c) { return !!(c.bingo && c.bingo.lines >= 1); } },
    { id: "bingo-star", name: "Kindness Streak", icon: "🌟", desc: "Completed 5 bingo lines", test: function (c) { return !!(c.bingo && c.bingo.lines >= 5); } },
    { id: "gratitude-5", name: "Good-Moment Collector", icon: "✨", desc: "Saved 5 gratitude notes", test: function (c) { return c.gratitude >= 5; } },
    { id: "mood-3", name: "Checking In", icon: "🌈", desc: "Saved 3 mood check-ins", test: function (c) { return c.mood >= 3; } },
    { id: "character", name: "Character Created", icon: "🧑‍🎨", desc: "Saved your own character", test: function (c) { return !!c.avatar; } },
    { id: "leaderboard", name: "On the Board", icon: "🏆", desc: "Joined the global leaderboard", test: function (c) { return c.published >= 1; } },
    { id: "board-regular", name: "Board Regular", icon: "🏆", desc: "Added three activities to the leaderboard", test: function (c) { return c.published >= 3; } },
    { id: "card-shark", name: "Card Shark", icon: "🃏", desc: "Cleared all 10 Memory Match levels", test: function (c) { return !!(c.games && c.games.memory && c.games.memory.best >= 10); } },
    { id: "grid-master", name: "Grid Master", icon: "⭕", desc: "Won a round of Tic Tac Toe", test: function (c) { return !!(c.games && c.games.tictactoe && c.games.tictactoe.best >= 1); } },
    { id: "snake-charmer", name: "Snake Charmer", icon: "🐍", desc: "Collected 10 apples in Snake", test: function (c) { return !!(c.games && c.games.snake && c.games.snake.best >= 10); } },
    { id: "pattern-spotter", name: "Pattern Spotter", icon: "🎛️", desc: "Repeated a five-step sequence", test: function (c) { return !!(c.games && c.games.sequence && c.games.sequence.best >= 5); } },
    { id: "game-regular", name: "Arcade Regular", icon: "🎮", desc: "Played five brain games", test: function (c) { return plays(c) >= 5; } },
    { id: "game-master", name: "Game Master", icon: "🧠", desc: "Played ten brain games", test: function (c) { return plays(c) >= 10; } },
    { id: "kindness-legend", name: "Kindness Legend", icon: "🌍", desc: "Completed 10 kind challenges", test: function (c) { return c.done >= 10; } },
    { id: "streak-week", name: "Week Warrior", icon: "🔥", desc: "Visited on 7 days in a row", test: function (c) { return !!(c.streak && c.streak.current >= 7); } },
    { id: "mood-tracker", name: "Mood Tracker", icon: "🌈", desc: "Saved 7 mood check-ins", test: function (c) { return c.mood >= 7; } },
    { id: "gratitude-collector", name: "Good-Moment Hoarder", icon: "✨", desc: "Saved 10 gratitude notes", test: function (c) { return c.gratitude >= 10; } },
    { id: "bingo-pro", name: "Bingo Pro", icon: "💛", desc: "Completed 10 bingo lines", test: function (c) { return !!(c.bingo && c.bingo.lines >= 10); } }
  ];

  function check() {
    var earned = hub.storage.get("badges", []);
    if (!Array.isArray(earned)) earned = [];

    var daily = hub.daily && hub.daily.today ? hub.daily.today() : null;
    var good = hub.storage.get("good", null);
    var strengths = hub.storage.get("strengths", null);
    var hobbies = hub.storage.get("hobbies", null);
    var games = hub.storage.get("games", null);
    var bingo = hub.storage.get("bingoStats", null);
    var gratitude = hub.storage.get("gratitude", []);
    var mood = hub.storage.get("mood", null);
    // Signed-in accounts are on the board automatically; every activity type
    // they have completed is synced by auth.js, so count those as published.
    var published =
      hub.auth && typeof hub.auth.activityCount === "function" ? hub.auth.activityCount() : 0;

    var ctx = {
      profile: hub.profile ? hub.profile.get() : null,
      streak: hub.streak ? hub.streak.get() : null,
      daily: daily,
      good: good,
      done: good && Array.isArray(good.done) ? good.done.length : 0,
      strengths: strengths,
      hobbies: hobbies,
      games: games,
      bingo: bingo,
      gratitude: Array.isArray(gratitude) ? gratitude.length : 0,
      mood: mood && mood.entries ? Object.keys(mood.entries).length : 0,
      avatar: hub.storage.get("avatar", null),
      published: published,
      zones: [
        !!(strengths && strengths.top && strengths.top.length),
        !!(hobbies && hobbies.top && hobbies.top.length),
        !!(good && good.done && good.done.length),
        plays({ games: games }) > 0
      ].filter(Boolean).length
    };

    var fresh = [];
    BADGES.forEach(function (badge) {
      if (earned.indexOf(badge.id) === -1 && badge.test(ctx)) {
        earned.push(badge.id);
        fresh.push(badge);
      }
    });

    if (fresh.length) {
      hub.storage.set("badges", earned);
      document.dispatchEvent(new CustomEvent("wellbeinghub:badges"));
      fresh.slice(0, 2).forEach(function (badge) {
        hub.showToast("Badge unlocked: " + badge.name, "success");
      });
      if (fresh.length > 2) {
        hub.showToast("+" + (fresh.length - 2) + " more badges unlocked!", "success");
      }
    }
    return earned;
  }

  hub.badges = {
    list: BADGES,
    get: function () {
      var earned = hub.storage.get("badges", []);
      return Array.isArray(earned) ? earned : [];
    },
    check: check
  };

  // Leaderboard badges depend on the signed-in account, so re-check after
  // sign-in or sign-out once auth.js has loaded.
  document.addEventListener("wellbeinghub:auth", check);

  check();
})();
