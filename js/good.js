/* ============================================================
   Wellbeing Hub — "What Good Can You Do?" challenges
   Real, small actions with a strength and simple steps.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var KEY = "good";
  var FILTERS = ["All", "At school", "With friends", "At home", "In my community", "Done ✓"];

  var CHALLENGES = [
    {
      id: "thank-you",
      icon: "🙏",
      title: "Say a proper thank you",
      category: "At school",
      strength: "Kindness",
      time: "2 minutes",
      summary: "Thank someone who helped you this week — and say exactly what helped.",
      steps: ["Think of one person who made your day easier.", "Tell them what they did and why it mattered.", "Say it face to face, or send a short message."]
    },
    {
      id: "invite-someone",
      icon: "💛",
      title: "Invite someone new",
      category: "With friends",
      strength: "Kindness",
      time: "5 minutes",
      summary: "Ask someone who is on their own to join what you are doing.",
      steps: ["Look around at break or lunch.", "Smile and ask a simple question.", "Make space for them in the game or chat."]
    },
    {
      id: "quiet-voice",
      icon: "👂",
      title: "Make room for a quiet voice",
      category: "At school",
      strength: "Listening",
      time: "One discussion",
      summary: "Let someone else speak first, then show you heard them.",
      steps: ["Listen without planning your reply.", "Repeat one thing they said in your own words.", "Ask them a follow-up question."]
    },
    {
      id: "tidy-up",
      icon: "🧹",
      title: "Tidy up without being asked",
      category: "At school",
      strength: "Teamwork",
      time: "3 minutes",
      summary: "Leave a shared space a little better than you found it.",
      steps: ["Look for one small mess: a table, a shelf or the floor.", "Clear just that one spot.", "Do it quietly and let the space speak."]
    },
    {
      id: "cook-for-someone",
      icon: "🍳",
      title: "Make something for someone",
      category: "At home",
      strength: "Kindness",
      time: "15 minutes",
      summary: "Prepare a simple snack or drink for someone in your home.",
      steps: ["Ask what they would like, or choose a favourite.", "Keep it simple and safe — ask an adult if you need to.", "Serve it with a smile."]
    },
    {
      id: "ten-minutes",
      icon: "📵",
      title: "Give someone ten minutes",
      category: "At home",
      strength: "Listening",
      time: "10 minutes",
      summary: "Put your phone away and give someone your full attention.",
      steps: ["Ask a family member how their day went.", "Put your phone in another room.", "Ask two questions before sharing your own news."]
    },
    {
      id: "cheer-a-win",
      icon: "🌟",
      title: "Cheer someone's win",
      category: "With friends",
      strength: "Confidence",
      time: "1 minute",
      summary: "Be the first to celebrate a friend's success, big or small.",
      steps: ["Notice something they did well.", "Say it out loud, specifically.", "Ask how they feel about it."]
    },
    {
      id: "odd-job",
      icon: "🤝",
      title: "Take the job nobody wants",
      category: "With friends",
      strength: "Teamwork",
      time: "5 minutes",
      summary: "Pick up the boring part of a group task so nobody is stuck.",
      steps: ["Spot a job everyone is avoiding.", "Offer to do it before anyone asks.", "Do it with a good attitude."]
    },
    {
      id: "kind-note",
      icon: "✉️",
      title: "Leave a kind note",
      category: "At school",
      strength: "Creativity",
      time: "3 minutes",
      summary: "Make a tiny note or drawing that brightens someone's day.",
      steps: ["Think of someone who needs a lift.", "Write one short, specific kind sentence.", "Leave it somewhere they will find it."]
    },
    {
      id: "help-neighbour",
      icon: "🏡",
      title: "Help a neighbour",
      category: "In my community",
      strength: "Kindness",
      time: "10 minutes",
      summary: "Offer a small hand to someone nearby who could use it.",
      steps: ["Ask an adult what would be safe and useful.", "Offer to carry, water or fetch something.", "Keep it short and friendly."]
    },
    {
      id: "five-litter",
      icon: "🌱",
      title: "Pick up five pieces of litter",
      category: "In my community",
      strength: "Perseverance",
      time: "5 minutes",
      summary: "Make one small patch of your neighbourhood cleaner.",
      steps: ["Check the ground on your usual route.", "Pick up five safe items with a bag or gloves.", "Put them in the bin."]
    },
    {
      id: "pass-it-on",
      icon: "📚",
      title: "Pass on a book or game",
      category: "In my community",
      strength: "Kindness",
      time: "5 minutes",
      summary: "Give something you enjoyed to someone who might love it too.",
      steps: ["Choose a book, game or magazine in good condition.", "Tell the person why you liked it.", "Let them have it without expecting anything back."]
    },
    {
      id: "curious-question",
      icon: "🔍",
      title: "Ask a curious question",
      category: "At school",
      strength: "Curiosity",
      time: "One lesson",
      summary: "Ask a question that helps the whole class understand something better.",
      steps: ["Notice something you do not quite understand.", "Write your question down first.", "Ask it out loud, or write it on a sticky note."]
    },
    {
      id: "fix-small-problem",
      icon: "🧩",
      title: "Fix one small problem",
      category: "At home",
      strength: "Problem-solving",
      time: "10 minutes",
      summary: "Sort out one little thing that has been annoying people at home.",
      steps: ["Find something simple, like a tangled cable or a messy drawer.", "Think of two ways to fix it.", "Try one, then tidy up."]
    },
    {
      id: "organise-a-game",
      icon: "⚡",
      title: "Organise a group game",
      category: "With friends",
      strength: "Leadership",
      time: "10 minutes",
      summary: "Get a group playing together by suggesting one clear game.",
      steps: ["Pick a game that needs no special equipment.", "Explain the rules in three sentences.", "Make sure everyone gets a turn."]
    }
  ];

  var INTEREST_TAGS = {
    "thank-you": ["helping", "reading"],
    "invite-someone": ["helping", "sport", "drama"],
    "quiet-voice": ["helping", "music"],
    "tidy-up": ["helping", "nature"],
    "cook-for-someone": ["cooking", "helping"],
    "ten-minutes": ["reading", "music", "helping"],
    "cheer-a-win": ["sport", "drama", "helping"],
    "odd-job": ["helping", "coding"],
    "kind-note": ["art", "reading", "helping"],
    "help-neighbour": ["helping", "nature"],
    "five-litter": ["nature", "sport"],
    "pass-it-on": ["reading", "coding", "puzzles"],
    "curious-question": ["puzzles", "coding", "reading"],
    "fix-small-problem": ["puzzles", "coding", "nature"],
    "organise-a-game": ["sport", "drama", "puzzles"]
  };

  CHALLENGES.forEach(function (challenge) {
    challenge.interests = INTEREST_TAGS[challenge.id] || [];
  });

  var summaryEl = document.getElementById("good-summary");
  var filtersEl = document.getElementById("good-filters");
  var listEl = document.getElementById("challenge-list");
  if (!summaryEl || !filtersEl || !listEl) return;

  var saved = hub.storage.get(KEY, null);
  var state = saved && Array.isArray(saved.done) ? saved : { done: [] };
  var filter = "All";

  function isDone(id) {
    return state.done.some(function (entry) {
      return entry.id === id;
    });
  }

  function save() {
    hub.storage.set(KEY, state);
  }

  function strengthSuggestion() {
    var strengths = hub.storage.get("strengths", null);
    if (!strengths || !strengths.top || !strengths.top.length) return "";
    var name = strengths.top[0].name;
    var match = CHALLENGES.find(function (challenge) {
      return challenge.strength === name;
    });
    if (!match) return "";

    return (
      '<div class="personal-tip">' +
      '<span class="personal-tip__icon" aria-hidden="true">' +
      esc(strengths.top[0].icon || "🌟") +
      "</span>" +
      "<div><strong>Because " +
      esc(name) +
      " is one of your top strengths…</strong><p>Try “" +
      esc(match.title) +
      "” today. Small actions are how strengths grow.</p></div>" +
      '<button class="btn btn--outline" type="button" data-show="' +
      match.id +
      '">Show me</button>' +
      "</div>"
    );
  }

  function interestSuggestion() {
    var hubProfile = hub.profile ? hub.profile.get() : null;
    if (!hubProfile || !Array.isArray(hubProfile.interests) || !hubProfile.interests.length) {
      return "";
    }

    var matches = CHALLENGES.filter(function (challenge) {
      if (isDone(challenge.id)) return false;
      return challenge.interests.some(function (tag) {
        return hubProfile.interests.indexOf(tag) !== -1;
      });
    });
    if (!matches.length) return "";

    var labelLookup = {};
    if (hub.profile.interests) {
      hub.profile.interests.forEach(function (item) {
        labelLookup[item.key] = item.label;
      });
    }
    var labels = hubProfile.interests
      .filter(function (key) {
        return labelLookup[key];
      })
      .map(function (key) {
        return labelLookup[key];
      });

    return (
      '<div class="picked-note" id="picked-challenges">' +
      "<h3>🎯 Picked for you</h3>" +
      "<p>Because you like " +
      esc(labels.join(", ") || "the things you chose") +
      ", these three might be a good place to start.</p>" +
      '<div class="picked-list">' +
      matches
        .slice(0, 3)
        .map(function (challenge) {
          return (
            '<button type="button" data-show="' +
            challenge.id +
            '">' +
            challenge.icon +
            " " +
            esc(challenge.title) +
            "</button>"
          );
        })
        .join("") +
      "</div></div>"
    );
  }

  function renderSummary() {
    var doneCount = state.done.length;
    var percent = Math.round((doneCount / CHALLENGES.length) * 100);

    summaryEl.innerHTML =
      '<div class="good-summary">' +
      "<div><h2>" +
      doneCount +
      " of " +
      CHALLENGES.length +
      " challenges done</h2>" +
      "<p>Every small act counts. You can complete them in any order, as many times as you like.</p></div>" +
      '<div class="good-summary__meter">' +
      '<div class="progress" role="progressbar" aria-label="Challenges completed" aria-valuenow="' +
      percent +
      '" aria-valuemin="0" aria-valuemax="100">' +
      '<div class="progress__bar" style="width: ' +
      percent +
      '%"></div>' +
      "</div>" +
      "<strong>" +
      percent +
      "%</strong>" +
      "</div>" +
      "</div>" +
      strengthSuggestion() +
      interestSuggestion();
  }

  function renderFilters() {
    filtersEl.innerHTML = FILTERS.map(function (name) {
      var active = filter === name ? " is-active" : "";
      return (
        '<button type="button" class="filter-chip' +
        active +
        '" data-filter="' +
        esc(name) +
        '" aria-pressed="' +
        (filter === name) +
        '">' +
        esc(name) +
        "</button>"
      );
    }).join("");
  }

  function renderCards() {
    var visible = CHALLENGES.filter(function (challenge) {
      if (filter === "All") return true;
      if (filter === "Done ✓") return isDone(challenge.id);
      return challenge.category === filter;
    });

    if (!visible.length) {
      listEl.innerHTML =
        '<div class="empty-state"><span aria-hidden="true">🌱</span><h3>Nothing here yet</h3>' +
        "<p>Try another filter, or mark a challenge as done to see it here.</p></div>";
      return;
    }

    listEl.innerHTML = visible
      .map(function (challenge) {
        var done = isDone(challenge.id);
        var steps = challenge.steps
          .map(function (step) {
            return "<li>" + esc(step) + "</li>";
          })
          .join("");

        return (
          '<article class="challenge-card' +
          (done ? " is-done" : "") +
          '" id="challenge-' +
          challenge.id +
          '">' +
          '<div class="challenge-card__top">' +
          '<span class="challenge-card__icon" aria-hidden="true">' +
          challenge.icon +
          "</span>" +
          '<span class="challenge-card__cat">' +
          esc(challenge.category) +
          "</span>" +
          "</div>" +
          "<h3>" +
          esc(challenge.title) +
          "</h3>" +
          "<p>" +
          esc(challenge.summary) +
          "</p>" +
          '<div class="challenge-card__tags">' +
          "<span>⚡ " +
          esc(challenge.strength) +
          "</span><span>⏱️ " +
          esc(challenge.time) +
          "</span></div>" +
          '<details class="challenge-card__steps"><summary>How to do it</summary><ol>' +
          steps +
          "</ol></details>" +
          '<button class="btn ' +
          (done ? "btn--outline" : "btn--primary") +
          '" type="button" data-done="' +
          challenge.id +
          '">' +
          (done ? "✓ Done — undo" : "Mark as done") +
          "</button>" +
          "</article>"
        );
      })
      .join("");
  }

  function render() {
    renderSummary();
    renderFilters();
    renderCards();
  }

  function highlight(id) {
    var card = document.getElementById("challenge-" + id);
    if (!card) return;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.classList.add("is-highlighted");
    window.setTimeout(function () {
      card.classList.remove("is-highlighted");
    }, 2200);
  }

  summaryEl.addEventListener("click", function (event) {
    var show = event.target.closest("[data-show]");
    if (!show) return;
    filter = "All";
    render();
    window.setTimeout(function () {
      highlight(show.dataset.show);
    }, 50);
  });

  filtersEl.addEventListener("click", function (event) {
    var chip = event.target.closest("[data-filter]");
    if (!chip) return;
    filter = chip.dataset.filter;
    renderFilters();
    renderCards();
  });

  listEl.addEventListener("click", function (event) {
    var button = event.target.closest("[data-done]");
    if (!button) return;
    var id = button.dataset.done;

    if (isDone(id)) {
      state.done = state.done.filter(function (entry) {
        return entry.id !== id;
      });
      hub.showToast("Challenge marked as not done yet.");
    } else {
      var chosen = CHALLENGES.find(function (challenge) {
        return challenge.id === id;
      });
      state.done.push({
        id: id,
        title: chosen ? chosen.title : id,
        date: new Date().toISOString()
      });
      hub.showToast("Nice work! Challenge complete 🎉", "success");
    }

    save();
    render();
    if (hub.badges) hub.badges.check();
  });

  document.addEventListener("wellbeinghub:profile", render);
  document.addEventListener("wellbeinghub:daily", render);

  render();
})();
