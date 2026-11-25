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
    { id: "iq-sharp", name: "Sharp Thinker", icon: "🧩", desc: "Scored 8+ in the IQ Challenge", test: function (c) { return !!(c.games && c.games.iq && c.games.iq.best >= 8); } },
    { id: "memory-pro", name: "Memory Pro", icon: "🃏", desc: "Matched all pairs in 12 moves or fewer", test: function (c) { return !!(c.games && c.games.memory && c.games.memory.best <= 12); } },
    { id: "speedster", name: "Quick Reflexes", icon: "⚡", desc: "Average reaction of 300 ms or less", test: function (c) { return !!(c.games && c.games.reaction && c.games.reaction.best <= 300); } },
    { id: "streak-3", name: "Three in a Row", icon: "🔥", desc: "Visited on 3 days in a row", test: function (c) { return !!(c.streak && c.streak.current >= 3); } },
    { id: "daily-doer", name: "Daily Doer", icon: "✅", desc: "Finished all of today's tasks", test: function (c) { return !!(c.daily && c.daily.tasks.length && c.daily.tasks.every(function (t) { return t.done; })); } },
    { id: "all-zones", name: "Explorer", icon: "🗺️", desc: "Tried all four zones", test: function (c) { return c.zones === 4; } },
    { id: "curious-mind", name: "Curious Mind", icon: "🔍", desc: "Picked 5 or more interests", test: function (c) { return !!(c.profile && c.profile.interests && c.profile.interests.length >= 5); } }
  ];

  function check() {
    var earned = hub.storage.get("badges", []);
    if (!Array.isArray(earned)) earned = [];

    var daily = hub.daily && hub.daily.today ? hub.daily.today() : null;
    var good = hub.storage.get("good", null);
    var strengths = hub.storage.get("strengths", null);
    var hobbies = hub.storage.get("hobbies", null);
    var games = hub.storage.get("games", null);

    var ctx = {
      profile: hub.profile ? hub.profile.get() : null,
      streak: hub.streak ? hub.streak.get() : null,
      daily: daily,
      good: good,
      done: good && Array.isArray(good.done) ? good.done.length : 0,
      strengths: strengths,
      hobbies: hobbies,
      games: games,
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
      fresh.slice(0, 2).forEach(function (badge) {
        hub.showToast("Badge unlocked: " + badge.icon + " " + badge.name, "success");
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

  check();
})();
