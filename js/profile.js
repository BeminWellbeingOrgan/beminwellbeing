/* ============================================================
   Wellbeing Hub — one-time entry profile + visit streak
   Asks for name, age, year level and interests once, then
   remembers them on this device. Editable from My Progress.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var INTERESTS = [
    { key: "art", label: "🎨 Art & drawing" },
    { key: "coding", label: "💻 Gaming & coding" },
    { key: "sport", label: "⚽ Sport" },
    { key: "reading", label: "📚 Reading" },
    { key: "music", label: "🎵 Music" },
    { key: "nature", label: "🌱 Nature" },
    { key: "puzzles", label: "🧩 Puzzles" },
    { key: "helping", label: "💛 Helping others" },
    { key: "cooking", label: "🍳 Cooking" },
    { key: "drama", label: "🎭 Drama" }
  ];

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

  function yesterdayKey() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return dateKey(d);
  }

  function updateStreak() {
    var today = dateKey();
    var streak = hub.storage.get("streak", { current: 0, best: 0, last: null });
    if (streak.last === today) return streak;

    streak.current = streak.last === yesterdayKey() ? streak.current + 1 : 1;
    streak.best = Math.max(streak.best || 0, streak.current);
    streak.last = today;
    hub.storage.set("streak", streak);
    return streak;
  }

  function getProfile() {
    return hub.storage.get("profile", null);
  }

  function interestsHTML(selected) {
    return INTERESTS.map(function (interest) {
      var checked = selected && selected.indexOf(interest.key) !== -1;
      return (
        '<label class="interest-chip">' +
        '<input type="checkbox" value="' +
        interest.key +
        '"' +
        (checked ? " checked" : "") +
        ">" +
        "<span>" +
        esc(interest.label) +
        "</span></label>"
      );
    }).join("");
  }

  function buildOverlay(profile, editing) {
    var yearOptions = [7, 8, 9]
      .map(function (year) {
        var chosen = profile && String(profile.year) === String(year);
        return (
          '<button type="button" class="year-chip' +
          (chosen ? " is-selected" : "") +
          '" data-year="' +
          year +
          '" aria-pressed="' +
          chosen +
          '">Year ' +
          year +
          "</button>"
        );
      })
      .join("");

    return (
      '<div class="onboarding" id="onboarding" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">' +
      '<div class="onboarding__card">' +
      '<div class="onboarding__icon" aria-hidden="true">✨</div>' +
      '<span class="eyebrow">' +
      (editing ? "Your details" : "Welcome to Wellbeing Hub") +
      "</span>" +
      '<h2 id="onboarding-title">' +
      (editing ? "Edit your profile" : "Let's get to know you") +
      "</h2>" +
      "<p>" +
      (editing
        ? "Change anything below. Your new choices update the whole hub."
        : "Answer these once so we can make your surveys, games and daily tasks feel right for you.") +
      "</p>" +
      '<form id="onboarding-form" novalidate>' +
      '<label class="field"><span>What should we call you?</span>' +
      '<input id="profile-name" type="text" maxlength="40" autocomplete="given-name" placeholder="Your first name" value="' +
      esc(profile ? profile.name : "") +
      '"></label>' +
      '<div class="field-row">' +
      '<label class="field"><span>How old are you?</span>' +
      '<input id="profile-age" type="number" min="10" max="15" placeholder="e.g. 12" value="' +
      esc(profile ? profile.age : "") +
      '"></label>' +
      '<div class="field"><span>What year are you in?</span>' +
      '<div class="year-chips" id="profile-years">' +
      yearOptions +
      "</div></div>" +
      "</div>" +
      '<fieldset class="interests"><legend>What are you into? (pick at least one)</legend>' +
      '<div class="interest-grid">' +
      interestsHTML(profile ? profile.interests : []) +
      "</div></fieldset>" +
      '<p class="form-error" id="onboarding-error" role="alert"></p>' +
      '<div class="onboarding__actions">' +
      '<button class="btn btn--primary btn--large" type="submit">' +
      (editing ? "Save changes ✓" : "Let's go →") +
      "</button>" +
      (editing
        ? '<button class="btn btn--ghost" type="button" id="onboarding-cancel">Cancel</button>'
        : "") +
      "</div>" +
      "</form>" +
      '<p class="onboarding__note">🔒 Saved only on this device. Your account never sees these details.</p>' +
      "</div></div>"
    );
  }

  function open(editing) {
    if (document.getElementById("onboarding")) return;
    var profile = getProfile();
    document.body.insertAdjacentHTML("beforeend", buildOverlay(profile, !!editing));
    document.body.classList.add("profile-locked");

    var overlay = document.getElementById("onboarding");
    var form = document.getElementById("onboarding-form");
    var year = profile ? Number(profile.year) : null;

    overlay.addEventListener("click", function (event) {
      var chip = event.target.closest("[data-year]");
      if (chip) {
        year = Number(chip.dataset.year);
        overlay.querySelectorAll("[data-year]").forEach(function (button) {
          var selected = Number(button.dataset.year) === year;
          button.classList.toggle("is-selected", selected);
          button.setAttribute("aria-pressed", String(selected));
        });
        return;
      }
      if (event.target.closest("#onboarding-cancel")) close();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("profile-name").value.trim();
      var age = Number(document.getElementById("profile-age").value);
      var interests = Array.prototype.slice
        .call(overlay.querySelectorAll('input[type="checkbox"]:checked'))
        .map(function (input) {
          return input.value;
        });
      var error = document.getElementById("onboarding-error");

      if (name.length < 2) {
        error.textContent = "Please tell us what to call you (at least 2 letters).";
        return;
      }
      if (!isFinite(age) || age < 10 || age > 15) {
        error.textContent = "Please enter an age between 10 and 15.";
        return;
      }
      if (!year) {
        error.textContent = "Please choose Year 7, 8 or 9.";
        return;
      }
      if (!interests.length) {
        error.textContent = "Pick at least one thing you are interested in.";
        return;
      }

      hub.storage.set("profile", {
        name: name,
        age: age,
        year: year,
        interests: interests,
        joined: new Date().toISOString()
      });

      close();
      document.dispatchEvent(new CustomEvent("wellbeinghub:profile"));
      hub.showToast(
        editing ? "Your profile was updated ✓" : "Welcome, " + name + "!",
        "success"
      );
      if (hub.badges) hub.badges.check();
    });

    var firstInput = document.getElementById("profile-name");
    if (firstInput) firstInput.focus();
  }

  function close() {
    var overlay = document.getElementById("onboarding");
    if (overlay) overlay.remove();
    document.body.classList.remove("profile-locked");
  }

  hub.profile = {
    get: getProfile,
    open: open,
    close: close,
    interests: INTERESTS,
    dateKey: dateKey
  };
  hub.streak = { get: updateStreak };
  updateStreak();

  // The account sign-in opens first on a signed-out visit. Once the user is
  // signed in, auth.js opens this profile form only if details are missing.
})();
