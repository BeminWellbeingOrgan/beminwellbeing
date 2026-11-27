/* ============================================================
   Wellbeing Hub — Mood check-in & gratitude jar
   Private, local-only, and deliberately gentle. Not a mental
   health service — the page says so in plain language.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var MOODS = [
    {
      key: "great",
      icon: "🌈",
      label: "Great",
      prompt: "Good day? Let's keep it going.",
      ideas: [
        "Tell someone what made today good",
        "Write it in your gratitude jar",
        "Do one kind thing for a future you"
      ]
    },
    {
      key: "okay",
      icon: "😊",
      label: "Okay",
      prompt: "Steady is a perfectly good place to be.",
      ideas: [
        "Take five slow breaths",
        "Stretch your shoulders and neck",
        "Notice one good thing around you"
      ]
    },
    {
      key: "meh",
      icon: "😐",
      label: "Meh",
      prompt: "A small reset might help.",
      ideas: [
        "Drink some water and have a short walk",
        "Put on one song you like",
        "Do one tiny task to feel moved forward"
      ]
    },
    {
      key: "low",
      icon: "😕",
      label: "Low",
      prompt: "Be gentle with yourself today.",
      ideas: [
        "Talk to someone you trust",
        "Wrap up in something warm or take a break",
        "Do only the next small thing, not the whole day"
      ]
    },
    {
      key: "overwhelmed",
      icon: "😣",
      label: "Overwhelmed",
      prompt: "Pause. Everything can wait a moment.",
      ideas: [
        "Breathe in for 4, hold for 4, out for 6 — three times",
        "Write down what is on your mind, then circle one thing",
        "Ask an adult to help you sort out the next step"
      ]
    }
  ];

  var panel = document.getElementById("mood-panel");
  var weekEl = document.getElementById("mood-week");
  var jarBox = document.getElementById("jar-box");
  var gratitudeList = document.getElementById("gratitude-list");
  var input = document.getElementById("gratitude-input");
  var addBtn = document.getElementById("add-gratitude");
  if (!panel || !weekEl || !jarBox || !gratitudeList || !input || !addBtn) return;

  function dateKey(date) {
    var d = date || new Date();
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }

  function shiftDate(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  }

  function moodData() {
    var data = hub.storage.get("mood", null);
    if (!data || typeof data !== "object" || !data.entries) {
      return { entries: {}, checkIns: 0 };
    }
    return data;
  }

  function gratitudeData() {
    var data = hub.storage.get("gratitude", []);
    return Array.isArray(data) ? data : [];
  }

  function getMood(key) {
    return MOODS.find(function (mood) {
      return mood.key === key;
    });
  }

  function renderPanel(selectedKey) {
    var data = moodData();
    var today = dateKey();
    var saved = data.entries[today];
    var chosen = getMood(selectedKey || (saved && saved.mood));
    var note = chosen && selectedKey ? "" : saved && saved.note ? saved.note : "";

    var moodButtons = MOODS.map(function (mood) {
      var active = chosen && chosen.key === mood.key;
      return (
        '<button type="button" class="mood-choice' +
        (active ? " is-active" : "") +
        '" data-mood="' +
        mood.key +
        '" aria-pressed="' +
        !!active +
        '">' +
        '<span aria-hidden="true">' +
        mood.icon +
        "</span><strong>" +
        mood.label +
        "</strong></button>"
      );
    }).join("");

    var ideasHTML = chosen
      ? '<div class="mood-ideas"><h3>' +
        esc(chosen.prompt) +
        "</h3><ul>" +
        chosen.ideas
          .map(function (idea) {
            return "<li>" + esc(idea) + "</li>";
          })
          .join("") +
        "</ul></div>"
      : '<p class="mood-hint">Pick the face that is closest to how you feel right now.</p>';

    panel.innerHTML =
      '<div class="mood-panel__head">' +
      '<span class="eyebrow">Today · ' +
      esc(today) +
      "</span>" +
      "<h2>How are you feeling?</h2>" +
      "<p>No right answer. It is just a moment of noticing.</p></div>" +
      '<div class="mood-choices">' +
      moodButtons +
      "</div>" +
      ideasHTML +
      (chosen
        ? '<div class="mood-save">' +
          '<label class="sr-only" for="mood-note">Anything you want to add?</label>' +
          '<input id="mood-note" type="text" maxlength="140" placeholder="Anything you want to add? (optional)" value="' +
          esc(note) +
          '" data-mood-note>' +
          '<button class="btn btn--primary" type="button" data-save-mood>' +
          (saved && saved.mood === chosen.key ? "Update check-in ✅" : "Save check-in ✅") +
          "</button></div>"
        : "") +
      (saved
        ? '<p class="mood-saved-note">You already checked in today. You can change it any time.</p>'
        : "");
  }

  function renderWeek() {
    var data = moodData();
    var days = [];
    for (var i = 6; i >= 0; i -= 1) {
      var date = shiftDate(-i);
      var key = dateKey(date);
      var entry = data.entries[key];
      var mood = entry ? getMood(entry.mood) : null;
      days.push(
        '<div class="week-day' +
        (i === 0 ? " is-today" : "") +
        '">' +
        '<span class="week-day__icon" aria-hidden="true">' +
        (mood ? mood.icon : "·") +
        "</span>" +
        "<strong>" +
        esc(date.toLocaleDateString(undefined, { weekday: "short" })) +
        "</strong>" +
        "<small>" +
        (mood ? esc(mood.label) : "—") +
        "</small></div>"
      );
    }

    var checkIns = data.checkIns || Object.keys(data.entries).length;
    weekEl.innerHTML =
      '<div class="week-card"><h3>Your last 7 days</h3>' +
      '<div class="week-grid">' +
      days.join("") +
      "</div>" +
      '<p class="week-note">' +
      checkIns +
      " check-in" +
      (checkIns === 1 ? "" : "s") +
      " saved on this device. Every one counts.</p></div>";
  }

  function renderJar(highlight) {
    var notes = gratitudeData();
    var total = notes.length;

    jarBox.innerHTML =
      '<div class="jar-art" aria-hidden="true">' +
      '<div class="jar-art__lid"></div>' +
      '<div class="jar-art__glass">' +
      notes
        .slice(-9)
        .map(function (note, index) {
          return '<span class="jar-note jar-note--' + (index % 5) + '">✨</span>';
        })
        .join("") +
      "</div></div>" +
      "<strong>" +
      total +
      " good moment" +
      (total === 1 ? "" : "s") +
      " in your jar</strong>" +
      '<button class="btn btn--outline" type="button" id="pick-memory"' +
      (total ? "" : " disabled") +
      ">Pick a memory 🎲</button>" +
      (highlight ? '<div class="memory-pop">✨ “' + esc(highlight) + '”</div>' : "");

    gratitudeList.innerHTML = notes.length
      ? notes
          .slice()
          .reverse()
          .slice(0, 8)
          .map(function (note) {
            return (
              '<div class="gratitude-item"><span aria-hidden="true">💛</span>' +
              '<div><p>' +
              esc(note.text) +
              "</p><small>" +
              esc(note.date) +
              "</small></div>" +
              '<button type="button" class="gratitude-delete" data-delete="' +
              esc(note.id) +
              '" aria-label="Remove this note">✕</button></div>'
            );
          })
          .join("")
      : '<p class="jar-empty">Your jar is waiting. Add something small that went well today.</p>';
  }

  panel.addEventListener("click", function (event) {
    var moodButton = event.target.closest("[data-mood]");
    if (moodButton) {
      renderPanel(moodButton.dataset.mood);
      var noteField = panel.querySelector("[data-mood-note]");
      var saveField = panel.querySelector("[data-save-mood]");
      if (noteField && saveField) {
        noteField.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }

    if (!event.target.closest("[data-save-mood]")) return;
    var chosen = panel.querySelector(".mood-choice.is-active");
    var noteField = panel.querySelector("[data-mood-note]");
    if (!chosen) return;

    var data = moodData();
    data.entries[dateKey()] = {
      mood: chosen.dataset.mood,
      note: noteField ? noteField.value.trim().slice(0, 140) : "",
      at: new Date().toISOString()
    };
    data.checkIns = Object.keys(data.entries).length;
    hub.storage.set("mood", data);
    hub.showToast("Check-in saved. Thanks for noticing how you feel. 💙", "success");
    if (hub.badges) hub.badges.check();
    renderPanel();
    renderWeek();
  });

  addBtn.addEventListener("click", function () {
    var text = input.value.trim().slice(0, 140);
    if (!text) {
      hub.showToast("Add a few words first.", "info");
      input.focus();
      return;
    }
    var notes = gratitudeData();
    notes.push({
      id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 7),
      text: text,
      date: dateKey()
    });
    hub.storage.set("gratitude", notes.slice(-30));
    input.value = "";
    hub.showToast("Saved to your gratitude jar ✨", "success");
    if (hub.badges) hub.badges.check();
    renderJar();
  });

  input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") addBtn.click();
  });

  gratitudeList.addEventListener("click", function (event) {
    var del = event.target.closest("[data-delete]");
    if (!del) return;
    if (!window.confirm("Remove this good moment from your jar?")) return;
    var notes = gratitudeData().filter(function (note) {
      return note.id !== del.dataset.delete;
    });
    hub.storage.set("gratitude", notes);
    renderJar();
  });

  jarBox.addEventListener("click", function (event) {
    if (!event.target.closest("#pick-memory")) return;
    var notes = gratitudeData();
    if (!notes.length) return;
    var picked = notes[Math.floor(Math.random() * notes.length)];
    renderJar(picked.text);
  });

  renderPanel();
  renderWeek();
  renderJar();
  if (hub.badges) hub.badges.check();
})();
