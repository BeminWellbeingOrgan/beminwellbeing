/* ============================================================
   Wellbeing Hub — My Progress dashboard
   Reads the saved results from every feature and lets the user
   clear everything with one clear button.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var root = document.getElementById("progress-content");
  if (!root) return;

  var GAME_NAMES = {
    iq: { name: "IQ Challenge", unit: "estimated IQ" },
    memory: { name: "Memory Match", unit: "levels cleared" },
    maths: { name: "Quick Maths", unit: "/ 10 right" },
    reaction: { name: "Reaction Rush", unit: "ms average" },
    emoji: { name: "Emoji Guess", unit: "/ 8 right" },
    scramble: { name: "Word Scramble", unit: "/ 8 right" },
    wyr: { name: "Would You Rather?", unit: "rounds played" },
    tictactoe: { name: "Tic Tac Toe", unit: "/ 3 wins" },
    snake: { name: "Snake", unit: "apples" },
    sequence: { name: "Sequence Flash", unit: "rounds" }
  };

  var JOURNEY = [
    { label: "Set up your profile", href: "index.html", test: function (d) { return !!d.profile; } },
    { label: "Discover your strengths", href: "strengths.html", test: function (d) { return !!(d.strengths && d.strengths.top && d.strengths.top.length); } },
    { label: "Discover your hobbies", href: "hobbies.html", test: function (d) { return !!(d.hobbies && d.hobbies.top && d.hobbies.top.length); } },
    { label: "Try a kind challenge", href: "good.html", test: function (d) { return doneCount(d) > 0; } },
    { label: "Play a brain game", href: "games.html", test: function (d) { return playsCount(d) > 0; } },
    { label: "Play five brain games", href: "games.html", test: function (d) { return playsCount(d) >= 5; } },
    { label: "Finish today's quests", href: "index.html#daily-section", test: function (d) { return !!(d.daily && d.daily.tasks && d.daily.tasks.length && d.daily.tasks.every(function (t) { return t.done; })); } },
    { label: "Check in with your mood", href: "mood.html", test: function (d) { return !!(d.mood && d.mood.entries && Object.keys(d.mood.entries).length); } },
    { label: "Save a gratitude note", href: "mood.html", test: function (d) { return d.gratitude.length > 0; } },
    { label: "Complete a bingo line", href: "bingo.html", test: function (d) { return !!(d.bingo && d.bingo.lines >= 1); } },
    { label: "Create your character", href: "avatar.html", test: function (d) { return !!d.avatar; } },
    { label: "Join the global leaderboard", href: "leaderboard.html", test: function (d) { return d.published > 0 || !!(hub.auth && hub.auth.get()); } }
  ];

  function publishedCount() {
    if (!hub.auth || !hub.auth.get()) return 0;
    var games = hub.storage.get("games", {}) || {};
    return Object.keys(games).filter(function (id) {
      return games[id] && typeof games[id].best === "number";
    }).length;
  }

  function read() {
    return {
      strengths: hub.storage.get("strengths", null),
      hobbies: hub.storage.get("hobbies", null),
      good: hub.storage.get("good", null),
      games: hub.storage.get("games", null),
      profile: hub.profile ? hub.profile.get() : null,
      badges: hub.badges ? hub.badges.get() : [],
      streak: hub.streak ? hub.streak.get() : { current: 0, best: 0 },
      daily: hub.daily ? hub.daily.today() : null,
      mood: hub.storage.get("mood", null),
      gratitude: hub.storage.get("gratitude", []),
      bingo: hub.storage.get("bingoStats", null),
      avatar: hub.storage.get("avatar", null),
      published: publishedCount()
    };
  }

  function doneCount(data) {
    return data.good && Array.isArray(data.good.done) ? data.good.done.length : 0;
  }

  function playsCount(data) {
    if (!data.games) return 0;
    return Object.keys(data.games).reduce(function (total, key) {
      return total + (data.games[key].plays || 0);
    }, 0);
  }

  function chips(items, emptyText) {
    if (!items || !items.length) return '<p class="muted">' + esc(emptyText) + "</p>";
    return (
      '<div class="chip-cloud chip-cloud--saved">' +
      items
        .map(function (item) {
          return (
            '<span class="chip"><span aria-hidden="true">' +
            esc(item.icon || "✨") +
            "</span> " +
            esc(item.name) +
            "</span>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function sectionShell(title, icon, bodyHTML, linkHTML) {
    return (
      '<article class="progress-section">' +
      '<header><span class="progress-section__icon" aria-hidden="true">' +
      icon +
      '</span><h3>' +
      esc(title) +
      "</h3></header>" +
      bodyHTML +
      (linkHTML ? '<div class="progress-section__link">' + linkHTML + "</div>" : "") +
      "</article>"
    );
  }

  function profileCard(profile) {
    if (!profile) {
      return (
        '<div class="profile-summary"><span class="profile-summary__avatar" aria-hidden="true">?</span>' +
        "<div><h2>Add your details</h2><p>Tell us your year level to unlock the right difficulty.</p></div>" +
        '<button class="btn btn--primary" type="button" id="edit-profile">Add my details</button></div>'
      );
    }

    var labels = [];
    if (hub.profile && hub.profile.interests && Array.isArray(profile.interests)) {
      hub.profile.interests.forEach(function (item) {
        if (profile.interests.indexOf(item.key) !== -1) labels.push(item.label);
      });
    }

    return (
      '<div class="profile-summary">' +
      '<span class="profile-summary__avatar" aria-hidden="true">' +
      esc(String(profile.name || "?").charAt(0).toUpperCase()) +
      "</span>" +
      "<div><h2>" +
      esc(profile.name) +
      "</h2><p>Year " +
      esc(profile.year) +
      " · Age " +
      esc(profile.age) +
      " · Playing at Year " +
      esc(profile.year) +
      " difficulty</p>" +
      (labels.length
        ? '<div class="profile-summary__tags">' +
          labels
            .map(function (label) {
              return "<span>" + esc(label) + "</span>";
            })
            .join("") +
          "</div>"
        : "") +
      "</div>" +
      '<button class="btn btn--outline" type="button" id="edit-profile">Edit my profile</button></div>'
    );
  }

  function badgesSection(earned) {
    var list = hub.badges ? hub.badges.list : [];
    var body =
      '<p class="muted">You have unlocked <strong>' +
      earned.length +
      " of " +
      list.length +
      "</strong> badges. Keep exploring to find them all.</p>" +
      '<div class="badge-grid">' +
      list
        .map(function (badge) {
          var unlocked = earned.indexOf(badge.id) !== -1;
          return (
            '<div class="badge' +
            (unlocked ? " is-earned" : "") +
            '"><span class="badge__icon" aria-hidden="true">' +
            badge.icon +
            '</span><span class="badge__name">' +
            esc(unlocked ? badge.name : "Locked") +
            '</span><span class="badge__desc">' +
            esc(badge.desc) +
            "</span></div>"
          );
        })
        .join("") +
      "</div>";
    return sectionShell("Your badges", "🏅", body, "");
  }

  function dailySection(daily) {
    if (!daily || !daily.tasks) return "";
    var body =
      "<p>Three small quests each day, picked from your interests. Tick them off on the home page.</p>" +
      '<ul class="recent-list">' +
      daily.tasks
        .map(function (task) {
          return (
            "<li>" +
            (task.done ? "✅ " : "⬜ ") +
            esc(task.title) +
            "</li>"
          );
        })
        .join("") +
      "</ul>";
    return sectionShell(
      "Today's quests",
      "📅",
      body,
      "<a class=\"btn btn--outline\" href=\"index.html#daily-section\">Go to today's tasks</a>"
    );
  }

  function extraZonesSection() {
    var bingo = hub.storage.get("bingoStats", {}) || {};
    var gratitude = hub.storage.get("gratitude", []);
    var mood = hub.storage.get("mood", null);
    var avatar = hub.storage.get("avatar", null);
    var signedIn = !!(hub.auth && hub.auth.get());
    var published = publishedCount();

    var items = [
      { icon: "💛", name: "Kindness Bingo", detail: (bingo.lines || 0) + " bingo lines · " + (bingo.doneTotal || 0) + " kind acts" },
      { icon: "🌈", name: "Mood check-ins", detail: mood && mood.entries ? Object.keys(mood.entries).length + " days checked in" : "Not tried yet" },
      { icon: "✨", name: "Gratitude jar", detail: (Array.isArray(gratitude) ? gratitude.length : 0) + " good moments saved" },
      { icon: "🧑‍🎨", name: "My Character", detail: avatar ? "Character saved" : "Not created yet" },
      { icon: "🏆", name: "Leaderboard", detail: signedIn ? published + " scores on the board" : "Not joined yet" }
    ];

    var body =
      '<ul class="recent-list">' +
      items
        .map(function (item) {
          return "<li>" + item.icon + " <strong>" + esc(item.name) + "</strong><span> · " + esc(item.detail) + "</span></li>";
        })
        .join("") +
      "</ul>";

    return sectionShell(
      "More ways to play",
      "🎲",
      body,
      '<a class="btn btn--outline" href="index.html#more-to-play">See all activities</a>'
    );
  }

  function render() {
    var data = read();
    var stepsDone = JOURNEY.map(function (step) { return !!step.test(data); });
    var totalSteps = JOURNEY.length;
    var totalDone = stepsDone.filter(Boolean).length;
    var percent = Math.round((totalDone / totalSteps) * 100);

    var overview =
      '<div class="progress-overview">' +
      '<div class="stat-card"><strong>' +
      totalDone +
      " / " +
      totalSteps +
      "</strong><span>Journey steps</span></div>" +
      '<div class="stat-card"><strong>' +
      doneCount(data) +
      "</strong><span>Kind challenges done</span></div>" +
      '<div class="stat-card"><strong>' +
      playsCount(data) +
      "</strong><span>Games played</span></div>" +
      '<div class="stat-card"><strong>' +
      percent +
      "%</strong><span>Journey complete</span></div>" +
      '<div class="stat-card"><strong>' +
      esc(data.streak.current) +
      "</strong><span>Day streak (best " +
      esc(data.streak.best) +
      ")</span></div>" +
      '<div class="stat-card"><strong>' +
      (data.daily && data.daily.tasks
        ? data.daily.tasks.filter(function (task) { return task.done; }).length + " / 3"
        : "0 / 3") +
      "</strong><span>Today's quests</span></div>" +
      '<div class="stat-card"><strong>' +
      data.badges.length +
      "</strong><span>Badges earned</span></div>" +
      "</div>" +
      '<div class="journey-meter"><div class="progress" role="progressbar" aria-label="Journey progress" aria-valuenow="' +
      percent +
      '" aria-valuemin="0" aria-valuemax="100"><div class="progress__bar" style="width: ' +
      percent +
      '%"></div></div></div>';

    var journey =
      '<section class="journey-panel">' +
      '<div class="journey-panel__head"><h2>Your journey so far</h2>' +
      "<span>" + totalDone + " / " + totalSteps + " steps</span></div>" +
      '<ul class="journey-list">' +
      JOURNEY
        .map(function (item, index) {
          var done = stepsDone[index];
          return (
            '<li class="' +
            (done ? "is-done" : "") +
            '"><span class="journey-list__check" aria-hidden="true">' +
            (done ? "✓" : index + 1) +
            '</span><a href="' +
            item.href +
            '">' +
            esc(item.label) +
            "</a><small>" +
            (done ? "Done" : "Not tried yet") +
            "</small></li>"
          );
        })
        .join("") +
      "</ul></section>";

    var strengthsBody = chips(
      data.strengths && data.strengths.top,
      "You have not taken the strengths survey yet."
    );
    var hobbiesBody = chips(
      data.hobbies && data.hobbies.top,
      "You have not taken the hobbies survey yet."
    );

    var goodBody;
    if (doneCount(data) > 0) {
      var recent = data.good.done
        .slice(-3)
        .reverse()
        .map(function (entry) {
          return "<li>" + esc(entry.title || entry.id.replace(/-/g, " ")) + "</li>";
        })
        .join("");
      goodBody =
        "<p>You have completed <strong>" +
        doneCount(data) +
        "</strong> kind challenge" +
        (doneCount(data) === 1 ? "" : "s") +
        ".</p><ul class=\"recent-list\">" +
        recent +
        "</ul>";
    } else {
      goodBody = '<p class="muted">No challenges completed yet. Even a small one counts.</p>';
    }

    var gamesBody;
    var gameRecords = data.games || {};
    var played = Object.keys(gameRecords).filter(function (key) {
      return GAME_NAMES[key];
    });
    if (played.length) {
      gamesBody =
        '<ul class="recent-list game-records">' +
        played
          .map(function (key) {
            return (
              "<li><strong>" +
              esc(GAME_NAMES[key].name) +
              "</strong><span>Best: " +
              esc(gameRecords[key].best) +
              " " +
              esc(GAME_NAMES[key].unit) +
              " · " +
              (gameRecords[key].plays || 0) +
              " plays</span></li>"
            );
          })
          .join("") +
        "</ul>";
    } else {
      gamesBody = '<p class="muted">No game scores yet. Pick a game and give it a go.</p>';
    }

    var sections =
      '<div class="progress-sections">' +
      sectionShell(
        "Your strengths",
        "🧭",
        strengthsBody,
        '<a class="btn btn--outline" href="strengths.html">' +
          (data.strengths ? "Retake survey" : "Take survey") +
          "</a>"
      ) +
      sectionShell(
        "Your hobby ideas",
        "🎨",
        hobbiesBody,
        '<a class="btn btn--outline" href="hobbies.html">' +
          (data.hobbies ? "Retake survey" : "Take survey") +
          "</a>"
      ) +
      sectionShell(
        "Kind challenges",
        "💛",
        goodBody,
        '<a class="btn btn--outline" href="good.html">See challenges</a>'
      ) +
      sectionShell(
        "Game scores",
        "🧠",
        gamesBody,
        '<a class="btn btn--outline" href="games.html">Play a game</a>'
      ) +
      extraZonesSection() +
      "</div>";

    var encouragement =
      totalDone === 0
        ? "Your story starts with one small step. Pick anything above — there is no wrong place to begin."
        : totalDone < 4
        ? "You are building something good here. Every survey, challenge and game adds a little more."
        : "You have tried every zone. Well done — now keep growing the parts you enjoy most.";

    var emptyState =
      totalDone === 0
        ? '<div class="progress-empty"><span aria-hidden="true">🌱</span><h2>Nothing saved yet</h2><p>' +
          esc(encouragement) +
          "</p></div>"
        : "";

    root.innerHTML =
      profileCard(data.profile) +
      overview +
      journey +
      emptyState +
      '<div class="callout progress-encouragement"><div class="callout__icon" aria-hidden="true">✨</div><div><h2>Keep going, your way</h2><p>' +
      esc(encouragement) +
      "</p></div></div>" +
      sections +
      dailySection(data.daily) +
      badgesSection(data.badges) +
      '<div class="danger-zone"><div><h3>Your privacy</h3><p>Everything here — including your name and interests — lives only in this browser. Clearing it cannot be undone.</p></div>' +
      '<button class="btn btn--outline" type="button" id="clear-data">Clear my data</button></div>';
  }

  root.addEventListener("click", function (event) {
    if (event.target.closest("#edit-profile")) {
      if (hub.profile) hub.profile.open(true);
      return;
    }
    if (!event.target.closest("#clear-data")) return;
    var ok = window.confirm(
      "Delete all saved details, strengths, hobbies, challenges, badges and game scores on this device? This cannot be undone."
    );
    if (!ok) return;
    hub.storage.clearAll();
    hub.showToast("All saved data on this device was cleared.", "success");
    if (hub.profile) hub.profile.open(false);
    render();
  });

  document.addEventListener("wellbeinghub:profile", render);
  document.addEventListener("wellbeinghub:daily", render);
  document.addEventListener("wellbeinghub:profile", function () {
    if (hub.badges) hub.badges.check();
  });

  render();
})();
