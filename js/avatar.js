/* ============================================================
   Wellbeing Hub — character creator
   A CSS-drawn character. No images, no uploads, no accounts.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var KEY = "avatar";

  var OPTIONS = [
    {
      key: "skin",
      label: "Skin tone",
      values: [
        { id: "1", label: "Light", color: "#f6d4b8" },
        { id: "2", label: "Sand", color: "#e8b892" },
        { id: "3", label: "Warm", color: "#c98a64" },
        { id: "4", label: "Deep", color: "#946147" },
        { id: "5", label: "Dark", color: "#6b4231" }
      ]
    },
    {
      key: "hair",
      label: "Hair colour",
      values: [
        { id: "1", label: "Black", color: "#2f2a2e" },
        { id: "2", label: "Brown", color: "#6b4632" },
        { id: "3", label: "Blonde", color: "#d9ad5c" },
        { id: "4", label: "Red", color: "#a8482f" },
        { id: "5", label: "Blue", color: "#4b78b8" },
        { id: "6", label: "Pink", color: "#d06b93" }
      ]
    },
    {
      key: "style",
      label: "Hair style",
      values: [
        { id: "short", label: "Short", icon: "💇" },
        { id: "curly", label: "Curly", icon: "🌀" },
        { id: "long", label: "Long", icon: "👩" },
        { id: "fringe", label: "Fringe", icon: "🧑" },
        { id: "bun", label: "Bun", icon: "🎀" }
      ]
    },
    {
      key: "eyes",
      label: "Eyes",
      values: [
        { id: "happy", label: "Happy", icon: "😊" },
        { id: "round", label: "Round", icon: "👀" },
        { id: "wink", label: "Wink", icon: "😉" }
      ]
    },
    {
      key: "outfit",
      label: "Outfit colour",
      values: [
        { id: "1", label: "Purple", color: "#6c5ce7" },
        { id: "2", label: "Teal", color: "#00b894" },
        { id: "3", label: "Orange", color: "#ffb142" },
        { id: "4", label: "Blue", color: "#0984e3" },
        { id: "5", label: "Pink", color: "#fd79a8" }
      ]
    },
    {
      key: "accessory",
      label: "Accessory",
      values: [
        { id: "none", label: "None", icon: "🚫" },
        { id: "glasses", label: "Glasses", icon: "👓" },
        { id: "headphones", label: "Headphones", icon: "🎧" },
        { id: "cap", label: "Cap", icon: "🧢" },
        { id: "clip", label: "Star clip", icon: "⭐" }
      ]
    },
    {
      key: "scene",
      label: "Background",
      values: [
        { id: "1", label: "Sunny", color: "#ffe7c7" },
        { id: "2", label: "Mint", color: "#d9f2e9" },
        { id: "3", label: "Sky", color: "#dbeafc" },
        { id: "4", label: "Lilac", color: "#eae2fb" },
        { id: "5", label: "Rose", color: "#fbe0ea" }
      ]
    }
  ];

  var DEFAULTS = {
    skin: "2",
    hair: "2",
    style: "short",
    eyes: "happy",
    outfit: "1",
    accessory: "none",
    scene: "4",
    name: "My Character"
  };

  var scene = document.getElementById("avatar-scene");
  var optionsEl = document.getElementById("avatar-options");
  var nameEl = document.getElementById("avatar-name");
  var badgesEl = document.getElementById("avatar-badges");
  var saveBtn = document.getElementById("save-avatar");
  var randomBtn = document.getElementById("random-avatar");
  if (!scene || !optionsEl || !nameEl || !badgesEl || !saveBtn || !randomBtn) return;

  function current() {
    var saved = hub.storage.get(KEY, null);
    var value = {};
    OPTIONS.forEach(function (group) {
      var valid = group.values.some(function (option) {
        return option.id === (saved && saved[group.key]);
      });
      value[group.key] = valid ? saved[group.key] : DEFAULTS[group.key];
    });
    value.name = saved && typeof saved.name === "string" ? saved.name.slice(0, 24) : DEFAULTS.name;
    return value;
  }

  function color(groupKey, id) {
    var group = OPTIONS.find(function (item) {
      return item.key === groupKey;
    });
    var option = group.values.find(function (item) {
      return item.id === id;
    });
    return option && option.color ? option.color : "#ffffff";
  }

  function renderCharacter(state) {
    var skin = color("skin", state.skin);
    var hair = color("hair", state.hair);
    var outfit = color("outfit", state.outfit);

    scene.setAttribute("style", "background:" + color("scene", state.scene) + ";");
    scene.innerHTML =
      '<div class="avatar-sparkle avatar-sparkle--one">✦</div>' +
      '<div class="avatar-sparkle avatar-sparkle--two">✧</div>' +
      '<div class="avatar-figure" style="--skin:' +
      skin +
      ";--hair:" +
      hair +
      ";--outfit:" +
      outfit +
      '">' +
      '<div class="avatar-body"><span class="avatar-collar"></span></div>' +
      '<div class="avatar-head">' +
      '<div class="avatar-hair avatar-hair--' +
      state.style +
      '"></div>' +
      '<div class="avatar-eyes avatar-eyes--' +
      state.eyes +
      '"><span></span><span></span></div>' +
      '<div class="avatar-mouth"></div>' +
      '<div class="avatar-accessory avatar-accessory--' +
      state.accessory +
      '"></div>' +
      "</div>" +
      "</div>";
    nameEl.textContent = state.name || DEFAULTS.name;
  }

  function renderOptions(state) {
    var nameGroup =
      '<div class="avatar-group"><label for="avatarName">Character name</label>' +
      '<input id="avatarName" type="text" maxlength="24" value="' +
      esc(state.name) +
      '" data-avatar-name placeholder="Give your character a name"></div>';

    optionsEl.innerHTML =
      nameGroup +
      OPTIONS.map(function (group) {
        return (
          '<div class="avatar-group"><span class="avatar-group__label">' +
          esc(group.label) +
          "</span><div class=\"avatar-swatches\">" +
          group.values
            .map(function (option) {
              var active = state[group.key] === option.id;
              var style = option.color ? " style=\"--swatch:" + option.color + "\"" : "";
              return (
                '<button type="button" class="avatar-swatch' +
                (active ? " is-active" : "") +
                '"' +
                style +
                ' data-group="' +
                group.key +
                '" data-value="' +
                esc(option.id) +
                '" aria-pressed="' +
                active +
                '" title="' +
                esc(option.label) +
                '">' +
                (option.color ? "" : '<span aria-hidden="true">' + option.icon + "</span>") +
                '<span class="sr-only">' +
                esc(option.label) +
                "</span></button>"
              );
            })
            .join("") +
          "</div></div>"
        );
      }).join("");
  }

  function renderBadges() {
    var earned = hub.badges && hub.badges.get ? hub.badges.get() : [];
    var all = hub.badges && hub.badges.list ? hub.badges.list : [];
    var shown = all.filter(function (badge) {
      return earned.indexOf(badge.id) !== -1;
    });
    badgesEl.innerHTML = shown.length
      ? shown
          .slice(0, 12)
          .map(function (badge) {
            return (
              '<span class="avatar-badge" title="' +
              esc(badge.desc) +
              '"><span aria-hidden="true">' +
              badge.icon +
              "</span><small>" +
              esc(badge.name) +
              "</small></span>"
            );
          })
          .join("")
      : '<p class="avatar-badges-empty">No badges yet — try a survey, a game or a kind challenge.</p>';
  }

  function refresh() {
    var state = current();
    renderCharacter(state);
    renderOptions(state);
    renderBadges();
  }

  optionsEl.addEventListener("click", function (event) {
    var button = event.target.closest("[data-group]");
    if (!button) return;
    var state = current();
    state[button.dataset.group] = button.dataset.value;
    hub.storage.set(KEY, state);
    renderCharacter(state);
    renderOptions(state);
  });

  optionsEl.addEventListener("input", function (event) {
    if (!event.target.matches("[data-avatar-name]")) return;
    var state = current();
    state.name = event.target.value.slice(0, 24);
    hub.storage.set(KEY, state);
    nameEl.textContent = state.name || DEFAULTS.name;
  });

  randomBtn.addEventListener("click", function () {
    var state = {};
    OPTIONS.forEach(function (group) {
      state[group.key] = group.values[Math.floor(Math.random() * group.values.length)].id;
    });
    state.name = DEFAULTS.name;
    hub.storage.set(KEY, state);
    hub.showToast("New look! Save it if you like it. 🎲", "info");
    refresh();
  });

  saveBtn.addEventListener("click", function () {
    var state = current();
    hub.storage.set(KEY, state);
    if (hub.badges) hub.badges.check();
    renderBadges();
    hub.showToast("Character saved — looking good! ✨", "success");
  });

  document.addEventListener("wellbeinghub:badges", renderBadges);

  refresh();
})();
