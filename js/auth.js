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

  var config = window.WellbeingHubLeaderboardConfig || {};
  var SCORES_URL = config.endpoint || "/api/scores";
  var ME_URL = config.meEndpoint || "/api/me";
  var REGISTER_URL = config.registerEndpoint || "/api/register";
  var LOGIN_URL = config.loginEndpoint || "/api/login";
  var LOGOUT_URL = config.logoutEndpoint || "/api/logout";

  var USER_KEY = "authUser";
  var TOKEN_KEY = "authToken";
  var PROMPT_KEY = "wellbeingHub:authPrompted";

  var currentUser = null;
  var overlay = null;
  var syncTimer = null;
  var syncing = false;
  var syncAgain = false;
  // Bumped whenever the user signs in or out. A slow /api/me response from
  // before that moment must never overwrite the newer state.
  var authRevision = 0;

  function rememberedUser() {
    return hub.storage.get(USER_KEY, null);
  }

  function rememberedToken() {
    return hub.storage.get(TOKEN_KEY, "") || "";
  }

  function remember(user, token) {
    if (user) hub.storage.set(USER_KEY, user);
    if (token) hub.storage.set(TOKEN_KEY, token);
  }

  function forget() {
    hub.storage.remove(USER_KEY);
    hub.storage.remove(TOKEN_KEY);
  }

  // Point local progress storage at the signed-in account. Signing out only
  // hides the player from the board; their saved progress stays in their own
  // space so it is still there when they come back.
  function useAccount(user) {
    currentUser = user || null;
    if (hub.storage && typeof hub.storage.setScope === "function") {
      hub.storage.setScope(currentUser);
    }
  }

  function allowPromptAgain() {
    try {
      window.sessionStorage.removeItem(PROMPT_KEY);
    } catch (error) {
      /* Storage may be disabled — fail quietly. */
    }
  }

  function promptShown() {
    try {
      return window.sessionStorage.getItem(PROMPT_KEY) === "1";
    } catch (error) {
      return false;
    }
  }

  function markPromptShown() {
    try {
      window.sessionStorage.setItem(PROMPT_KEY, "1");
    } catch (error) {
      /* Storage may be disabled — fail quietly. */
    }
  }

  // Keys whose values contain scores worth sending to the board.
  var SCORE_KEYS = {
    games: true,
    bingoStats: true,
    mood: true,
    gratitude: true,
    strengths: true,
    hobbies: true
  };
  var SYNC_STATE_KEY = "leaderboardSynced";

  var ACTIVITY_IDS = [
    "iq", "maths", "emoji", "scramble", "memory", "reaction", "wyr",
    "tictactoe", "snake", "sequence", "bingo", "mood", "gratitude",
    "strengths", "hobbies"
  ];

  // Each completed survey is one activity worth a fixed number of points.
  var SURVEY_POINTS = 10;

  function api(url, options) {
    var settings = Object.assign({ credentials: "include", cache: "no-store" }, options || {});
    var headers = Object.assign({}, settings.headers || {});
    var token = rememberedToken();
    if (token) headers.Authorization = "Bearer " + token;
    settings.headers = headers;
    return fetch(url, settings)
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok) throw new Error(data.error || "Request failed (" + response.status + ")");
          return data;
        });
      });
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

      api(isJoin ? REGISTER_URL : LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username, password: password })
      }).then(function (data) {
        authRevision += 1;
        var treatedAsNew = isJoin && !data.returned;
        if (treatedAsNew) {
          // A new account starts at zero, even when another account was used
          // on this device before it.
          if (hub.storage && typeof hub.storage.dropLegacy === "function") {
            hub.storage.dropLegacy();
          }
        }
        useAccount(data.user);
        if (!treatedAsNew && hub.storage && typeof hub.storage.claimLegacy === "function") {
          // Returning players keep the progress that was saved before accounts
          // had their own storage space.
          hub.storage.claimLegacy(currentUser);
        }
        remember(currentUser, data.token);
        close();
        var message;
        if (treatedAsNew) {
          message = "You're on the leaderboard! 🏆";
        } else {
          message = "Welcome back, " + currentUser.username + "! You're back on the leaderboard.";
        }
        hub.showToast(message, "success");
        document.dispatchEvent(new CustomEvent("wellbeinghub:auth", { detail: currentUser }));
        syncScores();
        askForProfile();
      }).catch(function (requestError) {
        error.textContent = requestError.message;
        button.disabled = false;
        button.textContent = isJoin ? "Join the board →" : "Sign in →";
      });
    });

    var field = document.getElementById("auth-username");
    if (field) field.focus();
  }

  // Once the account step is done, ask for the local profile details that
  // personalise surveys, games and daily quests — but only if missing.
  function askForProfile() {
    if (!currentUser) return;
    if (!hub.profile || typeof hub.profile.open !== "function") return;
    if (hub.profile.get()) return;
    if (document.getElementById("onboarding")) return;
    window.setTimeout(function () {
      if (currentUser && !hub.profile.get()) hub.profile.open(false);
    }, 350);
  }

  // The real account sign-in is the first thing a signed-out visitor sees.
  // It is shown once per browser tab so navigating between pages does not
  // reopen it, and it never appears for a remembered session.
  function promptAtStart() {
    if (currentUser || overlay) return;
    if (promptShown()) return;
    if (document.getElementById("onboarding")) return;
    markPromptShown();
    open("register");
  }

  /* ---------- Automatic score sync ---------- */

  function localScores() {
    var games = hub.storage.get("games", {}) || {};
    var bingo = hub.storage.get("bingoStats", {}) || {};
    var mood = hub.storage.get("mood", {}) || {};
    var gratitude = hub.storage.get("gratitude", []) || [];
    var strengths = hub.storage.get("strengths", null);
    var hobbies = hub.storage.get("hobbies", null);

    function best(id) {
      var record = games[id];
      return record && typeof record.best === "number" ? record.best : null;
    }

    function surveyScore(store) {
      return store && Array.isArray(store.top) && store.top.length ? SURVEY_POINTS : null;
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
      bingo: typeof bingo.lines === "number" && bingo.lines > 0 ? bingo.lines : null,
      mood: mood && typeof mood.entries === "object" && mood.entries && Object.keys(mood.entries).length
        ? Object.keys(mood.entries).length : null,
      gratitude: Array.isArray(gratitude) && gratitude.length ? gratitude.length : null,
      strengths: surveyScore(strengths),
      hobbies: surveyScore(hobbies)
    };
  }

  // Number of activity types this account has completed locally. Used by the
  // progress page and leaderboard badges to stay in step with automatic sync.
  function activityCount() {
    if (!currentUser) return 0;
    var scores = localScores();
    return ACTIVITY_IDS.filter(function (id) {
      return typeof scores[id] === "number" && isFinite(scores[id]);
    }).length;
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

  function doSignOut() {
    return api(LOGOUT_URL, { method: "POST" }).then(function () {
      authRevision += 1;
      // Remove any signed-out leftovers so the next new account starts fresh,
      // then leave this account's own saved progress untouched.
      if (hub.storage && typeof hub.storage.dropLegacy === "function") {
        hub.storage.dropLegacy();
      }
      useAccount(null);
      forget();
      allowPromptAgain();
      hub.showToast("Signed out. See you soon!", "info");
      document.dispatchEvent(new CustomEvent("wellbeinghub:auth", { detail: null }));
    }).catch(function () {
      hub.showToast("Could not sign out — try again.", "info");
    });
  }

  function signOut() {
    // Ask first so a mis-click doesn't sign someone out.
    if (document.getElementById("signout-confirm")) {
      return Promise.resolve(false);
    }
    return new Promise(function (resolve) {
      var wrap = document.createElement("div");
      wrap.className = "auth-modal";
      wrap.id = "signout-confirm";
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-modal", "true");
      wrap.setAttribute("aria-labelledby", "signout-confirm-title");
      wrap.innerHTML =
        '<div class="auth-modal__card auth-modal__card--confirm">' +
        '<div class="auth-modal__icon" aria-hidden="true">👋</div>' +
        '<h2 id="signout-confirm-title">Sign out?</h2>' +
        '<p>Are you sure you want to sign out? You will be taken off the leaderboard until you sign back in. Your points and progress are saved.</p>' +
        '<div class="auth-modal__actions">' +
        '<button class="btn btn--danger" type="button" id="signout-confirm-yes">Yes, sign out</button>' +
        '<button class="btn btn--ghost" type="button" id="signout-confirm-no">No, stay signed in</button>' +
        '</div>' +
        '</div>';
      document.body.appendChild(wrap);
      document.body.classList.add("auth-locked");

      function closeConfirm(result) {
        wrap.remove();
        if (!document.getElementById("auth-modal")) {
          document.body.classList.remove("auth-locked");
        }
        resolve(result);
      }

      wrap.addEventListener("click", function (event) {
        if (event.target === wrap) { closeConfirm(false); return; }
        if (event.target.closest("#signout-confirm-no")) { closeConfirm(false); return; }
        if (event.target.closest("#signout-confirm-yes")) {
          var btn = wrap.querySelector("#signout-confirm-yes");
          if (btn) { btn.disabled = true; btn.textContent = "Signing out…"; }
          doSignOut().then(function () { closeConfirm(true); });
        }
      });

      function onKey(event) {
        if (event.key === "Escape" && document.getElementById("signout-confirm")) {
          document.removeEventListener("keydown", onKey);
          closeConfirm(false);
        }
      }
      document.addEventListener("keydown", onKey);

      var noBtn = wrap.querySelector("#signout-confirm-no");
      if (noBtn) noBtn.focus();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && overlay) close();
  });

  hub.auth = {
    get: function () { return currentUser; },
    token: rememberedToken,
    open: open,
    close: close,
    signOut: signOut,
    sync: syncScores,
    activityCount: activityCount
  };

  // Use a remembered user immediately so the entry prompt does not flash
  // while the server confirms or clears the session.
  var cachedUser = rememberedUser();
  if (cachedUser) {
    useAccount(cachedUser);
    if (hub.storage && typeof hub.storage.claimLegacy === "function") {
      hub.storage.claimLegacy(currentUser);
    }
  }

  var revisionAtLoad = authRevision;

  api(ME_URL).then(function (data) {
    // A sign-in/out happened while this request was in flight — ignore it.
    if (revisionAtLoad !== authRevision) return;

    useAccount(data.user || null);
    if (currentUser) {
      if (hub.storage && typeof hub.storage.claimLegacy === "function") {
        hub.storage.claimLegacy(currentUser);
      }
      remember(currentUser, data.token || rememberedToken());
    } else {
      forget();
    }
    document.dispatchEvent(new CustomEvent("wellbeinghub:auth", { detail: currentUser }));
    if (currentUser) {
      syncScores();
      askForProfile();
    } else {
      promptAtStart();
    }
  }).catch(function () {
    if (revisionAtLoad !== authRevision) return;
    if (currentUser) askForProfile();
    else promptAtStart();
  });

  // Keep tabs in sync when one tab signs in or out.
  window.addEventListener("storage", function (event) {
    if (event.key !== "wellbeingHub:" + USER_KEY && event.key !== "wellbeingHub:" + TOKEN_KEY) return;
    authRevision += 1;
    useAccount(rememberedUser());
    if (currentUser && hub.storage && typeof hub.storage.claimLegacy === "function") {
      hub.storage.claimLegacy(currentUser);
    }
    document.dispatchEvent(new CustomEvent("wellbeinghub:auth", { detail: currentUser }));
  });
})();
