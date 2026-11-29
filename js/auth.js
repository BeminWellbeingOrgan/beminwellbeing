/* ============================================================
   Wellbeing Hub — accounts + automatic score sync

   Signing up or signing in puts your username on the global board
   straight away. Best scores from this device are sent to the server
   automatically as you play, so you climb the board without doing
   anything extra. No aliases, no fake players.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;

  var esc = hub.escapeHTML;
  var config = window.WellbeingHubLeaderboardConfig || {};
  var SCORES_URL = config.endpoint || "/api/scores";
  var ME_URL = config.meEndpoint || "/api/me";

  var currentUser = null;
  var overlay = null;
  var syncTimer = null;
  var syncing = false;
  var syncAgain = false;

  // Keys whose values contain scores worth sending to the board.
  var SCORE_KEYS = {
    games: true,
    bingoStats: true,
    mood: true,
    gratitude: true
  };
  var SYNC_STATE_KEY = "leaderboardSynced";

  var ACTIVITY_IDS = [
    "iq", "maths", "emoji", "scramble", "memory", "reaction", "wyr",
    "tictactoe", "snake", "sequence", "bingo", "mood", "gratitude"
  ];

  function api(url, options) {
    return fetch(url, Object.assign({ credentials: "include", cache: "no-store" }, options || {}))
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok) throw new Error(data.error || "Request failed (" + response.status + ")");
          return data;
        });
      });
  }

  function renderSlot() {
    var slot = document.getElementById("auth-slot");
    if (!slot) return;
    if (currentUser) {
      slot.innerHTML =
        '<span class="nav__user" title="Signed in as ' + esc(currentUser.username) + '">' +
        '<span aria-hidden="true">👤</span> ' + esc(currentUser.username) +
        '</span><button class="btn btn--ghost btn--small" type="button" id="auth-logout">Sign out</button>';
    } else {
      slot.innerHTML =
        '<button class="btn btn--outline btn--small" type="button" id="auth-open">Sign in / Join 🏆</button>';
    }
  }

  function close() {
    if (overlay) overlay.remove();
    overlay = null;
    document.body.classList.remove("auth-locked");
  }

  function open(mode) {
    mode = mode === "login" ? "login" : "register";
    if (overlay) overlay.remove();

    var isJoin = mode === "register";
    overlay = document.createElement("div");
    overlay.className = "auth-modal";
    overlay.id = "auth-modal";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "auth-title");
    overlay.innerHTML =
      '<div class="auth-modal__card">' +
      '<button class="auth-modal__close" type="button" id="auth-close" aria-label="Close">×</button>' +
      '<div class="auth-modal__icon" aria-hidden="true">🏆</div>' +
      '<span class="eyebrow">' + (isJoin ? "Join the leaderboard" : "Welcome back") + '</span>' +
      '<h2 id="auth-title">' + (isJoin ? "Create your account" : "Sign in") + '</h2>' +
      '<p>' +
      (isJoin
        ? "Pick a username — this is exactly what everyone will see on the leaderboard. Your scores are added automatically."
        : "Sign in to keep adding your scores to the global leaderboard.") +
      '</p>' +
      '<form id="auth-form" novalidate>' +
      '<label class="field"><span>Username</span>' +
      '<input id="auth-username" type="text" maxlength="20" autocomplete="username" placeholder="e.g. AlexG" required></label>' +
      '<label class="field"><span>Password</span>' +
      '<input id="auth-password" type="password" minlength="4" autocomplete="' +
      (isJoin ? "new-password" : "current-password") + '" placeholder="At least 4 characters" required></label>' +
      '<p class="form-error" id="auth-error" role="alert"></p>' +
      '<button class="btn btn--primary btn--large" type="submit">' +
      (isJoin ? "Join the board →" : "Sign in →") + '</button>' +
      '</form>' +
      '<p class="auth-modal__switch" id="auth-switch"></p>' +
      '<p class="auth-modal__note">🔒 Only your username and best scores appear on the board. No real name, age or answers are shared.</p>' +
      '</div>';

    document.body.appendChild(overlay);

    function switchHTML() {
      return isJoin
        ? 'Already have an account? <button type="button" id="auth-to-login">Sign in</button>'
        : 'New here? <button type="button" id="auth-to-register">Create an account</button>';
    }
    document.getElementById("auth-switch").innerHTML = switchHTML();
    document.body.classList.add("auth-locked");

    overlay.addEventListener("click", function (event) {
      if (event.target === overlay || event.target.closest("#auth-close")) {
        close();
        return;
      }
      if (event.target.closest("#auth-to-login")) { open("login"); return; }
      if (event.target.closest("#auth-to-register")) { open("register"); }
    });

    document.getElementById("auth-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var error = document.getElementById("auth-error");
      error.textContent = "";

      var username = document.getElementById("auth-username").value.trim();
      var password = document.getElementById("auth-password").value;
      if (username.length < 2 || password.length < 4) {
        error.textContent = "Enter a username (2+ characters) and a password (4+ characters).";
        return;
      }

      var button = event.target.querySelector("button[type=submit]");
      button.disabled = true;
      button.textContent = "Please wait…";

      api(isJoin ? "/api/register" : "/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username, password: password })
      }).then(function (data) {
        currentUser = data.user;
        renderSlot();
        close();
        hub.showToast(isJoin ? "You're on the leaderboard! 🏆" : "Welcome back, " + currentUser.username + "!", "success");
        document.dispatchEvent(new CustomEvent("wellbeinghub:auth", { detail: currentUser }));
        syncScores();
      }).catch(function (requestError) {
        error.textContent = requestError.message;
        button.disabled = false;
        button.textContent = isJoin ? "Join the board →" : "Sign in →";
      });
    });

    var field = document.getElementById("auth-username");
    if (field) field.focus();
  }

  /* ---------- Automatic score sync ---------- */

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
      bingo: typeof bingo.lines === "number" ? bingo.lines : null,
      mood: mood && typeof mood.entries === "object" && mood.entries
        ? Object.keys(mood.entries).length : null,
      gratitude: Array.isArray(gratitude) ? gratitude.length : null
    };
  }

  function syncScores() {
    if (!currentUser) return Promise.resolve(0);
    if (syncing) {
      syncAgain = true;
      return Promise.resolve(0);
    }
    syncing = true;

    var userId = currentUser.id;
    var scores = localScores();
    var allState = hub.storage.get(SYNC_STATE_KEY, {}) || {};
    var sentState = allState[userId] || {};
    var changed = ACTIVITY_IDS.filter(function (id) {
      return typeof scores[id] === "number" && isFinite(scores[id]) && sentState[id] !== scores[id];
    });

    var uploads = changed.map(function (id) {
      return api(SCORES_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activity: id, score: scores[id], at: new Date().toISOString() })
      }).then(function () { return id; }).catch(function () { return null; });
    });

    return Promise.all(uploads).then(function (results) {
      syncing = false;
      var sent = 0;
      results.forEach(function (id) {
        if (!id) return;
        sent += 1;
        sentState[id] = scores[id];
      });
      if (sent) {
        allState[userId] = sentState;
        hub.storage.set(SYNC_STATE_KEY, allState);
        document.dispatchEvent(new CustomEvent("wellbeinghub:scores-synced"));
      }
      if (syncAgain) {
        syncAgain = false;
        return syncScores();
      }
      return sent;
    }).catch(function () {
      syncing = false;
      return 0;
    });
  }

  function queueSync() {
    if (!currentUser) return;
    window.clearTimeout(syncTimer);
    syncTimer = window.setTimeout(syncScores, 700);
  }

  // Any game/activity saving a best score pushes it to the board for
  // signed-in users, without needing a "Publish" button.
  var originalSet = hub.storage.set;
  hub.storage.set = function (key, value) {
    var result = originalSet(key, value);
    if (SCORE_KEYS[key]) queueSync();
    return result;
  };

  document.addEventListener("click", function (event) {
    if (event.target.closest("#auth-open")) { open("register"); return; }
    if (event.target.closest("#auth-logout")) {
      api("/api/logout", { method: "POST" }).then(function () {
        currentUser = null;
        renderSlot();
        hub.showToast("Signed out. See you soon!", "info");
        document.dispatchEvent(new CustomEvent("wellbeinghub:auth", { detail: null }));
      }).catch(function () {
        hub.showToast("Could not sign out — try again.", "info");
      });
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && overlay) close();
  });

  hub.auth = {
    get: function () { return currentUser; },
    open: open,
    close: close,
    sync: syncScores
  };

  renderSlot();
  api(ME_URL).then(function (data) {
    currentUser = data.user || null;
    renderSlot();
    document.dispatchEvent(new CustomEvent("wellbeinghub:auth", { detail: currentUser }));
    if (currentUser) syncScores();
  }).catch(function () {
    renderSlot();
  });
})();
