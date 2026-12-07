/* ============================================================
   Wellbeing Hub — global leaderboard

   One board for everyone, ranked by total points across every
   activity. Only real accounts appear: there are no demo rows,
   aliases or bots, and scores sync automatically when you play.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var config = window.WellbeingHubLeaderboardConfig || {};
  var BOARD_URL = config.leaderboardEndpoint || "/api/leaderboard";

  var statusEl = document.getElementById("board-status");
  var tabsEl = document.getElementById("board-tabs");
  var tableEl = document.getElementById("board-table");
  var accountEl = document.getElementById("alias-card");
  var pointsEl = document.getElementById("publish-card");
  if (!statusEl || !tabsEl || !tableEl || !accountEl || !pointsEl) return;

  var rows = [];
  var me = null;
  var error = null;

  function authHeaders() {
    var token = hub.auth && typeof hub.auth.token === "function" ? hub.auth.token() : "";
    return token ? { Authorization: "Bearer " + token } : {};
  }

  function load() {
    fetch(BOARD_URL, {
      cache: "no-store",
      credentials: "include",
      headers: authHeaders()
    })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        rows = Array.isArray(data.rows) ? data.rows : [];
        me = data.me || null;
        error = null;
        renderAll();
      })
      .catch(function (requestError) {
        error = requestError.message || "board unavailable";
        renderAll();
      });
  }

  function renderStatus() {
    var signedIn = !!(hub.auth && hub.auth.get());
    statusEl.innerHTML =
      '<div class="board-status__icon" aria-hidden="true">🌐</div><div><strong>' +
      (error ? "Could not reach the board" : "Live global board — real players only") +
      '</strong><p>' +
      (error
        ? "Please try again in a moment. (" + esc(error) + ")"
        : signedIn
          ? "Your best scores from every activity are added automatically. Signing out hides you from the board until you sign back in — your points are saved and picked up right where you left off."
          : "Create an account with a username you choose and you join the board automatically. Signing out takes you off the board until you return. No sample players, bots or fake names — only real accounts.") +
      "</p></div>";
  }

  function renderTabs() {
    var total = rows.reduce(function (sum, row) { return sum + (row.total || 0); }, 0);
    tabsEl.innerHTML =
      '<span class="board-tab is-active">🏆 Total points</span>' +
      '<span class="board-tab">👥 ' + rows.length + ' player' + (rows.length === 1 ? "" : "s") + '</span>' +
      '<span class="board-tab">⚡ ' + esc(total) + ' points played</span>';
  }

  function rowHTML(row, rank) {
    var isMine = me && row.userId === me;
    return (
      '<li class="board-row' + (isMine ? " is-mine" : "") + '">' +
      '<span class="board-rank">' + rank + "</span>" +
      '<span class="board-alias">' + esc(row.username || "Player") +
      (isMine ? '<small>you</small>' : "") +
      '<small>' + esc(row.activities || 0) + ' activit' + (row.activities === 1 ? "y" : "ies") + "</small>" +
      "</span>" +
      "<strong>" + esc(row.total || 0) + " <small>pts</small></strong></li>"
    );
  }

  function renderTable() {
    if (!rows.length) {
      tableEl.innerHTML =
        '<div class="board-table__head"><h2>🏆 Overall leaderboard</h2><span>Total points · all activities</span></div>' +
        '<p class="board-empty">No one has joined yet. Create an account and you will be first on the board.</p>' +
        '<p class="board-note">Only usernames and scores are shown. No real names, ages or answers.</p>';
      return;
    }

    var list = rows.map(function (row, index) { return rowHTML(row, index + 1); });

    tableEl.innerHTML =
      '<div class="board-table__head"><h2>🏆 Overall leaderboard</h2><span>All players · total points</span></div>' +
      '<ol class="board-list">' + list.join("") + "</ol>" +
      '<p class="board-note">Every account is on the board. Ranked by total points from your best result in every activity.</p>';
  }

  function renderAccount() {
    var signedIn = !!(hub.auth && hub.auth.get());
    if (!signedIn) {
      accountEl.innerHTML =
        "<h2>Join the board</h2>" +
        "<p>Choose a username and create an account. You appear on the board straight away, with zero points until you play.</p>" +
        '<div class="board-actions">' +
        '<button class="btn btn--primary" type="button" id="board-join">Create an account →</button>' +
        '<button class="btn btn--ghost" type="button" id="board-signin">Sign in</button>' +
        '</div>' +
        '<p class="board-note">Already played before? Sign in with the same username and password to continue where you left off.</p>';
      return;
    }

    var username = hub.auth.get().username;
    var mine = rows.filter(function (row) { return me && row.userId === me; })[0];
    accountEl.innerHTML =
      "<h2>Your account</h2>" +
      "<p>Signed in as <strong>" + esc(username) + "</strong>. You are on the board automatically.</p>" +
      '<div class="publish-row"><div><strong>' + esc(mine ? mine.total : 0) +
      " points</strong><small>from " + esc(mine ? mine.activities : 0) + " activities</small></div></div>" +
      '<div class="board-actions">' +
      '<button class="btn btn--ghost" type="button" id="board-sync">Refresh my scores ↻</button>' +
      '<button class="btn btn--danger" type="button" id="board-signout">Sign out</button>' +
      "</div>" +
      '<p class="board-note">Signing out takes you off the board. Your points are kept and return when you sign back in.</p>';
  }

  function renderPoints() {
    pointsEl.innerHTML =
      "<h2>How points work</h2>" +
      '<p class="publish-intro">One scoreboard for everyone. Your best result in every activity adds to your total.</p>' +
      '<div class="publish-row"><span aria-hidden="true">🎯</span><div><strong>Play anything</strong>' +
      "<small>Each game, survey and wellbeing activity counts once, at your best.</small></div></div>" +
      '<div class="publish-row"><span aria-hidden="true">⚡</span><div><strong>Fast reactions count too</strong>' +
      "<small>For Reaction Rush, quicker times earn more points.</small></div></div>" +
      '<div class="publish-row"><span aria-hidden="true">🥇</span><div><strong>Most points is first</strong>' +
      "<small>The top player is the same for everyone, everywhere.</small></div></div>";
  }

  function renderAll() {
    renderStatus();
    renderTabs();
    renderTable();
    renderAccount();
    renderPoints();
  }

  accountEl.addEventListener("click", function (event) {
    if (event.target.closest("#board-join") && hub.auth) hub.auth.open("register");
    if (event.target.closest("#board-signin") && hub.auth) hub.auth.open("login");
    if (event.target.closest("#board-sync") && hub.auth) {
      hub.auth.sync().then(load);
      hub.showToast("Checking your scores…", "info");
    }
    if (event.target.closest("#board-signout") && hub.auth && hub.auth.signOut) {
      hub.auth.signOut();
    }
  });

  document.addEventListener("wellbeinghub:auth", function () { load(); });
  document.addEventListener("wellbeinghub:scores-synced", function () { load(); });

  load();
})();
