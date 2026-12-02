/* ============================================================
   Wellbeing Hub — daily strengths scenario

   Once the strengths survey is finished, this picks one fresh
   scenario each day from the student's top strengths and saves
   their written response on this device.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  var data = window.WellbeingHubData;
  if (!hub || !data || !data.strengths) return;

  var root = document.getElementById("strengths-daily");
  if (!root) return;

  var esc = hub.escapeHTML;
  var config = data.strengths;
  var STORE_KEY = "strengthsDaily";
  var MAX_DAYS = 120;

  function results() {
    var saved = hub.storage.get("strengths", null);
    if (!saved || !Array.isArray(saved.top) || !saved.top.length) return null;
    return saved;
  }

  function entries() {
    var value = hub.storage.get(STORE_KEY, {});
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return value;
  }

  function saveEntry(entry) {
    var all = entries();
    all[entry.date] = entry;
    var keys = Object.keys(all).sort();
    if (keys.length > MAX_DAYS) {
      keys.slice(0, keys.length - MAX_DAYS).forEach(function (key) {
        delete all[key];
      });
    }
    hub.storage.set(STORE_KEY, all);
  }

  function topStrengthsHTML(top) {
    return top
      .map(function (strength) {
        return (
          '<span class="strength-daily__chip">' +
          esc(strength.icon || "✨") +
          " " +
          esc(strength.name) +
          "</span>"
        );
      })
      .join("");
  }

  function render() {
    var savedResults = results();
    if (!savedResults) {
      root.innerHTML =
        '<div class="strength-daily strength-daily--locked">' +
        '<span class="eyebrow">Daily scenario</span>' +
        '<h2>Unlock a new scenario every day</h2>' +
        '<p>Finish the strengths survey above and we will choose a fresh scenario from your top strengths each day.</p>' +
        '<a class="btn btn--primary" href="#survey-root">Take the survey →</a>' +
        "</div>";
      return;
    }

    var scenario = config.getDailyScenario(savedResults.top, new Date());
    if (!scenario) {
      root.innerHTML = "";
      return;
    }

    var all = entries();
    var saved = all[scenario.date];
    // If the student retakes the survey and their top strengths change, today's
    // prompt can change too. Do not show an answer written for a different prompt.
    if (saved && (saved.key !== scenario.key || saved.text !== scenario.text)) {
      saved = null;
    }
    var answer = saved && typeof saved.answer === "string" ? saved.answer : "";

    root.innerHTML =
      '<div class="strength-daily">' +
      '<div class="strength-daily__head">' +
      '<div><span class="eyebrow">Daily scenario · ' +
      esc(scenario.date) +
      "</span><h2>" +
      esc(scenario.icon) +
      " " +
      esc(scenario.name) +
      " in action</h2></div>" +
      '<span class="strength-daily__badge">New every day</span>' +
      "</div>" +
      '<p class="strength-daily__prompt">' +
      esc(scenario.text) +
      "</p>" +
      '<label class="strength-daily__label" for="strength-daily-answer">Your response</label>' +
      '<textarea id="strength-daily-answer" class="strength-daily__textarea" maxlength="800" rows="5" placeholder="Type your thoughts here…">' +
      esc(answer) +
      "</textarea>" +
      '<div class="strength-daily__meta"><span>' +
      (saved ? "Saved today ✓" : "A sentence is plenty.") +
      '</span><span data-daily-count>' +
      answer.length +
      " / 800</span></div>" +
      '<div class="strength-daily__actions">' +
      '<button class="btn btn--primary" type="button" data-save-daily>' +
      (saved ? "Update today's answer" : "Save today's answer") +
      "</button></div>" +
      '<p class="strength-daily__note">Chosen from your top strengths: ' +
      topStrengthsHTML(savedResults.top) +
      "</p>" +
      "</div>";
  }

  root.addEventListener("input", function (event) {
    var textarea = event.target.closest(".strength-daily__textarea");
    if (!textarea) return;
    var counter = root.querySelector("[data-daily-count]");
    if (counter) counter.textContent = textarea.value.length + " / 800";
  });

  root.addEventListener("click", function (event) {
    if (!event.target.closest("[data-save-daily]")) return;
    var savedResults = results();
    if (!savedResults) return;
    var scenario = config.getDailyScenario(savedResults.top, new Date());
    if (!scenario) return;
    var textarea = document.getElementById("strength-daily-answer");
    var text = textarea ? textarea.value.trim() : "";
    if (text.length < 2) {
      hub.showToast("Write a little first, then save.", "info");
      return;
    }
    saveEntry({
      date: scenario.date,
      key: scenario.key,
      name: scenario.name,
      icon: scenario.icon,
      text: scenario.text,
      answer: text,
      savedAt: new Date().toISOString()
    });
    hub.showToast("Today's scenario saved ✓", "success");
    render();
  });

  document.addEventListener("wellbeinghub:survey", function (event) {
    if (!event.detail || event.detail.key === "strengths") render();
  });

  hub.strengthsDaily = {
    render: render,
    entries: entries
  };

  render();
})();
