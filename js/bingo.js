/* ============================================================
   Wellbeing Hub — Kindness Bingo
   A 5 x 5 card of small real-world missions. Everything is saved
   in this browser only. No names, no accounts, no sharing.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var KEY = "bingo";
  var STATS_KEY = "bingoStats";

  var MISSIONS = [
    { icon: "🚪", text: "Hold a door open for someone" },
    { icon: "🙏", text: "Say thank you to someone by name" },
    { icon: "💬", text: "Give someone a genuine compliment" },
    { icon: "🧹", text: "Tidy something you did not make a mess of" },
    { icon: "📝", text: "Leave a kind note somewhere" },
    { icon: "🎒", text: "Help someone carry something" },
    { icon: "👋", text: "Greet someone you do not usually greet" },
    { icon: "🪑", text: "Give up your seat for someone" },
    { icon: "📚", text: "Recommend a book to a friend" },
    { icon: "🎧", text: "Let someone choose the music today" },
    { icon: "🍽️", text: "Help clear the table without being asked" },
    { icon: "🌱", text: "Water a plant at home or at school" },
    { icon: "✏️", text: "Share your notes with someone who was absent" },
    { icon: "🧩", text: "Invite someone into a game or activity" },
    { icon: "💛", text: "Do a small chore for someone in your family" },
    { icon: "🗑️", text: "Pick up a piece of litter and bin it" },
    { icon: "☕", text: "Make or pour a drink for someone" },
    { icon: "📣", text: "Cheer someone on before they start" },
    { icon: "🤝", text: "Include someone who is on their own" },
    { icon: "🎨", text: "Make something just to make someone smile" },
    { icon: "📱", text: "Send a kind message to a friend" },
    { icon: "🕊️", text: "Let a small annoyance go without comment" },
    { icon: "🧦", text: "Put your own things away so nobody has to" },
    { icon: "🫶", text: "Ask someone how they are and really listen" },
    { icon: "🎁", text: "Share something you enjoy with someone else" },
    { icon: "🏃", text: "Encourage someone who is trying their best" },
    { icon: "🍎", text: "Offer a healthy snack to someone" },
    { icon: "🧽", text: "Wipe down a shared space after using it" },
    { icon: "🎭", text: "Laugh at someone's joke, even a bad one" },
    { icon: "🪴", text: "Thank someone who looks after our school" },
    { icon: "📮", text: "Write a thank-you to a teacher or coach" },
    { icon: "🧠", text: "Ask a question that helps a group think" },
    { icon: "🪙", text: "Donate something you no longer need" },
    { icon: "🚶", text: "Walk with someone instead of rushing past" },
    { icon: "🛠️", text: "Fix or report something that is broken" },
    { icon: "🎈", text: "Celebrate someone else's good news" },
    { icon: "🧑‍🤝‍🧑", text: "Team up with someone you do not know well" },
    { icon: "📖", text: "Read with or to someone younger" },
    { icon: "🌟", text: "Tell someone about a strength you see in them" },
    { icon: "🌈", text: "Make a quiet moment brighter for someone" }
  ];

  var cardEl = document.getElementById("bingo-card");
  var summaryEl = document.getElementById("bingo-summary");
  var newBtn = document.getElementById("new-card");
  var shareBtn = document.getElementById("share-card");
  if (!cardEl || !summaryEl) return;

  var LINES = [
    [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19], [20, 21, 22, 23, 24],
    [0, 5, 10, 15, 20], [1, 6, 11, 16, 21], [2, 7, 12, 17, 22],
    [3, 8, 13, 18, 23], [4, 9, 14, 19, 24],
    [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]
  ];

  function shuffle(items) {
    var list = items.slice();
    for (var i = list.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = list[i];
      list[i] = list[j];
      list[j] = temp;
    }
    return list;
  }

  function stats() {
    var value = hub.storage.get(STATS_KEY, { doneTotal: 0, lines: 0, cards: 0 });
    if (!value || typeof value !== "object") return { doneTotal: 0, lines: 0, cards: 0 };
    return {
      doneTotal: value.doneTotal || 0,
      lines: value.lines || 0,
      cards: value.cards || 0
    };
  }

  function saveStats(value) {
    hub.storage.set(STATS_KEY, value);
  }

  function freeCell() {
    return { free: true, icon: "⭐", text: "Free space — you are already here!", done: true };
  }

  function newCard() {
    var cells = shuffle(MISSIONS)
      .slice(0, 24)
      .map(function (mission) {
        return { icon: mission.icon, text: mission.text, done: false };
      });
    cells.splice(12, 0, freeCell());

    var card = { cells: cells, lines: [], made: new Date().toISOString() };
    hub.storage.set(KEY, card);
    var value = stats();
    value.cards += 1;
    saveStats(value);
    return card;
  }

  function getCard() {
    var card = hub.storage.get(KEY, null);
    if (
      !card ||
      !Array.isArray(card.cells) ||
      card.cells.length !== 25 ||
      !Array.isArray(card.lines)
    ) {
      return newCard();
    }
    return card;
  }

  function completedLines(card) {
    return LINES.map(function (line, index) {
      return line.every(function (cellIndex) {
        return card.cells[cellIndex].done;
      }) ? index : null;
    }).filter(function (index) {
      return index !== null && card.lines.indexOf(index) === -1;
    });
  }

  function render() {
    var card = getCard();
    var doneCount = card.cells.filter(function (cell) {
      return cell.done && !cell.free;
    }).length;

    summaryEl.innerHTML =
      '<div class="bingo-stat">' +
      '<strong>' + doneCount + ' / 24</strong>' +
      "<span>missions stamped</span></div>" +
      '<div class="bingo-stat">' +
      "<strong>" + card.lines.length + "</strong>" +
      "<span>bingo lines</span></div>" +
      '<div class="bingo-stat">' +
      "<strong>" + stats().doneTotal + "</strong>" +
      "<span>kind acts in total</span></div>";

    cardEl.innerHTML =
      '<div class="bingo-banner">' +
      '<span aria-hidden="true">💛</span>' +
      "<div><strong>My Kindness Card</strong><small>Tap a square after you do the kind act</small></div>" +
      "</div>" +
      '<div class="bingo-grid">' +
      card.cells
        .map(function (cell, index) {
          return (
            '<button type="button" class="bingo-cell' +
            (cell.done ? " is-done" : "") +
            (cell.free ? " is-free" : "") +
            '" data-cell="' +
            index +
            '" aria-pressed="' +
            !!cell.done +
            '"' +
            (cell.free ? " disabled" : "") +
            ">" +
            '<span class="bingo-cell__icon" aria-hidden="true">' +
            (cell.done ? "✓ " : "") +
            esc(cell.icon) +
            "</span>" +
            '<span class="bingo-cell__text">' +
            esc(cell.text) +
            "</span></button>"
          );
        })
        .join("") +
      "</div>" +
      (card.lines.length
        ? '<p class="bingo-cheer">🎉 You have ' +
          card.lines.length +
          " bingo " +
          (card.lines.length === 1 ? "line" : "lines") +
          " on this card. Amazing!</p>"
        : '<p class="bingo-cheer bingo-cheer--quiet">Five in a row, across, down or diagonal makes a bingo.</p>');
  }

  cardEl.addEventListener("click", function (event) {
    var cellButton = event.target.closest("[data-cell]");
    if (!cellButton || cellButton.disabled) return;

    var card = getCard();
    var index = Number(cellButton.dataset.cell);
    var cell = card.cells[index];
    if (!cell || cell.free) return;

    cell.done = !cell.done;
    var value = stats();
    value.doneTotal = Math.max(0, value.doneTotal + (cell.done ? 1 : -1));

    var fresh = completedLines(card);
    if (fresh.length) {
      card.lines = card.lines.concat(fresh);
      value.lines += fresh.length;
      hub.showToast("BINGO! " + fresh.length + " line done 🎉", "success");
    }

    hub.storage.set(KEY, card);
    saveStats(value);
    if (hub.badges) hub.badges.check();
    render();
  });

  if (newBtn) {
    newBtn.addEventListener("click", function () {
      var card = getCard();
      var stamped = card.cells.filter(function (cell) {
        return cell.done && !cell.free;
      }).length;
      if (stamped && !window.confirm("Get a fresh card? Your current stamps will be cleared.")) return;
      newCard();
      hub.showToast("Fresh card ready — go spread some kindness!", "success");
      render();
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var card = getCard();
      var stamped = card.cells.filter(function (cell) {
        return cell.done && !cell.free;
      }).length;
      var text =
        "My Kindness Bingo 🌈\n" +
        stamped +
        "/24 missions stamped · " +
        card.lines.length +
        " bingo lines\n" +
        card.cells
          .filter(function (cell) {
            return cell.done && !cell.free;
          })
          .map(function (cell) {
            return "✓ " + cell.text;
          })
          .join("\n");

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            hub.showToast("Bingo card copied — paste it anywhere.", "success");
          },
          function () {
            hub.showToast("Copy unavailable in this browser.", "info");
          }
        );
      } else {
        hub.showToast("Copy unavailable in this browser.", "info");
      }
    });
  }

  render();
  if (hub.badges) hub.badges.check();
})();
