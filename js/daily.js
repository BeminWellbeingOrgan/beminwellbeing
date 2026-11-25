/* ============================================================
   Wellbeing Hub — fresh daily tasks
   Three small prompts each day, chosen from the student's
   interests and tuned to their year level.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var TASKS = [
    { id: "art-1", interest: "art", icon: "🎨", levels: { 7: "Doodle a tiny comic about your day", 8: "Draw a three-panel comic with a problem and a fix", 9: "Design a poster that explains one strength to a new student" } },
    { id: "art-2", interest: "art", icon: "🖍️", levels: { 7: "Colour one page for five minutes", 8: "Try a new art style for ten minutes", 9: "Combine two styles into one piece and explain the choice" } },
    { id: "code-1", interest: "coding", icon: "💻", levels: { 7: "Change one rule in a game you know", 8: "Write down the steps for your morning routine", 9: "Find and fix a mistake in a set of instructions" } },
    { id: "code-2", interest: "coding", icon: "🤖", levels: { 7: "Try a ten-minute beginner coding puzzle", 8: "Make a simple quiz with three questions", 9: "Explain how a loop works to a friend" } },
    { id: "sport-1", interest: "sport", icon: "⚽", levels: { 7: "Invite someone to join your game", 8: "Lead a ten-minute warm-up", 9: "Coach a younger player on one skill" } },
    { id: "sport-2", interest: "sport", icon: "🏃", levels: { 7: "Take a short walk outside", 8: "Try a new sport or activity for ten minutes", 9: "Plan a fair rotation so everyone gets a turn" } },
    { id: "read-1", interest: "reading", icon: "📚", levels: { 7: "Read ten pages of a book", 8: "Read a chapter and write down one question", 9: "Summarise a short article in three sentences" } },
    { id: "read-2", interest: "reading", icon: "📖", levels: { 7: "Tell a friend about a character you like", 8: "Try a genre you have never read before", 9: "Compare two characters' choices and say what you learned" } },
    { id: "music-1", interest: "music", icon: "🎵", levels: { 7: "Make a playlist for a friend", 8: "Learn the first four bars of a song", 9: "Write four lines of lyrics about one of your strengths" } },
    { id: "music-2", interest: "music", icon: "🎤", levels: { 7: "Sing along to one song", 8: "Practise a chorus twice", 9: "Give a friend one piece of helpful feedback on their playing" } },
    { id: "nature-1", interest: "nature", icon: "🌱", levels: { 7: "Spot five colours on a walk", 8: "Find three plants and describe them", 9: "Research one local environmental issue" } },
    { id: "nature-2", interest: "nature", icon: "🪴", levels: { 7: "Water a plant and check its leaves", 8: "Measure how much a plant grew this week", 9: "Plan one small change that would help wildlife near you" } },
    { id: "puzzle-1", interest: "puzzles", icon: "🧩", levels: { 7: "Do one short puzzle", 8: "Solve a logic grid puzzle", 9: "Explain the strategy behind a puzzle to someone" } },
    { id: "puzzle-2", interest: "puzzles", icon: "♟️", levels: { 7: "Play one round of a board game", 8: "Try to beat your own best score", 9: "Play a game and describe two decisions you made" } },
    { id: "help-1", interest: "helping", icon: "💛", levels: { 7: "Thank someone by name today", 8: "Help with a chore before being asked", 9: "Plan a twenty-minute way to help someone this week" } },
    { id: "help-2", interest: "helping", icon: "🙏", levels: { 7: "Hold a door or pass something along", 8: "Check in with someone who looks left out", 9: "Ask a local group what help they actually need" } },
    { id: "cook-1", interest: "cooking", icon: "🍳", levels: { 7: "Make a simple snack for someone", 8: "Follow a recipe and change one safe step", 9: "Plan and cook a simple meal for your family" } },
    { id: "drama-1", interest: "drama", icon: "🎭", levels: { 7: "Practise a one-minute introduction", 8: "Improvise a short two-character scene", 9: "Speak for two minutes on something you believe" } }
  ];

  function today() {
    var profile = hub.profile ? hub.profile.get() : null;
    var year = profile ? Number(profile.year) : 7;
    var date = hub.profile ? hub.profile.dateKey() : new Date().toISOString().slice(0, 10);
    var stored = hub.storage.get("daily", null);

    if (stored && stored.date === date && Array.isArray(stored.tasks) && stored.tasks.length === 3) {
      return stored;
    }

    var interests = profile && Array.isArray(profile.interests) ? profile.interests : [];
    var matching = TASKS.filter(function (task) {
      return interests.indexOf(task.interest) !== -1;
    });
    var others = TASKS.filter(function (task) {
      return interests.indexOf(task.interest) === -1;
    });

    function pick(pool) {
      if (!pool.length) return null;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    var chosen = [];
    var first = pick(matching);
    if (first) chosen.push(first);
    var second = pick(matching.filter(function (t) { return chosen.indexOf(t) === -1; }));
    if (second) chosen.push(second);
    while (chosen.length < 3) {
      var next = pick(others.filter(function (t) { return chosen.indexOf(t) === -1; }));
      if (!next) break;
      chosen.push(next);
    }
    while (chosen.length < 3 && chosen.length < TASKS.length) {
      var fallback = pick(TASKS.filter(function (t) { return chosen.indexOf(t) === -1; }));
      if (!fallback) break;
      chosen.push(fallback);
    }

    var result = {
      date: date,
      tasks: chosen.slice(0, 3).map(function (task) {
        return {
          id: task.id,
          icon: task.icon,
          interest: task.interest,
          title: task.levels[year] || task.levels[7],
          done: false
        };
      })
    };
    hub.storage.set("daily", result);
    return result;
  }

  function render() {
    var panel = document.getElementById("daily-panel");
    if (!panel) return;

    var data = today();
    var profile = hub.profile ? hub.profile.get() : null;
    var streak = hub.streak ? hub.streak.get() : { current: 0, best: 0 };
    var done = data.tasks.filter(function (task) { return task.done; }).length;

    panel.innerHTML =
      '<div class="daily-panel__head">' +
      '<div><span class="eyebrow">Today\'s quests' +
      (profile ? " · Year " + profile.year : "") +
      "</span><h2>Three small things for today</h2>" +
      "<p>Picked from what you like. Tick them off whenever you are ready.</p></div>" +
      '<div class="daily-panel__count"><strong>' +
      done +
      " / 3</strong><span>done today</span></div>" +
      "</div>" +
      '<div class="daily-list">' +
      data.tasks
        .map(function (task) {
          return (
            '<button class="daily-task' +
            (task.done ? " is-done" : "") +
            '" type="button" data-daily="' +
            task.id +
            '" aria-pressed="' +
            task.done +
            '"><span class="daily-task__icon" aria-hidden="true">' +
            task.icon +
            '</span><span class="daily-task__text"><strong>' +
            esc(task.title) +
            "</strong><small>" +
            (task.done ? "Completed — nice work!" : "Tap when you have done it") +
            '</small></span><span class="daily-task__check" aria-hidden="true">' +
            (task.done ? "✓" : "") +
            "</span></button>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="daily-streak"><span aria-hidden="true">🔥</span> ' +
      streak.current +
      " day streak · best " +
      streak.best +
      " days</div>";
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-daily]");
    if (!button) return;
    var data = today();
    var task = data.tasks.find(function (item) {
      return item.id === button.dataset.daily;
    });
    if (!task) return;
    task.done = !task.done;
    hub.storage.set("daily", data);
    render();
    if (hub.badges) hub.badges.check();
    document.dispatchEvent(new CustomEvent("wellbeinghub:daily"));
  });

  document.addEventListener("wellbeinghub:profile", function () {
    hub.storage.remove("daily");
    today();
    render();
  });

  hub.daily = { today: today, render: render, tasks: TASKS };
  render();
  if (hub.badges) hub.badges.check();
})();
