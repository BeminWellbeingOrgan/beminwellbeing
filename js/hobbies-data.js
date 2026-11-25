/* ============================================================
   Wellbeing Hub — Hobbies survey content
   Ten short questions that point towards activities a student
   might enjoy, and the strength each one can practise.
   ============================================================ */

(function () {
  "use strict";

  window.WellbeingHubData = window.WellbeingHubData || {};

  var HOBBIES = {
    drawing: {
      name: "Drawing & doodling",
      icon: "🎨",
      meaning: "Make pictures, comics or patterns — messy is fine.",
      strength: "Creativity",
      ideas: [
        "Draw your day as a three-panel comic.",
        "Try one new style for ten minutes.",
        "Keep your favourite doodles in a folder."
      ]
    },
    coding: {
      name: "Coding & game-making",
      icon: "💻",
      meaning: "Build something on a screen, from a simple game to a tiny app.",
      strength: "Problem-solving",
      ideas: [
        "Try a free beginner coding tutorial.",
        "Change one rule in a game you already know.",
        "Ask someone to test what you made."
      ]
    },
    reading: {
      name: "Reading & stories",
      icon: "📚",
      meaning: "Get lost in a book, graphic novel or short story.",
      strength: "Curiosity",
      ideas: [
        "Read ten pages before bed.",
        "Try a genre you have never picked up.",
        "Tell a friend about one interesting character."
      ]
    },
    teamSport: {
      name: "Team sports",
      icon: "⚽",
      meaning: "Play a game with other people and learn together.",
      strength: "Teamwork",
      ideas: [
        "Join a lunchtime or local club session.",
        "Ask a teammate what would help them.",
        "Celebrate someone else's good play."
      ]
    },
    music: {
      name: "Music & singing",
      icon: "🎵",
      meaning: "Play, sing, hum or make a playlist that fits your mood.",
      strength: "Confidence",
      ideas: [
        "Sing along to one song every morning.",
        "Learn the first four bars of a tune.",
        "Share a song you love with a friend."
      ]
    },
    nature: {
      name: "Nature & gardening",
      icon: "🪴",
      meaning: "Grow a plant, notice wildlife or just spend time outside.",
      strength: "Perseverance",
      ideas: [
        "Water a plant and track its growth.",
        "Take a slow walk and spot five colours.",
        "Learn the name of one local bird or tree."
      ]
    },
    cooking: {
      name: "Cooking & baking",
      icon: "🍳",
      meaning: "Make something tasty to share with people you care about.",
      strength: "Kindness",
      ideas: [
        "Make a simple snack for someone at home.",
        "Follow a recipe and change one ingredient.",
        "Cook with a friend or family member."
      ]
    },
    puzzles: {
      name: "Puzzles & board games",
      icon: "🧩",
      meaning: "Solve a puzzle or play a game that makes you think.",
      strength: "Problem-solving",
      ideas: [
        "Do one short puzzle each day.",
        "Try a strategy game with a friend.",
        "Explain your winning move to someone else."
      ]
    },
    helping: {
      name: "Helping & volunteering",
      icon: "💛",
      meaning: "Give a little time to make someone else's day easier.",
      strength: "Kindness",
      ideas: [
        "Help tidy a shared space.",
        "Read or play a game with a younger student.",
        "Ask a local group what help they need."
      ]
    },
    building: {
      name: "Building & model-making",
      icon: "🧱",
      meaning: "Make things with blocks, paper, Lego or recycled materials.",
      strength: "Perseverance",
      ideas: [
        "Build something from ten recycled objects.",
        "Follow a design, then improve it.",
        "Show your model and explain how it works."
      ]
    },
    drama: {
      name: "Drama & debating",
      icon: "🎭",
      meaning: "Act, improvise or practise saying your point out loud.",
      strength: "Confidence",
      ideas: [
        "Practise a one-minute introduction.",
        "Join a short improv game.",
        "Argue for something you believe, calmly."
      ]
    },
    journaling: {
      name: "Journaling & photography",
      icon: "📔",
      meaning: "Notice the world and capture it in words or pictures.",
      strength: "Curiosity",
      ideas: [
        "Write three lines about today.",
        "Take a photo of something you usually miss.",
        "Turn a photo into a tiny story."
      ]
    }
  };

  function option(label, main, second) {
    var scores = {};
    scores[main] = 3;
    if (second) scores[second] = 1;
    return { label: label, scores: scores };
  }

  var QUESTIONS = [
    {
      text: "It is a rainy Saturday and you have the afternoon to yourself. You…",
      options: [
        option("Draw, doodle or make a comic", "drawing", "journaling"),
        option("Read a book from cover to cover", "reading", "journaling"),
        option("Build or code something on a screen", "coding", "puzzles"),
        option("Bake something from a recipe", "cooking", "helping")
      ]
    },
    {
      text: "Your friends want to do something active together. You suggest…",
      options: [
        option("A football or basketball game", "teamSport", "helping"),
        option("A long walk somewhere green", "nature", "journaling"),
        option("A karaoke or music session", "music", "drama"),
        option("A challenge to build something", "building", "drawing")
      ]
    },
    {
      text: "You find a box of leftover materials. You…",
      options: [
        option("Turn them into a model", "building", "drawing"),
        option("Write a little story about them", "journaling", "drawing"),
        option("Invent a game using them", "puzzles", "teamSport"),
        option("See if someone needs them", "helping", "cooking")
      ]
    },
    {
      text: "A song comes on and you…",
      options: [
        option("Sing along straight away", "music", "drama"),
        option("Listen closely to the lyrics", "journaling", "reading"),
        option("Make up your own words", "drama", "music"),
        option("Get your friends dancing with you", "teamSport", "music")
      ]
    },
    {
      text: "You have to give a short talk in class. To prepare, you…",
      options: [
        option("Practise saying it out loud", "drama", "music"),
        option("Write careful notes first", "journaling", "reading"),
        option("Make a clear diagram or slides", "drawing", "coding"),
        option("Pick a song to introduce yourself", "music", "drama")
      ]
    },
    {
      text: "A plant at home looks a bit tired. You…",
      options: [
        option("Research what it needs and care for it", "nature", "reading"),
        option("Draw what it looks like each day", "journaling", "drawing"),
        option("Ask someone experienced for tips", "helping", "nature"),
        option("Build a better pot or support", "building", "nature")
      ]
    },
    {
      text: "The best part of a group project is…",
      options: [
        option("Playing your part in the team", "teamSport", "helping"),
        option("Sorting out the tricky bits", "coding", "puzzles"),
        option("Making it look brilliant", "drawing", "building"),
        option("Explaining it to the class", "drama", "music")
      ]
    },
    {
      text: "You want to do something nice for someone. You…",
      options: [
        option("Bake or cook them a treat", "cooking", "helping"),
        option("Make them a card or drawing", "drawing", "drama"),
        option("Help with a job they dislike", "helping", "teamSport"),
        option("Send them a song or a story", "music", "reading")
      ]
    },
    {
      text: "You are stuck on a hard problem. What sounds most like you?",
      options: [
        option("Try lots of small experiments", "coding", "puzzles"),
        option("Walk outside and think", "nature", "journaling"),
        option("Talk it through with someone", "helping", "teamSport"),
        option("Read about how someone else solved it", "reading", "journaling")
      ]
    },
    {
      text: "Which afternoon would you choose first?",
      options: [
        option("A library corner and a good story", "reading", "journaling"),
        option("A game that makes you think", "puzzles", "coding"),
        option("A rehearsal or practice session", "drama", "music"),
        option("Bake or cook something to share", "cooking", "nature")
      ]
    }
  ];

  var INTEREST_HOBBY = {
    art: "drawing",
    coding: "coding",
    sport: "teamSport",
    reading: "reading",
    music: "music",
    nature: "nature",
    puzzles: "puzzles",
    helping: "helping",
    cooking: "cooking",
    drama: "drama"
  };

  function adjustScores(answers, totals) {
    var hub = window.WellbeingHub;
    if (!hub || !hub.profile) return;
    var profile = hub.profile.get();
    if (!profile || !Array.isArray(profile.interests)) return;
    profile.interests.forEach(function (interest) {
      var key = INTEREST_HOBBY[interest];
      if (key && Object.prototype.hasOwnProperty.call(totals, key)) {
        totals[key] += 2;
      }
    });
  }

  function makeResults(answers, totals) {
    var ranked = Object.keys(HOBBIES).slice().sort(function (a, b) {
      if (totals[b] !== totals[a]) return totals[b] - totals[a];
      return Object.keys(HOBBIES).indexOf(a) - Object.keys(HOBBIES).indexOf(b);
    });

    var topKeys = ranked.slice(0, 4);
    var cards = topKeys.map(function (key) {
      var hobby = HOBBIES[key];
      return {
        icon: hobby.icon,
        title: hobby.name,
        meaning: hobby.meaning,
        meta: "Grows " + hobby.strength,
        bullets: hobby.ideas
      };
    });

    var extras =
      '<div class="results__note-card">' +
      "<h3>Why not try one this week?</h3>" +
      "<p>You do not have to be good at a hobby to enjoy it. Curiosity is enough to start.</p>" +
      "</div>" +
      '<div class="mini-challenges">' +
      '<a class="mini-challenge" href="good.html">' +
      '<span class="mini-challenge__icon" aria-hidden="true">🌍</span>' +
      "<h4>Turn it into a kind act</h4>" +
      "<p>Find a small challenge that fits your strengths.</p>" +
      "</a>" +
      '<a class="mini-challenge" href="strengths.html">' +
      '<span class="mini-challenge__icon" aria-hidden="true">🧭</span>' +
      "<h4>See your strengths</h4>" +
      "<p>Find out which strengths these hobbies can grow.</p>" +
      "</a>" +
      "</div>";

    var hub = window.WellbeingHub;
    var profile = hub && hub.profile ? hub.profile.get() : null;
    var interestText = "";
    if (profile && profile.interests && profile.interests.length && hub.profile.interests) {
      var labels = hub.profile.interests
        .filter(function (item) {
          return profile.interests.indexOf(item.key) !== -1;
        })
        .map(function (item) {
          return item.label.replace(/^\S+\s/, "");
        });
      if (labels.length) {
        interestText =
          " We also gave a little extra weight to what you told us you like: " +
          labels.join(", ") +
          ".";
      }
    }

    return {
      headline: "Hobbies you might love",
      note:
        "These are ideas based on what you enjoy, not a list of things you have to do. Pick one that sounds fun." +
        interestText,
      top: topKeys.map(function (key) {
        return { key: key, name: HOBBIES[key].name, icon: HOBBIES[key].icon };
      }),
      cards: cards,
      extras: extras
    };
  }

  window.WellbeingHubData.hobbies = {
    key: "hobbies",
    icon: "🎨",
    pill: "What you enjoy",
    keys: Object.keys(HOBBIES),
    facts: ["⏱️ About 3 minutes", "🎉 Just for fun", "🔒 Saved on this device"],
    introTitle: "Find an activity that fits you",
    introText:
      "Answer 10 quick questions about the things you would actually choose. We will suggest a few hobbies and the strengths they grow.",
    questions: QUESTIONS,
    adjustScores: adjustScores,
    makeResults: makeResults
  };
})();
