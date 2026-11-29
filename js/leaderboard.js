/* ============================================================
   Wellbeing Hub — leaderboard
   Global by default: alias + activity + score only.
   Anyone, anywhere can join without an account. Set enabled: false
   in leaderboard-config.js to keep scores on this device instead.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var config = window.WellbeingHubLeaderboardConfig || { enabled: false, endpoint: "", demoRows: [] };
  var KEY_ALIAS = "leaderboardAlias";
  var KEY_MINE = "leaderboardMine";

  var ACTIVITIES = [
    { id: "iq", label: "IQ Challenge", icon: "🧠", unit: "IQ est.", betterHigh: true },
    { id: "maths", label: "Quick Maths", icon: "⚡", unit: "/ 10", betterHigh: true },
    { id: "emoji", label: "Emoji Guess", icon: "🔤", unit: "/ 8", betterHigh: true },
    { id: "scramble", label: "Word Scramble", icon: "🔀", unit: "/ 8", betterHigh: true },
    { id: "memory", label: "Memory Match", icon: "🃏", unit: "levels", betterHigh: true },
    { id: "reaction", label: "Reaction Rush", icon: "💥", unit: "ms", betterHigh: false },
    { id: "wyr", label: "Would You Rather?", icon: "🤔", unit: "rounds", betterHigh: true },
    { id: "tictactoe", label: "Tic Tac Toe", icon: "⭕", unit: "/ 3 wins", betterHigh: true },
    { id: "snake", label: "Snake", icon: "🐍", unit: "apples", betterHigh: true },
    { id: "sequence", label: "Sequence Flash", icon: "🎛️", unit: "rounds", betterHigh: true },
    { id: "bingo", label: "Kindness Bingo", icon: "💛", unit: "lines", betterHigh: true },
    { id: "mood", label: "Mood check-ins", icon: "🌈", unit: "days", betterHigh: true },
    { id: "gratitude", label: "Gratitude notes", icon: "✨", unit: "notes", betterHigh: true }
  ];

  var statusEl = document.getElementById("board-status");
  var tabsEl = document.getElementById("board-tabs");
  var tableEl = document.getElementById("board-table");
  var aliasEl = document.getElementById("alias-card");
  var publishEl = document.getElementById("publish-card");
  if (!statusEl || !tabsEl || !tableEl || !aliasEl || !publishEl) return;

  var currentActivity = "iq";
  var remoteRows = [];
  var remoteError = null;

  var ADJECTIVES = ["Brave", "Sunny", "Quiet", "Clever", "Mint", "Lucky", "Bright", "Calm", "Wise", "Pixel"];
  var ANIMALS = ["Otter", "Fox", "Panda", "Turtle", "Dragon", "Koala", "Badger", "Heron", "Rabbit", "Cat"];

  function alias() {
    var saved = hub.storage.get(KEY_ALIAS, null);
    if (saved && typeof saved === "string") return saved.slice(0, 20);
    var generated =
      ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)] +
      " " +
      ANIMALS[Math.floor(Math.random() * ANIMALS.length)] +
      " " +
      Math.floor(Math.random() * 90 + 10);
    hub.storage.set(KEY_ALIAS, generated);
    return generated;
  }

  function mine() {
    var list = hub.storage.get(KEY_MINE, []);
    return Array.isArray(list) ? list : [];
  }

  function localScores() {
    var games = hub.storage.get("games", {}) || {};
    var bingo = hub.storage.get("bingoStats", {}) || {};
    var mood = hub.storage.get("mood", {}) || {};
    var gratitude = hub.storage.get("gratitude", []) || [];

    function best(id) {
      var record = games[id];
      return record && typeof record.best === "number" ? record.best : null;
    }

    return {
      iq: best("iq"),
      maths: best("maths"),
      emoji: best("emoji"),
      scramble: best("scramble"),
      memory: best("memory"),
      reaction: best("reaction"),
      wyr: best("wyr"),
      tictactoe: best("tictactoe"),
      snake: best("snake"),
      sequence: best("sequence"),
      bingo: bingo.lines || 0,
      mood: mood.entries ? Object.keys(mood.entries).length : 0,
      gratitude: Array.isArray(gratitude) ? gratitude.length : 0
    };
  }

  function activity(id) {
    return ACTIVITIES.find(function (item) {
      return item.id === id;
    }) || ACTIVITIES[0];
  }

  function allRows() {
    var demo = config.enabled ? remoteRows : (config.demoRows || []);
    var local = mine();
    var localIds = {};
    local.forEach(function (row) {
      if (row.id) localIds[row.id] = true;
    });
    // A published score comes back from the server too — keep only the local
    // copy so it is not listed twice on the board.
    var remote = demo.filter(function (row) {
      return !row.clientId || !localIds[row.clientId];
    });
    return remote.concat(local);
  }

  function renderStatus() {
    var shared = !!config.enabled;
    statusEl.innerHTML =
      '<div class="board-status__icon" aria-hidden="true">' +
      (shared ? "🌐" : "🔒") +
      "</div><div><strong>" +
      (shared ? "Live global board — anyone can join" : "Private board — just you") +
      "</strong><p>" +
      (shared
        ? remoteError
          ? "Could not reach the global board right now (" +
            esc(remoteError) +
            "). Your own published scores are still shown below."
          : "Pick an alias and publish a score — it appears for everyone, wherever they are. No sign-in needed. Only an alias, an activity and a score are stored."
        : "Only your own scores appear here for now. They stay on this device — the school can switch on the global board later, and nothing you do here will be lost.") +
      "</p></div>";
  }

  function renderTabs() {
    var scores = localScores();
    tabsEl.innerHTML = ACTIVITIES.map(function (item) {
      var hasScore = scores[item.id] !== null && scores[item.id] !== undefined;
      return (
        '<button type="button" class="board-tab' +
        (item.id === currentActivity ? " is-active" : "") +
        '" data-activity="' +
        item.id +
        '" aria-pressed="' +
        (item.id === currentActivity) +
        '">' +
        '<span aria-hidden="true">' +
        item.icon +
        "</span> " +
        esc(item.label) +
        (hasScore ? " <small>• my score</small>" : "") +
        "</button>"
      );
    }).join("");
  }

  function renderTable() {
    var item = activity(currentActivity);
    var rows = allRows()
      .filter(function (row) {
        return row.activity === currentActivity && typeof row.score === "number" && isFinite(row.score);
      })
      .sort(function (a, b) {
        return item.betterHigh ? b.score - a.score : a.score - b.score;
      })
      .slice(0, 10);

    tableEl.innerHTML =
      '<div class="board-table__head"><h2>' +
      item.icon +
      " " +
      esc(item.label) +
      '</h2><span>Top 10 · ' +
      esc(item.unit) +
      "</span></div>" +
      (rows.length
        ? '<ol class="board-list">' +
          rows
            .map(function (row, index) {
              var isMine = !!row.mine;
              return (
                '<li class="board-row' +
                (isMine ? " is-mine" : "") +
                '">' +
                '<span class="board-rank">' +
                (index + 1) +
                "</span>" +
                '<span class="board-alias">' +
                esc(row.alias || "Anonymous") +
                (isMine ? '<small>you</small>' : "") +
                "</span>" +
                "<strong>" +
                esc(row.score) +
                " <small>" +
                esc(item.unit) +
                "</small></strong></li>"
              );
            })
            .join("") +
          "</ol>"
        : '<p class="board-empty">No scores here yet. ' +
          (config.enabled
            ? "Be the first in the world to publish one!"
            : "Be the first to publish one!") +
          "</p>") +
      '<p class="board-note">Only aliases and scores appear here. No names, year groups or survey answers.</p>';
  }

  function renderAlias() {
    aliasEl.innerHTML =
      "<h2>My alias</h2><p>Pick a nickname — please do not use your real name.</p>" +
      '<div class="alias-form"><label class="sr-only" for="alias-input">Leaderboard alias</label>' +
      '<input id="alias-input" type="text" maxlength="20" value="' +
      esc(alias()) +
      '" data-alias-input>' +
      '<button class="btn btn--primary" type="button" data-save-alias>Save</button></div>' +
      '<button class="btn btn--ghost" type="button" data-new-alias>Random alias 🎲</button>';
  }

  function renderPublish() {
    var scores = localScores();
    var published = mine();
    var rows = ACTIVITIES.filter(function (item) {
      return scores[item.id] !== null && scores[item.id] !== undefined;
    })
      .map(function (item) {
        var already = published.some(function (row) {
          return row.activity === item.id && row.score === scores[item.id];
        });
        return (
          '<div class="publish-row"><span aria-hidden="true">' +
          item.icon +
          '</span><div><strong>' +
          esc(item.label) +
          "</strong><small>Your best: " +
          esc(scores[item.id]) +
          " " +
          esc(item.unit) +
          "</small></div>" +
          '<button class="btn btn--outline" type="button" data-publish="' +
          item.id +
          '"' +
          (already ? " disabled" : "") +
          ">" +
          (already ? "Published ✓" : "Publish") +
          "</button></div>"
        );
      })
      .join("");

    publishEl.innerHTML =
      "<h2>Publish a score</h2>" +
      '<p class="publish-intro">Play a game or complete an activity, then send your best score here.</p>' +
      (rows || '<p class="board-empty">No scores yet — play a game first!</p>') +
      '<button class="btn btn--ghost" type="button" id="copy-card">Copy my score card 📋</button>';
  }

  function renderAll() {
    renderStatus();
    renderTabs();
    renderTable();
    renderAlias();
    renderPublish();
  }

  function addMine(entry) {
    var list = mine();
    list.push(entry);
    hub.storage.set(KEY_MINE, list.slice(-40));
  }

  function publish(activityId) {
    var scores = localScores();
    var score = scores[activityId];
    if (typeof score !== "number" || !isFinite(score)) return;

    var entry = {
      id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 7),
      alias: alias(),
      activity: activityId,
      score: score,
      at: new Date().toISOString(),
      mine: true
    };

    function finish(shared) {
      addMine(entry);
      if (hub.badges) hub.badges.check();
      renderAll();
      hub.showToast(
        shared
          ? "Score published to the global board! 🌍🏆"
          : "Score added to your private board! 🏆",
        "success"
      );
    }

    if (config.enabled && config.endpoint) {
      fetch(config.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alias: entry.alias,
          activity: entry.activity,
          score: entry.score,
          at: entry.at,
          clientId: entry.id
        })
      })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          finish(true);
        })
        .catch(function () {
          remoteError = "publish failed";
          finish(false);
          hub.showToast("Global board unavailable — saved locally instead.", "info");
        });
    } else {
      finish(false);
    }
  }

  tabsEl.addEventListener("click", function (event) {
    var tab = event.target.closest("[data-activity]");
    if (!tab) return;
    currentActivity = tab.dataset.activity;
    renderTabs();
    renderTable();
  });

  aliasEl.addEventListener("click", function (event) {
    if (event.target.closest("[data-save-alias]")) {
      var field = aliasEl.querySelector("[data-alias-input]");
      if (!field) return;
      var value = field.value.trim().slice(0, 20) || alias();
      hub.storage.set(KEY_ALIAS, value);
      renderAlias();
      hub.showToast("Alias saved: " + value, "success");
      return;
    }
    if (event.target.closest("[data-new-alias]")) {
      hub.storage.remove(KEY_ALIAS);
      renderAlias();
    }
  });

  publishEl.addEventListener("click", function (event) {
    var button = event.target.closest("[data-publish]");
    if (button) publish(button.dataset.publish);
    if (event.target.closest("#copy-card")) {
      var lines = ACTIVITIES.map(function (item) {
        var score = localScores()[item.id];
        return score === null || score === undefined
          ? null
          : item.icon + " " + item.label + ": " + score + " " + item.unit;
      }).filter(Boolean);
      var text = "My Wellbeing Hub scores 🌟\n" + (lines.join("\n") || "No scores yet");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            hub.showToast("Score card copied!", "success");
          },
          function () {
            hub.showToast("Copy unavailable in this browser.", "info");
          }
        );
      } else {
        hub.showToast("Copy unavailable in this browser.", "info");
      }
    }
  });

  function loadRemote() {
    if (!config.enabled || !config.endpoint) {
      renderAll();
      return;
    }
    fetch(config.endpoint, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        remoteRows = Array.isArray(data) ? data : Array.isArray(data.rows) ? data.rows : [];
        remoteError = null;
        renderAll();
      })
      .catch(function (error) {
        remoteError = error.message || "board unavailable";
        renderAll();
      });
  }

  loadRemote();
})();
