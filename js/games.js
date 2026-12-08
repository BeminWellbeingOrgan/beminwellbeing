/* ============================================================
   Wellbeing Hub — Brain Games
   Four playable games, including a real brain-teaser quiz.
   These are for fun and practice, not official IQ tests.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;
  var esc = hub.escapeHTML;

  var KEY = "games";
  var saved = hub.storage.get(KEY, null) || {};

  var gridEl = document.getElementById("game-grid");
  var stageEl = document.getElementById("game-stage");
  var titleEl = document.getElementById("game-title");
  var subtitleEl = document.getElementById("game-subtitle");
  var difficultyEl = document.getElementById("game-difficulty");
  var bodyEl = document.getElementById("game-body");
  if (!gridEl || !stageEl || !titleEl || !subtitleEl || !bodyEl) return;

  var GAMES = [
    {
      id: "iq",
      icon: "🧠",
      name: "IQ Challenge",
      tag: "Logic & patterns",
      desc: "Adaptive brain teasers, up to 50 questions, with a rough IQ estimate at the end.",
      unit: "estimated IQ",
      betterHigh: true
    },
    {
      id: "memory",
      icon: "🃏",
      name: "Memory Match",
      tag: "Memory",
      desc: "Ten levels, from 6 cards to 24. Clear one to unlock the next.",
      unit: "levels cleared",
      betterHigh: true
    },
    {
      id: "maths",
      icon: "⚡",
      name: "Quick Maths",
      tag: "Numbers",
      desc: "Ten fast sums. See how many you can get right.",
      unit: "/ 10 right",
      betterHigh: true
    },
    {
      id: "reaction",
      icon: "💥",
      name: "Reaction Rush",
      tag: "Reaction time",
      desc: "Tap the button the moment it turns green. Five rounds.",
      unit: "ms average",
      betterHigh: false
    },
    {
      id: "emoji",
      icon: "🔤",
      name: "Emoji Guess",
      tag: "Quick fire",
      desc: "Eight emojis, four choices each. How fast can you spot the word?",
      unit: "/ 8 right",
      betterHigh: true
    },
    {
      id: "scramble",
      icon: "🔀",
      name: "Word Scramble",
      tag: "Words",
      desc: "Unscramble eight mixed-up words. Hints are there if you need them.",
      unit: "/ 8 right",
      betterHigh: true
    },
    {
      id: "wyr",
      icon: "🤔",
      name: "Would You Rather?",
      tag: "Choose a side",
      desc: "Eight absurd either-or questions, then a fun label based on your picks.",
      unit: "rounds played",
      betterHigh: true
    },
    {
      id: "tictactoe",
      icon: "⭕",
      name: "Tic Tac Toe",
      tag: "Vs bot & friend",
      desc: "Best of three rounds. Beat the bot or play side-by-side on one device.",
      unit: "/ 3 wins",
      betterHigh: true
    },
    {
      id: "snake",
      icon: "🐍",
      name: "Snake",
      tag: "Arcade classic",
      desc: "Steer the snake, collect dots, wrap through the edges and avoid your tail.",
      unit: "apples",
      betterHigh: true
    },
    {
      id: "sequence",
      icon: "🎛️",
      name: "Sequence Flash",
      tag: "Pattern memory",
      desc: "Watch the pads light up, then repeat the pattern. How far can you go?",
      unit: "rounds",
      betterHigh: true
    }
  ];

  var active = null;
  var currentGameId = null;

  function getGame(id) {
    return GAMES.find(function (game) {
      return game.id === id;
    });
  }

  function gameTint(game) {
    var tints = {
      iq: "primary",
      memory: "pink",
      maths: "accent",
      reaction: "blue",
      emoji: "secondary",
      scramble: "pink",
      wyr: "accent",
      tictactoe: "blue",
      snake: "secondary",
      sequence: "accent"
    };
    return tints[game.id] || "primary";
  }

  function bestLabel(game) {
    var record = saved[game.id];
    if (!record || record.best === null || record.best === undefined) {
      return "Not played yet";
    }
    return "Best: " + record.best + " " + game.unit;
  }

  function renderGrid() {
    var recommended = recommendedGame();
    gridEl.innerHTML = GAMES.map(function (game) {
      return (
        '<button class="game-card" type="button" data-game="' +
        game.id +
        '" style="--game-tint: var(--' +
        gameTint(game) +
        '-soft)">' +
        (recommended === game.id
          ? '<span class="game-card__flag">Picked for you</span>'
          : "") +
        '<span class="game-card__icon" aria-hidden="true">' +
        game.icon +
        "</span>" +
        '<span class="game-card__tag">' +
        esc(game.tag) +
        "</span>" +
        "<h3>" +
        esc(game.name) +
        "</h3>" +
        "<p>" +
        esc(game.desc) +
        "</p>" +
        '<span class="game-card__best">' +
        esc(bestLabel(game)) +
        "</span>" +
        '<span class="game-card__play">Play now <span aria-hidden="true">→</span></span>' +
        "</button>"
      );
    }).join("");
  }

  function saveScore(id, value) {
    var game = getGame(id);
    if (!game || typeof value !== "number" || !isFinite(value)) return;

    var record = saved[id] || { best: null, plays: 0 };
    record.plays = (record.plays || 0) + 1;
    record.last = new Date().toISOString();
    var isBest =
      record.best === null ||
      (game.betterHigh ? value > record.best : value < record.best);
    if (isBest) record.best = value;
    saved[id] = record;
    hub.storage.set(KEY, saved);
    renderGrid();

    if (isBest) hub.showToast("New personal best!", "success");
  }

  function finish(id, value, innerHTML, replayLabel) {
    saveScore(id, value);
    if (hub.badges) hub.badges.check();
    bodyEl.innerHTML =
      innerHTML +
      '<div class="game-result__actions">' +
      '<button class="btn btn--primary" type="button" data-replay="' +
      id +
      '">' + (replayLabel || "Play again") + '</button>' +
      '<button class="btn btn--outline" type="button" data-close-game>Back to games</button>' +
      "</div>";
  }

  function stopActive() {
    if (active && typeof active.cleanup === "function") active.cleanup();
    active = null;
    bodyEl.onclick = null;
  }

  function openGame(id) {
    var game = getGame(id);
    if (!game) return;
    stopActive();
    currentGameId = id;

    titleEl.textContent = game.name;
    subtitleEl.textContent = game.tag + " · " + game.desc;
    if (difficultyEl) {
      if (id === "wyr") {
        difficultyEl.innerHTML = "";
        difficultyEl.hidden = true;
      } else {
        difficultyEl.hidden = false;
        difficultyEl.innerHTML = renderDifficultyBar(id);
      }
    }
    stageEl.hidden = false;
    stageEl.scrollIntoView({ behavior: "smooth", block: "start" });

    if (id === "iq") active = startIQ();
    else if (id === "memory") active = startMemory();
    else if (id === "maths") active = startMaths();
    else if (id === "reaction") active = startReaction();
    else if (id === "emoji") active = startEmoji();
    else if (id === "scramble") active = startScramble();
    else if (id === "wyr") active = startWyr();
    else if (id === "tictactoe") active = startTicTacToe();
    else if (id === "snake") active = startSnake();
    else if (id === "sequence") active = startSequence();
  }

  function closeGame() {
    stopActive();
    currentGameId = null;
    stageEl.hidden = true;
    if (difficultyEl) {
      difficultyEl.innerHTML = "";
      difficultyEl.hidden = true;
    }
    renderGrid();
    gridEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- Shared helpers ---------- */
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

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function progressBar(index, total) {
    var percent = Math.round((index / total) * 100);
    return (
      '<div class="progress game-progress" role="progressbar" aria-label="Game progress" aria-valuenow="' +
      percent +
      '" aria-valuemin="0" aria-valuemax="100"><div class="progress__bar" style="width: ' +
      percent +
      '%"></div></div>'
    );
  }


  function currentLevel() {
    var profile = hub.profile ? hub.profile.get() : null;
    var year = profile ? Number(profile.year) : 7;
    return [7, 8, 9].indexOf(year) === -1 ? 7 : year;
  }

  function getDifficulty(id) {
    var record = saved[id] || {};
    var value = record.difficulty || "medium";
    return ["easy", "medium", "hard"].indexOf(value) === -1 ? "medium" : value;
  }

  function setDifficulty(id, value) {
    if (["easy", "medium", "hard"].indexOf(value) === -1) return;
    var record = saved[id] || { best: null, plays: 0 };
    record.difficulty = value;
    saved[id] = record;
    hub.storage.set(KEY, saved);
  }

  function difficultyLabel(value) {
    return value === "easy" ? "Easy" : value === "hard" ? "Hard" : "Medium";
  }

  function renderDifficultyBar(id) {
    var current = getDifficulty(id);
    var options = ["easy", "medium", "hard"];
    return (
      '<div class="difficulty-bar" aria-label="Choose difficulty">' +
      '<span class="difficulty-bar__label">Difficulty</span>' +
      options
        .map(function (option) {
          return (
            '<button type="button" class="difficulty-chip' +
            (option === current ? " is-active" : "") +
            '" data-difficulty="' + option + '" aria-pressed="' + (option === current) + '">' +
            difficultyLabel(option) +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function mathsLevelForDifficulty() {
    var d = getDifficulty("maths");
    if (d === "easy") return 7;
    if (d === "hard") return 9;
    // medium: respect profile year if set, otherwise 8
    var profileYear = currentLevel();
    return profileYear === 7 ? 7 : profileYear === 9 ? 9 : 8;
  }

  function getIQBank() {
    var data = window.WellbeingHubData && window.WellbeingHubData.iq;
    return (data && data.bank) || [];
  }

  function recommendedGame() {
    var profile = hub.profile ? hub.profile.get() : null;
    if (!profile || !profile.interests || !profile.interests.length) return null;
    var interests = profile.interests;
    if (interests.indexOf("puzzles") !== -1 || interests.indexOf("coding") !== -1) return "iq";
    if (interests.indexOf("art") !== -1 || interests.indexOf("music") !== -1 || interests.indexOf("drama") !== -1) return "memory";
    if (interests.indexOf("sport") !== -1 || interests.indexOf("nature") !== -1) return "reaction";
    if (interests.indexOf("reading") !== -1 || interests.indexOf("helping") !== -1 || interests.indexOf("cooking") !== -1) return "maths";
    return null;
  }

  function renderLevelBar() {
    var bar = document.getElementById("level-bar");
    if (!bar) return;
    var level = currentLevel();
    bar.innerHTML =
      "<span>Question level</span>" +
      [7, 8, 9]
        .map(function (year) {
          return (
            '<button type="button" class="level-chip' +
            (year === level ? " is-active" : "") +
            '" data-level="' +
            year +
            '" aria-pressed="' +
            (year === level) +
            '">Year ' +
            year +
            (year === 7 ? " · easier" : year === 9 ? " · hardest" : "") +
            "</button>"
          );
        })
        .join("") +
      '<span class="level-bar__note">Used for Maths & IQ question level</span>';
  }

  function startIQ() {
    var bank = getIQBank();
    var diff = getDifficulty("iq");
    var maxQuestions = diff === "easy" ? 20 : diff === "hard" ? 50 : 35;
    var startingYear = currentLevel();
    var level = diff === "easy" ? 2 : diff === "hard" ? 8 : (startingYear === 7 ? 3 : startingYear === 9 ? 7 : 5);
    var streak = 0;
    var used = {};
    var current = null;
    var picks = [];
    var index = 0;
    var finished = false;

    function chooseQuestion() {
      var pool = bank.filter(function (item) {
        return !used[item.q] && Math.abs(item.level - level) <= 1;
      });
      if (!pool.length) {
        pool = bank.filter(function (item) { return !used[item.q]; });
      }
      if (!pool.length) return null;

      var chosen = pool[randomInt(0, pool.length - 1)];
      used[chosen.q] = true;
      var options = shuffle(chosen.options.map(function (label, optionIndex) {
        return { label: label, correct: optionIndex === chosen.answer };
      }));
      var correctIndex = 0;
      options.forEach(function (option, optionIndex) {
        if (option.correct) correctIndex = optionIndex;
      });
      return { q: chosen.q, options: options, correctIndex: correctIndex, why: chosen.why, level: chosen.level };
    }

    function estimateIQ() {
      if (!picks.length) return 100;
      var earned = 0;
      var possible = 0;
      picks.forEach(function (item) {
        earned += item.correct ? item.level : 0;
        possible += item.level;
      });
      var ratio = possible ? earned / possible : 0;
      var raw = 72 + ratio * 58;
      var confidence = Math.min(1, picks.length / 15);
      return Math.max(70, Math.min(140, Math.round(100 + (raw - 100) * confidence)));
    }

    function adapt(correct) {
      if (correct) {
        streak = streak > 0 ? streak + 1 : 1;
        level += streak >= 2 ? 2 : 1;
      } else {
        streak = streak < 0 ? streak - 1 : -1;
        level -= streak <= -2 ? 2 : 1;
      }
      var minLevel = diff === "hard" ? 4 : 1;
      var maxLevel = diff === "easy" ? 7 : 10;
      level = Math.max(minLevel, Math.min(maxLevel, level));
    }

    function render() {
      var picked = picks[index];
      var answered = picked !== undefined;
      var isCorrect = answered && picked.correct;
      var optionsHTML = current.options.map(function (option, optionIndex) {
        var classes = "quiz-option";
        if (answered && option.correct) classes += " is-correct";
        if (answered && picked.option === optionIndex && !option.correct) classes += " is-wrong";
        return (
          '<button type="button" class="' + classes + '" data-option="' + optionIndex + '"' +
          (answered ? " disabled" : "") + ">" +
          '<span class="quiz-option__letter">' + String.fromCharCode(65 + optionIndex) + "</span>" +
          "<span>" + esc(option.label) + "</span></button>"
        );
      }).join("");

      var actions = "";
      if (answered) {
        if (picks.length >= maxQuestions) {
          actions = '<button class="btn btn--primary" type="button" data-finish>See my result →</button>';
        } else {
          actions = '<button class="btn btn--primary" type="button" data-next>Next question →</button>';
          if (picks.length >= 5) {
            actions += '<button class="btn btn--outline" type="button" data-finish>Finish now</button>';
          }
        }
      }

      bodyEl.innerHTML =
        '<div class="game-round">' +
        '<div class="game-round__top"><strong>Question ' + (index + 1) + " / up to " + maxQuestions + "</strong>" +
        "<span>Level " + current.level + " / 10</span></div>" +
        progressBar(index, maxQuestions) +
        '<h3 class="game-question">' + esc(current.q) + "</h3>" +
        '<div class="quiz-options">' + optionsHTML + "</div>" +
        (answered
          ? '<div class="answer-feedback ' + (isCorrect ? "is-correct" : "is-wrong") + '">' +
            "<strong>" + (isCorrect ? "Correct — nicely done." : "Not quite — here's why:") + "</strong>" +
            "<p>" + esc(current.why) + "</p></div>" + actions
          : '<p class="game-tip">Answer to move on. Get them right and the level goes up.</p>') +
        "</div>";
    }

    function finishNow() {
      if (finished) return;
      finished = true;
      var correct = picks.filter(function (item) { return item.correct; }).length;
      var iq = estimateIQ();
      var hardest = picks.reduce(function (max, item) { return Math.max(max, item.level); }, level);
      var message =
        iq >= 120 ? "You handled the tough ones with ease." :
        iq >= 105 ? "Strong pattern spotting across the levels." :
        iq >= 90 ? "Solid thinking — try more questions next time." :
        "Keep going — these puzzles get easier with practice.";
      finish(
        "iq",
        iq,
        '<div class="game-result"><span class="game-result__icon" aria-hidden="true">🧠</span>' +
          "<h3>Estimated IQ: " + iq + "</h3>" +
          "<p>" + message + " " + correct + " of " + picks.length + " correct · hardest level " + hardest + "/10.</p>" +
          "<small>A rough, game-style estimate for fun — not a clinical IQ test.</small></div>"
      );
    }

    bodyEl.onclick = function (event) {
      var option = event.target.closest("[data-option]");
      if (option && picks[index] === undefined) {
        var choice = Number(option.dataset.option);
        var correct = choice === current.correctIndex;
        picks[index] = { correct: correct, option: choice, level: current.level };
        adapt(correct);
        render();
        return;
      }
      if (event.target.closest("[data-finish]")) {
        finishNow();
        return;
      }
      if (!event.target.closest("[data-next]")) return;
      if (picks.length >= maxQuestions) {
        finishNow();
        return;
      }
      index += 1;
      current = chooseQuestion();
      if (!current) {
        finishNow();
        return;
      }
      render();
    };

    current = chooseQuestion();
    if (!current) finishNow();
    else render();
    return {
      cleanup: function () {
        bodyEl.onclick = null;
      }
    };
  }

  /* ---------- Game 2: Memory Match ---------- */
  function startMemory() {
    var diff = getDifficulty("memory");
    var MAX_LEVELS = diff === "hard" ? 12 : 10;
    var pool = ["🍎", "⭐", "🎈", "🐻", "🌈", "🍀", "🚀", "🎧", "🧊", "🪐", "🎲", "🌙", "🎯", "🍕"];
    var unlocked = Number(hub.storage.get("memoryLevel", 1)) || 1;
    unlocked = Math.max(1, Math.min(MAX_LEVELS, unlocked));
    var level = unlocked;
    var flipBackMs = diff === "easy" ? 1100 : diff === "hard" ? 420 : 700;
    var pairBonus = diff === "easy" ? 1 : diff === "hard" ? 3 : 2;
    var emojis;
    var deck;
    var flipped;
    var matched;
    var moves;
    var seconds;
    var lock = false;
    var timer = null;
    var flipTimer = null;

    function columnsFor(pairCount) {
      var cards = pairCount * 2;
      if (cards <= 12) return 4;
      if (cards <= 20) return 5;
      return 6;
    }

    function setupLevel(nextLevel) {
      level = Math.max(1, Math.min(MAX_LEVELS, nextLevel));
      var pairCount = Math.min(pool.length, level + pairBonus);
      emojis = pool.slice(0, pairCount);
      deck = shuffle(
        emojis.concat(emojis).map(function (emoji) {
          return { emoji: emoji, matched: false };
        })
      );
      flipped = [];
      matched = 0;
      moves = 0;
      seconds = 0;
      lock = false;
      window.clearInterval(timer);
      window.clearTimeout(flipTimer);
      timer = null;
      flipTimer = null;
      render();
    }

    function render() {
      var cardsHTML = deck
        .map(function (card, index) {
          var revealed = card.matched || flipped.indexOf(index) !== -1;
          return (
            '<button type="button" class="memory-card' +
            (revealed ? " is-flipped" : "") +
            (card.matched ? " is-matched" : "") +
            '" data-card="' + index + '" aria-label="' + (revealed ? card.emoji : "Hidden card") + '">' +
            '<span aria-hidden="true">' + (revealed ? card.emoji : "❓") + "</span></button>"
          );
        })
        .join("");

      var levelButtons = "";
      for (var i = 1; i <= unlocked; i += 1) {
        levelButtons += '<button type="button" class="memory-level' +
          (i === level ? " is-active" : "") +
          '" data-memory-level="' + i + '">' + i + "</button>";
      }

      bodyEl.innerHTML =
        '<div class="game-round">' +
        '<div class="game-round__top"><strong>Level ' + level + " / " + MAX_LEVELS + " · " + emojis.length + " pairs</strong><span>" +
        moves + " moves · " + seconds + "s</span></div>" +
        '<div class="memory-levels">' + levelButtons + "</div>" +
        '<div class="memory-grid" style="grid-template-columns: repeat(' + columnsFor(emojis.length) + ', minmax(0, 1fr));">' +
        cardsHTML +
        "</div>" +
        '<p class="game-tip">Clear a level to unlock the next one. More cards each time.</p>' +
        "</div>";
    }

    function startTimer() {
      if (timer) return;
      timer = window.setInterval(function () {
        seconds += 1;
        var stat = bodyEl.querySelector(".game-round__top span");
        if (stat) stat.textContent = moves + " moves · " + seconds + "s";
      }, 1000);
    }

    bodyEl.onclick = function (event) {
      var levelButton = event.target.closest("[data-memory-level]");
      if (levelButton) {
        setupLevel(Number(levelButton.dataset.memoryLevel));
        return;
      }

      var card = event.target.closest("[data-card]");
      if (!card) return;
      var index = Number(card.dataset.card);
      if (lock || deck[index].matched || flipped.indexOf(index) !== -1) return;

      flipped.push(index);
      startTimer();
      if (flipped.length === 2) moves += 1;
      render();

      if (flipped.length < 2) return;

      lock = true;
      var first = deck[flipped[0]];
      var second = deck[flipped[1]];
      var isMatch = first.emoji === second.emoji;

      flipTimer = window.setTimeout(function () {
        if (isMatch) {
          first.matched = true;
          second.matched = true;
          matched += 1;
        }
        flipped = [];
        lock = false;
        render();

        if (matched === emojis.length) {
          window.clearInterval(timer);
          timer = null;
          var bestMoves = hub.storage.get("memoryBestMoves", {}) || {};
          if (!bestMoves[level] || moves < bestMoves[level]) {
            bestMoves[level] = moves;
            hub.storage.set("memoryBestMoves", bestMoves);
          }
          var cleared = level;
          var nextUnlocked = Math.min(MAX_LEVELS, Math.max(unlocked, level + 1));
          if (nextUnlocked !== unlocked) {
            unlocked = nextUnlocked;
            hub.storage.set("memoryLevel", unlocked);
          }
          finish(
            "memory",
            cleared,
            '<div class="game-result"><span class="game-result__icon" aria-hidden="true">🃏</span>' +
              "<h3>Level " + cleared + " cleared!</h3><p>" + moves + " moves in " + seconds + " seconds. (" + difficultyLabel(diff) + " mode)</p>" +
              "<small>" + (cleared < MAX_LEVELS ? "Next level unlocked — press Next Level to try it." : "All " + MAX_LEVELS + " levels cleared. Sharp memory!") + "</small></div>",
            cleared < MAX_LEVELS ? "Next Level" : "Play again"
          );
        }
      }, flipBackMs);
    };

    setupLevel(level);
    return {
      cleanup: function () {
        bodyEl.onclick = null;
        window.clearInterval(timer);
        window.clearTimeout(flipTimer);
      }
    };
  }

  /* ---------- Game 3: Quick Maths ---------- */
  function makeMathsQuestion(level) {
    level = level || currentLevel();
    var q;
    var answer;
    var a;
    var b;
    var c;
    var kind = randomInt(0, 8);

    if (level === 7) {
      if (kind === 0) {
        a = randomInt(3, 30);
        b = randomInt(3, 30);
        q = a + " + " + b + " = ?";
        answer = a + b;
      } else if (kind === 1) {
        a = randomInt(20, 80);
        b = randomInt(2, 19);
        q = a + " − " + b + " = ?";
        answer = a - b;
      } else if (kind === 2) {
        a = randomInt(2, 12);
        b = randomInt(2, 12);
        q = a + " × " + b + " = ?";
        answer = a * b;
      } else if (kind === 3) {
        b = randomInt(2, 12);
        answer = randomInt(2, 12);
        q = b * answer + " ÷ " + b + " = ?";
      } else if (kind === 4) {
        a = randomInt(5, 25);
        q = "Double " + a + " = ?";
        answer = a * 2;
      } else if (kind === 5) {
        a = randomInt(10, 99);
        q = "What is " + a + " rounded to the nearest 10?";
        answer = Math.round(a / 10) * 10;
      } else if (kind === 6) {
        a = randomInt(2, 10);
        q = "What is half of " + a * 2 + "?";
        answer = a;
      } else if (kind === 7) {
        a = randomInt(2, 9);
        q = "What is 10% of " + a * 10 + "?";
        answer = a;
      } else {
        a = randomInt(2, 10);
        b = randomInt(2, 10);
        q = "A rectangle is " + a + " cm by " + b + " cm. What is its area in cm²?";
        answer = a * b;
      }
    } else if (level === 8) {
      kind = randomInt(0, 9);
      if (kind === 0) {
        a = randomInt(3, 12);
        b = randomInt(3, 9);
        c = randomInt(2, 15);
        q = a + " × " + b + " + " + c + " = ?";
        answer = a * b + c;
      } else if (kind === 1) {
        a = randomInt(3, 12);
        b = randomInt(3, 9);
        c = randomInt(1, a * b - 1);
        q = a + " × " + b + " − " + c + " = ?";
        answer = a * b - c;
      } else if (kind === 2) {
        a = [10, 15, 20, 25, 50][randomInt(0, 4)];
        b = randomInt(1, 9) * 20;
        q = a + "% of " + b + " = ?";
        answer = (a * b) / 100;
      } else if (kind === 3) {
        var fractionTop = randomInt(1, 3);
        var fractionBottom = fractionTop === 3 ? 4 : fractionTop + 1;
        b = fractionBottom * randomInt(2, 8);
        q = "What is " + fractionTop + "/" + fractionBottom + " of " + b + "?";
        answer = (fractionTop * b) / fractionBottom;
      } else if (kind === 4) {
        a = randomInt(1, 10);
        b = randomInt(a + 1, a + 15);
        q = "The temperature is −" + a + "°C and rises by " + b + "°C. What is the new temperature?";
        answer = b - a;
      } else if (kind === 5) {
        a = randomInt(1, 15);
        q = "What is the mean of " + a + ", " + (a + 2) + ", " + (a + 4) + "?";
        answer = a + 2;
      } else if (kind === 6) {
        a = randomInt(3, 8);
        b = randomInt(2, 9);
        q = a + "² + " + b + " = ?";
        answer = a * a + b;
      } else if (kind === 7) {
        b = randomInt(3, 12);
        answer = randomInt(2, 10);
        q = b * answer + " ÷ " + b + " = ?";
      } else if (kind === 8) {
        a = randomInt(3, 12);
        b = randomInt(3, 12);
        q = "A rectangle is " + a + " cm by " + b + " cm. What is its perimeter?";
        answer = 2 * (a + b);
      } else {
        a = randomInt(2, 6);
        b = a * 2;
        q = "Share £" + (a + b) + " in the ratio 1:2. What is the larger share?";
        answer = b;
      }
    } else {
      kind = randomInt(0, 9);
      if (kind === 0) {
        a = randomInt(2, 6);
        b = randomInt(2, 9);
        answer = randomInt(2, 10);
        q = a + "x + " + b + " = " + (a * answer + b) + ". What is x?";
      } else if (kind === 1) {
        a = randomInt(2, 5);
        b = randomInt(2, 6);
        answer = randomInt(2, 9);
        q = a + "(x + " + b + ") = " + a * (answer + b) + ". What is x?";
      } else if (kind === 2) {
        a = [10, 20, 25, 50][randomInt(0, 3)];
        b = randomInt(2, 9) * 20;
        q = "A price of £" + b + " is " + (Math.random() < 0.5 ? "increased" : "decreased") + " by " + a + "%. By how many pounds does it change?";
        answer = (a * b) / 100;
      } else if (kind === 3) {
        var decimals = [
          { f: "1/4", d: 0.25 },
          { f: "1/2", d: 0.5 },
          { f: "3/4", d: 0.75 },
          { f: "1/5", d: 0.2 },
          { f: "2/5", d: 0.4 },
          { f: "3/5", d: 0.6 }
        ];
        var chosenDecimal = decimals[randomInt(0, decimals.length - 1)];
        q = "What is " + chosenDecimal.f + " as a decimal?";
        answer = chosenDecimal.d;
      } else if (kind === 4) {
        a = randomInt(4, 13);
        q = "What is √" + (a * a) + "?";
        answer = a;
      } else if (kind === 5) {
        a = randomInt(3, 6);
        b = randomInt(1, 3);
        q = "2^" + a + " × 2^" + b + " = 2^? What is the missing index?";
        answer = a + b;
      } else if (kind === 6) {
        a = randomInt(2, 7);
        b = a * 2;
        q = "Share £" + (a + b) + " in the ratio 1:2. What is the smaller share?";
        answer = a;
      } else if (kind === 7) {
        a = randomInt(1, 12);
        q = "What is the mean of " + a + ", " + (a + 2) + ", " + (a + 4) + ", " + (a + 6) + "?";
        answer = a + 3;
      } else if (kind === 8) {
        a = randomInt(2, 9) * 100;
        q = "A price of £" + a + " goes up 10% and then down 10%. What is the final price?";
        answer = Math.round(a * 0.99);
      } else {
        a = [1.5, 2.5, 3.2, 4.5][randomInt(0, 3)];
        b = randomInt(3, 4);
        q = a + " × 10^" + b + " = ?";
        answer = Math.round(a * Math.pow(10, b));
      }
    }

    var options = [answer];
    var guard = 0;
    while (options.length < 4 && guard < 60) {
      guard += 1;
      var offset = randomInt(1, 12);
      var guess = Math.random() < 0.5 ? answer + offset : answer - offset;
      if (guess >= 0 && options.indexOf(guess) === -1) options.push(guess);
    }
    while (options.length < 4) {
      options.push(answer + options.length);
    }

    return {
      q: q,
      options: shuffle(options),
      answer: answer
    };
  }

  function startMaths() {
    var diff = getDifficulty("maths");
    var total = diff === "easy" ? 8 : diff === "hard" ? 12 : 10;
    var level = diff === "easy" ? 7 : diff === "hard" ? 9 : mathsLevelForDifficulty();
    var questions = [];
    for (var i = 0; i < total; i += 1) questions.push(makeMathsQuestion(level));

    var index = 0;
    var picks = [];

    function score() {
      return questions.reduce(function (totalScore, question, questionIndex) {
        return totalScore + (picks[questionIndex] === question.answer ? 1 : 0);
      }, 0);
    }

    function render() {
      var question = questions[index];
      var picked = picks[index];
      var answered = picked !== undefined;
      var isCorrect = answered && picked === question.answer;

      var optionsHTML = question.options
        .map(function (value) {
          var classes = "quiz-option";
          if (answered && value === question.answer) classes += " is-correct";
          if (answered && picked === value && !isCorrect) classes += " is-wrong";
          return (
            '<button type="button" class="' +
            classes +
            '" data-value="' +
            value +
            '"' +
            (answered ? " disabled" : "") +
            ">" +
            esc(value) +
            "</button>"
          );
        })
        .join("");

      bodyEl.innerHTML =
        '<div class="game-round">' +
        '<div class="game-round__top"><strong>Question ' +
        (index + 1) +
        " of " + total + "</strong><span>Score: " +
        score() +
        " · " + difficultyLabel(diff) + " (Year " + level + ")</span></div>" +
        progressBar(index, total) +
        '<h3 class="game-question maths-question">' +
        esc(question.q) +
        "</h3>" +
        '<div class="quiz-options quiz-options--numbers">' +
        optionsHTML +
        "</div>" +
        (answered
          ? '<div class="answer-feedback ' +
            (isCorrect ? "is-correct" : "is-wrong") +
            '"><strong>' +
            (isCorrect ? "Nice work!" : "The answer is " + question.answer + ".") +
            "</strong></div>" +
            '<button class="btn btn--primary" type="button" data-next>' +
            (index === total - 1 ? "See my results ✓" : "Next sum →") +
            "</button>"
          : '<p class="game-tip">Choose the answer you think is right.</p>') +
        "</div>";
    }

    bodyEl.onclick = function (event) {
      var option = event.target.closest("[data-value]");
      if (option && picks[index] === undefined) {
        picks[index] = Number(option.dataset.value);
        render();
        return;
      }
      if (!event.target.closest("[data-next]")) return;

      if (index < total - 1) {
        index += 1;
        render();
      } else {
        var finalScore = score();
        var percent = finalScore / total;
        var message =
          percent >= 0.9
            ? "Super fast and accurate!"
            : percent >= 0.6
            ? "Strong work — keep practising."
            : "Good try. Accuracy grows with practice.";
        finish(
          "maths",
          finalScore,
          '<div class="game-result"><span class="game-result__icon" aria-hidden="true">⚡</span>' +
            "<h3>" +
            finalScore +
            " / " + total + " right</h3><p>" +
            message +
            "</p><small>" + difficultyLabel(diff) + " mode · Year " + level + " questions. Take your time if you want — there is no timer here.</small></div>"
        );
      }
    };

    render();
    return {
      cleanup: function () {
        bodyEl.onclick = null;
      }
    };
  }

  /* ---------- Game 4: Reaction Rush ---------- */
  function startReaction() {
    var diff = getDifficulty("reaction");
    var totalRounds = diff === "easy" ? 3 : diff === "hard" ? 7 : 5;
    var delayMin = diff === "easy" ? 1500 : diff === "hard" ? 700 : 1200;
    var delayMax = diff === "easy" ? 3500 : diff === "hard" ? 2200 : 3200;
    var round = 0;
    var times = [];
    var phase = "ready";
    var delayTimer = null;
    var startAt = 0;

    function average() {
      if (!times.length) return null;
      return Math.round(
        times.reduce(function (sum, time) {
          return sum + time;
        }, 0) / times.length
      );
    }

    function render() {
      var buttonClass = "reaction-pad";
      var buttonText = "Start round " + (round + 1) + " of " + totalRounds;
      var action = "data-start";
      var note = "Wait for the pad to turn green, then tap as fast as you can.";

      if (phase === "wait") {
        buttonClass += " is-waiting";
        buttonText = "Wait for it…";
        action = "data-tap";
        note = "Not yet! Tapping now counts as too early.";
      } else if (phase === "go") {
        buttonClass += " is-go";
        buttonText = "TAP NOW!";
        action = "data-tap";
        note = "Go go go!";
      } else if (phase === "result") {
        buttonClass += " is-done";
        buttonText = times[times.length - 1] + " ms — next round";
        action = "data-next-round";
        note = "Round " + round + " of " + totalRounds + " complete.";
      } else if (phase === "early") {
        buttonClass += " is-waiting";
        buttonText = "Too early — try again";
        action = "data-retry";
        note = "This round has not been counted yet.";
      }

      bodyEl.innerHTML =
        '<div class="game-round reaction-round">' +
        '<div class="game-round__top"><strong>Reaction Rush</strong><span>Round ' +
        (round + 1) +
        " / " +
        totalRounds +
        " · " + difficultyLabel(diff) + "</span></div>" +
        progressBar(round, totalRounds) +
        '<button type="button" class="' +
        buttonClass +
        '" ' +
        action +
        '><span aria-hidden="true">👆</span>' +
        esc(buttonText) +
        "</button>" +
        '<p class="game-tip">' +
        esc(note) +
        "</p>" +
        '<div class="reaction-times">' +
        times
          .map(function (time, index) {
            return "<span>Round " + (index + 1) + ": " + time + " ms</span>";
          })
          .join("") +
        "</div>" +
        "</div>";
    }

    bodyEl.onclick = function (event) {
      if (event.target.closest("[data-start]")) {
        phase = "wait";
        render();
        delayTimer = window.setTimeout(function () {
          phase = "go";
          startAt = Date.now();
          render();
        }, randomInt(delayMin, delayMax));
        return;
      }

      if (event.target.closest("[data-tap]")) {
        if (phase === "wait") {
          window.clearTimeout(delayTimer);
          phase = "early";
        } else if (phase === "go") {
          times.push(Math.max(1, Date.now() - startAt));
          phase = "result";
        }
        render();
        return;
      }

      if (event.target.closest("[data-retry]")) {
        phase = "ready";
        render();
        return;
      }

      if (event.target.closest("[data-next-round]")) {
        round += 1;
        if (round >= totalRounds) {
          var averageMs = average();
          finish(
            "reaction",
            averageMs,
            '<div class="game-result"><span class="game-result__icon" aria-hidden="true">💥</span>' +
              "<h3>" +
              averageMs +
              " ms average</h3><p>" +
              (averageMs < 280
                ? "Lightning fast!"
                : averageMs < 450
                ? "Great reaction time!"
                : "Nice focus — try again to beat it.") +
              "</p><small>" + difficultyLabel(diff) + " mode · Fastest round: " +
              Math.min.apply(null, times) +
              " ms</small></div>"
          );
        } else {
          phase = "ready";
          render();
        }
      }
    };

    render();
    return {
      cleanup: function () {
        bodyEl.onclick = null;
        window.clearTimeout(delayTimer);
      }
    };
  }

  /* ---------- Quick game 1: Emoji Guess ---------- */
  function startEmoji() {
    var diff = getDifficulty("emoji");
    var total = diff === "easy" ? 6 : diff === "hard" ? 10 : 8;
    var source = (window.WellbeingHubMiniData && window.WellbeingHubMiniData.emoji) || [];
    var questions = shuffle(source)
      .slice(0, total)
      .map(function (item) {
        return { icon: item.icon, answer: item.answer, options: shuffle(item.options.slice()) };
      });
    var index = 0;
    var picks = [];

    function score() {
      return questions.reduce(function (total, question, i) {
        return total + (picks[i] === question.answer ? 1 : 0);
      }, 0);
    }

    function render() {
      var question = questions[index];
      var answered = picks[index] !== undefined;
      var isCorrect = answered && picks[index] === question.answer;

      var optionsHTML = question.options
        .map(function (label) {
          var classes = "quiz-option";
          if (answered && label === question.answer) classes += " is-correct";
          if (answered && picks[index] === label && !isCorrect) classes += " is-wrong";
          return (
            '<button type="button" class="' +
            classes +
            '" data-emoji-option="' +
            esc(label) +
            '"' +
            (answered ? " disabled" : "") +
            ">" +
            esc(label) +
            "</button>"
          );
        })
        .join("");

      bodyEl.innerHTML =
        '<div class="game-round emoji-round">' +
        '<div class="game-round__top"><strong>Round ' +
        (index + 1) +
        " of " +
        questions.length +
        "</strong><span>Score: " +
        score() +
        "</span></div>" +
        progressBar(index, questions.length) +
        '<div class="emoji-big" aria-hidden="true">' +
        esc(question.icon) +
        "</div>" +
        '<h3 class="game-question emoji-question">What is this?</h3>' +
        '<div class="quiz-options">' +
        optionsHTML +
        "</div>" +
        (answered
          ? '<div class="answer-feedback ' +
            (isCorrect ? "is-correct" : "is-wrong") +
            '"><strong>' +
            (isCorrect ? "Spot on! 🎉" : "The answer was " + esc(question.answer) + ".") +
            "</strong></div>" +
            '<button class="btn btn--primary" type="button" data-next>' +
            (index === questions.length - 1 ? "See my results ✓" : "Next emoji →") +
            "</button>"
          : "") +
        "</div>";
    }

    bodyEl.onclick = function (event) {
      var option = event.target.closest("[data-emoji-option]");
      if (option && picks[index] === undefined) {
        picks[index] = option.dataset.emojiOption;
        render();
        return;
      }
      if (!event.target.closest("[data-next]")) return;
      if (index < questions.length - 1) {
        index += 1;
        render();
      } else {
        var finalScore = score();
        finish(
          "emoji",
          finalScore,
          '<div class="game-result"><span class="game-result__icon" aria-hidden="true">🔤</span>' +
            "<h3>" +
            finalScore +
            " / " + questions.length + " right</h3><p>" +
            (finalScore === questions.length
              ? "Emoji expert! You read every clue."
              : finalScore >= Math.ceil(questions.length * 0.6)
              ? "Great eye — you got most of them."
              : "Nice try. Have another go and see if you beat it.") +
            "</p><small>" + difficultyLabel(diff) + " mode · No speed pressure here — just a quick fun break.</small></div>"
        );
      }
    };

    render();
    return {
      cleanup: function () {
        bodyEl.onclick = null;
      }
    };
  }

  /* ---------- Quick game 2: Word Scramble ---------- */
  function scrambleWord(word) {
    var letters = shuffle(word.split(""));
    var scrambled = letters.join("");
    if (scrambled === word) scrambled = letters.slice(1).concat(letters[0]).join("");
    return scrambled;
  }

  function startScramble() {
    var diff = getDifficulty("scramble");
    var total = diff === "easy" ? 6 : diff === "hard" ? 10 : 8;
    var source = (window.WellbeingHubMiniData && window.WellbeingHubMiniData.scramble) || [];
    var filtered = source.filter(function (item) {
      if (diff === "easy") return item.word.length <= 6;
      if (diff === "hard") return item.word.length >= 6;
      return true;
    });
    if (filtered.length < total) filtered = source.slice();
    var questions = shuffle(filtered)
      .slice(0, total)
      .map(function (item) {
        return { word: item.word, hint: item.hint, scrambled: scrambleWord(item.word) };
      });
    var index = 0;
    var correct = 0;
    var typed = "";
    var results = [];
    var hintOn = false;

    function render() {
      var question = questions[index];
      var done = results[index] !== undefined;
      var wasRight = results[index] === true;
      var masked =
        question.word.charAt(0) +
        " _".repeat(Math.max(0, question.word.length - 1));

      bodyEl.innerHTML =
        '<div class="game-round scramble-round">' +
        '<div class="game-round__top"><strong>Word ' +
        (index + 1) +
        " of " +
        questions.length +
        "</strong><span>" +
        correct +
        " correct</span></div>" +
        progressBar(index, questions.length) +
        '<div class="scramble-word" aria-label="Scrambled letters">' +
        esc(question.scrambled) +
        "</div>" +
        '<p class="scramble-hint">' +
        esc(question.hint) +
        "</p>" +
        (done
          ? '<div class="answer-feedback ' +
            (wasRight ? "is-correct" : "is-wrong") +
            '"><strong>' +
            (wasRight ? "You got it! 🎉" : "The word was “" + esc(question.word) + "”.") +
            "</strong></div>" +
            '<button class="btn btn--primary" type="button" data-next>' +
            (index === questions.length - 1 ? "See my results ✓" : "Next word →") +
            "</button>"
          : '<div class="scramble-form">' +
            '<label class="sr-only" for="scrambleInput">Type the unscrambled word</label>' +
            '<input id="scrambleInput" class="scramble-input" type="text" autocomplete="off" ' +
            'spellcheck="false" placeholder="Type the word here" value="' +
            esc(typed) +
            '" data-scramble-input>' +
            '<button class="btn btn--primary" type="button" data-check>Check</button>' +
            "</div>" +
            '<div class="scramble-tools">' +
            (diff === "hard"
              ? ""
              : '<button class="btn btn--ghost" type="button" data-hint>' +
                (hintOn ? "Hint: " + esc(masked) : "Show a hint 💡") +
                "</button>") +
            '<button class="btn btn--ghost" type="button" data-skip>Skip this one →</button>' +
            "</div>" +
            (diff === "hard" ? '<p class="game-tip">Hard mode: no hints.</p>' : "")) +
        "</div>";
    }

    function submit(guessed) {
      if (results[index] !== undefined) return;
      var right =
        guessed === true ||
        String(guessed || "")
          .trim()
          .toLowerCase() === questions[index].word.toLowerCase();
      results[index] = right;
      if (right) correct += 1;
      typed = "";
      hintOn = false;
      render();
    }

    bodyEl.oninput = function (event) {
      if (event.target.matches("[data-scramble-input]")) typed = event.target.value;
    };

    bodyEl.onclick = function (event) {
      if (event.target.closest("[data-check]")) {
        submit(typed);
        return;
      }
      if (event.target.closest("[data-hint]")) {
        hintOn = true;
        render();
        return;
      }
      if (event.target.closest("[data-skip]")) {
        submit(false);
        return;
      }
      if (!event.target.closest("[data-next]")) return;
      if (index < questions.length - 1) {
        index += 1;
        render();
      } else {
        finish(
          "scramble",
          correct,
          '<div class="game-result"><span class="game-result__icon" aria-hidden="true">🔀</span>' +
            "<h3>" +
            correct +
            " / " + questions.length + " words</h3><p>" +
            (correct === questions.length
              ? "Word wizard! Every letter found its place."
              : correct >= Math.ceil(questions.length * 0.6)
              ? "Great word power — try again to beat your score."
              : "Good effort. Hints are there to help you learn.") +
            "</p><small>" + difficultyLabel(diff) + " mode · Scrambling is practice, never a test you need to worry about.</small></div>"
        );
      }
    };

    render();
    return {
      cleanup: function () {
        bodyEl.onclick = null;
        bodyEl.oninput = null;
      }
    };
  }

  /* ---------- Quick game 3: Would You Rather? ---------- */
  function startWyr() {
    var source = (window.WellbeingHubMiniData && window.WellbeingHubMiniData.wyr) || [];
    var questions = shuffle(source).slice(0, 8);
    var index = 0;
    var picks = [];
    var tally = {};

    function render() {
      var question = questions[index];
      var answered = picks[index] !== undefined;

      function option(side) {
        var chosen = answered && picks[index] === side;
        return (
          '<button type="button" class="wyr-option' +
          (chosen ? " is-chosen" : "") +
          '" data-wyr="' + side + '" aria-pressed="' + (chosen ? "true" : "false") + '">' +
          '<span class="wyr-option__letter" aria-hidden="true">' +
          side.toUpperCase() +
          "</span>" +
          "<span>" +
          esc(question[side]) +
          "</span></button>"
        );
      }

      bodyEl.innerHTML =
        '<div class="game-round wyr-round">' +
        '<div class="game-round__top"><strong>Round ' +
        (index + 1) +
        " of " +
        questions.length +
        "</strong><span>Fun only</span></div>" +
        progressBar(index, questions.length) +
        '<h3 class="game-question wyr-question">Would you rather…</h3>' +
        '<div class="wyr-options">' +
        option("a") +
        '<span class="wyr-versus" aria-hidden="true">OR</span>' +
        option("b") +
        "</div>" +
        (answered
          ? '<button class="btn btn--primary" type="button" data-next>' +
            (index === questions.length - 1 ? "See my label ✓" : "Next question →") +
            '</button><p class="game-tip">Tap the other option if you want to change your answer.</p>'
          : '<p class="game-tip">There are no right answers. Pick what feels like you.</p>') +
        "</div>";
    }

    bodyEl.onclick = function (event) {
      var option = event.target.closest("[data-wyr]");
      if (option) {
        var side = option.dataset.wyr;
        if (picks[index] === side) return;
        picks[index] = side;
        tally = {};
        picks.forEach(function (pick, pickIndex) {
          if (!pick) return;
          var tag = questions[pickIndex]["tag" + pick.toUpperCase()];
          tally[tag] = (tally[tag] || 0) + 1;
        });
        render();
        return;
      }
      if (!event.target.closest("[data-next]")) return;
      if (index < questions.length - 1) {
        index += 1;
        render();
      } else {
        var top = Object.keys(tally).sort(function (a, b) {
          return tally[b] - tally[a];
        });
        var first = top[0] || "Curious";
        var second = top[1] || "Kind";
        var bars = top
          .slice(0, 4)
          .map(function (tag) {
            return (
              '<div class="wyr-bar"><span>' +
              esc(tag) +
              '</span><span class="wyr-bar__track"><span class="wyr-bar__fill" style="width:' +
              Math.round((tally[tag] / questions.length) * 100) +
              '%"></span></span><strong>' +
              tally[tag] +
              "</strong></div>"
            );
          })
          .join("");
        finish(
          "wyr",
          questions.length,
          '<div class="game-result"><span class="game-result__icon" aria-hidden="true">🤔</span>' +
            "<h3>The " +
            esc(first) +
            " " +
            esc(second) +
            "</h3>" +
            "<p>That is just for fun — your mix is your own.</p>" +
            '<div class="wyr-bars">' +
            bars +
            "</div></div>"
        );
      }
    };

    render();
    return {
      cleanup: function () {
        bodyEl.onclick = null;
      }
    };
  }

  /* ---------- Game 8: Tic Tac Toe ---------- */
  function startTicTacToe() {
    var LINES = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    var TOTAL = 3;
    var diff = getDifficulty("tictactoe");
    var mode = "bot";
    var board = ["", "", "", "", "", "", "", "", ""];
    var round = 1;
    var wins = 0;
    var draws = 0;
    var turn = "X";
    var over = false;
    var botTimer = null;

    function result(cells) {
      for (var i = 0; i < LINES.length; i += 1) {
        var line = LINES[i];
        if (cells[line[0]] && cells[line[0]] === cells[line[1]] && cells[line[0]] === cells[line[2]]) {
          return { winner: cells[line[0]], line: line };
        }
      }
      return cells.indexOf("") === -1 ? { winner: null, line: [] } : null;
    }

    function emptyCells() {
      return board.reduce(function (list, value, index) {
        if (!value) list.push(index);
        return list;
      }, []);
    }

    function boardScore(cells) {
      var found = result(cells);
      if (!found) return null;
      if (found.winner === "O") return 10;
      if (found.winner === "X") return -10;
      return 0;
    }

    function minimax(cells, maximizing) {
      var immediate = boardScore(cells);
      if (immediate !== null) return immediate;
      var best = maximizing ? -Infinity : Infinity;
      for (var i = 0; i < 9; i += 1) {
        if (cells[i]) continue;
        cells[i] = maximizing ? "O" : "X";
        var score = minimax(cells, !maximizing);
        cells[i] = "";
        best = maximizing ? Math.max(best, score) : Math.min(best, score);
      }
      return best;
    }

    function bestMove() {
      var cells = emptyCells();
      if (!cells.length) return null;
      var randomChance = diff === "easy" ? 0.8 : diff === "hard" ? 0 : 0.3;
      // On easy/medium the bot sometimes plays randomly so it feels fair.
      if (Math.random() < randomChance) return cells[randomInt(0, cells.length - 1)];
      // On hard (and sometimes medium) play the best move.
      // Add a small opening-book preference for center/corners on hard.
      if (diff === "hard" && cells.length === 9) return 4;
      var choice = cells[0];
      var best = -Infinity;
      cells.forEach(function (index) {
        board[index] = "O";
        var score = minimax(board, false);
        board[index] = "";
        if (score > best) {
          best = score;
          choice = index;
        }
      });
      return choice;
    }

    function render(message) {
      var status = message ||
        (mode === "bot"
          ? "You are X. The bot is O. (" + difficultyLabel(diff) + " bot)"
          : "Player 1 is X. Player 2 is O.");
      var cellsHTML = board.map(function (value, index) {
        return (
          '<button type="button" class="ttt-cell' +
          (value ? " is-" + value.toLowerCase() : "") +
          '" data-cell="' + index + '" aria-label="Square ' + (index + 1) +
          (value ? ", " + value : ", empty") + '">' + value + "</button>"
        );
      }).join("");
      bodyEl.innerHTML =
        '<div class="ttt-game">' +
        '<div class="ttt-toolbar"><strong>Round ' + round + " / " + TOTAL + "</strong>" +
        '<div class="ttt-modes"><button type="button" data-mode="bot" class="' +
        (mode === "bot" ? "is-active" : "") + '">Vs bot</button>' +
        '<button type="button" data-mode="duo" class="' +
        (mode === "duo" ? "is-active" : "") + '">Two players</button></div></div>' +
        '<div class="ttt-score"><span><strong>' + wins + "</strong> wins</span>" +
        "<span><strong>" + draws + "</strong> draws</span>" +
        "<span><strong>" + Math.max(0, round - 1 - wins - draws) + "</strong> losses</span></div>" +
        '<div class="ttt-board">' + cellsHTML + "</div>" +
        '<p class="ttt-status">' + esc(status) + "</p>" +
        (over
          ? '<button class="btn btn--primary" type="button" data-next-round>' +
            (round >= TOTAL ? "See my result →" : "Next round →") + "</button>"
          : "") +
        "</div>";
    }

    function endRound(winner) {
      over = true;
      if (winner === "X") wins += 1;
      else if (!winner) draws += 1;
      var message = winner === "X"
        ? (mode === "bot" ? "You won this round!" : "Player 1 won this round!")
        : winner === "O"
          ? (mode === "bot" ? "The bot won this round." : "Player 2 won this round.")
          : "A draw. Nobody wins this one.";
      render(message);
    }

    function play(index) {
      if (over || board[index] || (mode === "bot" && turn === "O")) return;
      board[index] = turn;
      var found = result(board);
      if (found) {
        endRound(found.winner);
        return;
      }
      turn = turn === "X" ? "O" : "X";
      render();
      if (mode === "bot" && turn === "O") {
        botTimer = window.setTimeout(function () {
          var move = bestMove();
          if (move === null) return;
          board[move] = "O";
          var after = result(board);
          if (after) endRound(after.winner);
          else {
            turn = "X";
            render("The bot played. Your turn.");
          }
        }, 420);
      }
    }

    function nextRound() {
      if (round >= TOTAL) {
        var label = mode === "bot" ? "wins against the bot" : "wins as Player 1";
        finish(
          "tictactoe",
          wins,
          '<div class="game-result"><span class="game-result__icon" aria-hidden="true">⭕</span>' +
            "<h3>" + wins + " / " + TOTAL + " " + label + "</h3>" +
            "<p>" + draws + " draw" + (draws === 1 ? "" : "s") +
            " and " + Math.max(0, TOTAL - wins - draws) + " losses.</p>" +
            "<small>" + (mode === "bot" ? difficultyLabel(diff) + " bot · " : "") + "Three in a row never gets old.</small></div>"
        );
        return;
      }
      round += 1;
      board = ["", "", "", "", "", "", "", "", ""];
      turn = "X";
      over = false;
      render("New round. You start.");
    }

    function reset() {
      window.clearTimeout(botTimer);
      round = 1;
      wins = 0;
      draws = 0;
      board = ["", "", "", "", "", "", "", "", ""];
      turn = "X";
      over = false;
      render();
    }

    bodyEl.onclick = function (event) {
      var cell = event.target.closest("[data-cell]");
      if (cell) {
        play(Number(cell.dataset.cell));
        return;
      }
      var modeButton = event.target.closest("[data-mode]");
      if (modeButton) {
        mode = modeButton.dataset.mode;
        reset();
        return;
      }
      if (event.target.closest("[data-next-round]")) nextRound();
    };

    render();
    return {
      cleanup: function () {
        window.clearTimeout(botTimer);
        bodyEl.onclick = null;
      }
    };
  }

  /* ---------- Game 9: Snake ---------- */
  function startSnake() {
    var diff = getDifficulty("snake");
    var SIZE = 14;
    var startInterval = diff === "easy" ? 210 : diff === "hard" ? 105 : 165;
    var minInterval = diff === "easy" ? 130 : diff === "hard" ? 60 : 90;
    var speedStep = diff === "easy" ? 8 : diff === "hard" ? 15 : 12;
    var wallsKill = diff === "hard";
    var interval = startInterval;
    var snake;
    var direction;
    var nextDirection;
    var food;
    var score;
    var started = false;
    var playing = false;
    var ticker = null;

    function placeFood() {
      var spot;
      do {
        spot = { x: randomInt(0, SIZE - 1), y: randomInt(0, SIZE - 1) };
      } while (snake.some(function (part) { return part.x === spot.x && part.y === spot.y; }) &&
        snake.length < SIZE * SIZE);
      food = spot;
    }

    function reset() {
      snake = [{ x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }];
      direction = { x: 1, y: 0 };
      nextDirection = direction;
      score = 0;
      interval = startInterval;
      started = false;
      playing = false;
      window.clearInterval(ticker);
      placeFood();
      render();
    }

    function render() {
      var cells = "";
      for (var y = 0; y < SIZE; y += 1) {
        for (var x = 0; x < SIZE; x += 1) {
          var partIndex = snake.findIndex(function (part) { return part.x === x && part.y === y; });
          var classes = "snake-cell";
          if (food.x === x && food.y === y) classes += " is-food";
          if (partIndex === 0) classes += " is-head";
          else if (partIndex > 0) classes += " is-body";
          cells += '<span class="' + classes + '"></span>';
        }
      }
      bodyEl.innerHTML =
        '<div class="snake-game">' +
        '<div class="game-round__top"><strong>Apples: ' + score + "</strong>" +
        "<span>" + difficultyLabel(diff) + " · " + (wallsKill ? "Walls end the run" : "Edges wrap around") + "</span></div>" +
        '<div class="snake-board">' + cells + "</div>" +
        '<div class="snake-pad">' +
        '<button type="button" class="snake-up" data-dir="up" aria-label="Up">↑</button>' +
        '<button type="button" class="snake-left" data-dir="left" aria-label="Left">←</button>' +
        '<button type="button" class="snake-down" data-dir="down" aria-label="Down">↓</button>' +
        '<button type="button" class="snake-right" data-dir="right" aria-label="Right">→</button>' +
        "</div>" +
        (started ? "" : '<button class="btn btn--primary" type="button" data-snake-start>Start game</button>') +
        "</div>";
    }

    function stop() {
      playing = false;
      window.clearInterval(ticker);
      ticker = null;
    }

    function gameOver() {
      stop();
      finish(
        "snake",
        score,
        '<div class="game-result"><span class="game-result__icon" aria-hidden="true">🐍</span>' +
          "<h3>You collected " + score + (score === 1 ? " apple" : " apples") + "</h3>" +
          "<p>" + (wallsKill ? "Hard mode: hitting the wall ends the run." : "You wrap around the edges — just watch your own tail.") + "</p>" +
          "<small>" + difficultyLabel(diff) + " mode</small></div>"
      );
    }

    function step() {
      direction = nextDirection;
      var head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
      if (wallsKill) {
        if (head.x < 0 || head.x >= SIZE || head.y < 0 || head.y >= SIZE) {
          gameOver();
          return;
        }
      } else {
        head.x = (head.x + SIZE) % SIZE;
        head.y = (head.y + SIZE) % SIZE;
      }
      var self = snake.some(function (part) { return part.x === head.x && part.y === head.y; });
      if (self) {
        gameOver();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 1;
        placeFood();
        if (score % 4 === 0 && interval > minInterval) {
          interval = Math.max(minInterval, interval - speedStep);
          window.clearInterval(ticker);
          ticker = window.setInterval(step, interval);
        }
      } else {
        snake.pop();
      }
      render();
    }

    function setDirection(name) {
      var dirs = {
        up: { x: 0, y: -1 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 }
      };
      var next = dirs[name];
      if (!next || !playing) return;
      if (next.x === -direction.x && next.y === -direction.y) return;
      nextDirection = next;
    }

    function onKey(event) {
      var keys = {
        ArrowUp: "up", w: "up", W: "up",
        ArrowDown: "down", s: "down", S: "down",
        ArrowLeft: "left", a: "left", A: "left",
        ArrowRight: "right", d: "right", D: "right"
      };
      var name = keys[event.key];
      if (!name) return;
      event.preventDefault();
      setDirection(name);
    }

    bodyEl.onclick = function (event) {
      var dir = event.target.closest("[data-dir]");
      if (dir) {
        setDirection(dir.dataset.dir);
        return;
      }
      if (event.target.closest("[data-snake-start]") && !started) {
        started = true;
        playing = true;
        render();
        ticker = window.setInterval(step, interval);
      }
    };

    document.addEventListener("keydown", onKey);
    reset();
    return {
      cleanup: function () {
        document.removeEventListener("keydown", onKey);
        stop();
        bodyEl.onclick = null;
      }
    };
  }

  /* ---------- Game 10: Sequence Flash ---------- */
  function startSequence() {
    var diff = getDifficulty("sequence");
    var flashMs = diff === "easy" ? 450 : diff === "hard" ? 200 : 320;
    var gapMs = diff === "easy" ? 800 : diff === "hard" ? 420 : 620;
    var sequence = [];
    var inputIndex = 0;
    var round = 0;
    var score = 0;
    var showing = false;
    var timers = [];

    function later(fn, delay) {
      var id = window.setTimeout(fn, delay);
      timers.push(id);
      return id;
    }

    function render(message) {
      var pads = ["A", "B", "C", "D"].map(function (label, index) {
        return '<button type="button" class="sequence-pad sequence-pad--' + index +
          '" data-pad="' + index + '" aria-label="Pad ' + label + '">' + label + "</button>";
      }).join("");
      bodyEl.innerHTML =
        '<div class="sequence-game">' +
        '<div class="game-round__top"><strong>Round ' + round + "</strong>" +
        "<span>Longest pattern: " + score + "</span></div>" +
        '<p class="sequence-instructions">' +
        esc(message || "Watch the pads, then repeat the pattern in the same order.") + "</p>" +
        '<div class="sequence-pads">' + pads + "</div>" +
        '<p class="game-tip">Each round adds one more step. One slip ends the run.</p>' +
        "</div>";
    }

    function flash(index) {
      var pad = bodyEl.querySelector('[data-pad="' + index + '"]');
      if (!pad) return;
      pad.classList.add("is-lit");
      later(function () { pad.classList.remove("is-lit"); }, flashMs);
    }

    function nextRound() {
      round += 1;
      sequence.push(randomInt(0, 3));
      inputIndex = 0;
      showing = true;
      render("Watch closely… (" + difficultyLabel(diff) + ")");
      sequence.forEach(function (pad, index) {
        later(function () { flash(pad); }, 500 + index * gapMs);
      });
      later(function () {
        showing = false;
        render("Your turn — repeat the pattern.");
      }, 500 + sequence.length * gapMs);
    }

    function press(index) {
      if (showing || !sequence.length) return;
      flash(index);
      if (index !== sequence[inputIndex]) {
        showing = true;
        finish(
          "sequence",
          score,
          '<div class="game-result"><span class="game-result__icon" aria-hidden="true">🎛️</span>' +
            "<h3>You reached round " + round + "</h3>" +
            "<p>Longest pattern repeated: " + score + ".</p>" +
            "<small>" + difficultyLabel(diff) + " mode. Play it again and try to beat your best.</small></div>"
        );
        return;
      }
      inputIndex += 1;
      if (inputIndex === sequence.length) {
        score = round;
        showing = true;
        render("Nice work! Adding another step…");
        later(nextRound, 900);
      }
    }

    bodyEl.onclick = function (event) {
      var pad = event.target.closest("[data-pad]");
      if (pad) press(Number(pad.dataset.pad));
    };

    render();
    later(nextRound, 600);
    return {
      cleanup: function () {
        timers.forEach(function (id) { window.clearTimeout(id); });
        bodyEl.onclick = null;
      }
    };
  }

  /* ---------- Page controls ---------- */
  var levelBarEl = document.getElementById("level-bar");
  if (levelBarEl) {
    levelBarEl.addEventListener("click", function (event) {
      var chip = event.target.closest("[data-level]");
      if (!chip) return;
      var profile = hub.profile ? hub.profile.get() : null;
      if (!profile) {
        if (hub.profile) hub.profile.open(false);
        return;
      }
      profile.year = Number(chip.dataset.level);
      hub.storage.set("profile", profile);
      renderLevelBar();
      renderGrid();
      hub.showToast("Question level set to Year " + profile.year + ".");
      document.dispatchEvent(new CustomEvent("wellbeinghub:profile"));
      if (currentGameId === "iq" || currentGameId === "maths") {
        openGame(currentGameId);
      }
    });
  }

  document.addEventListener("wellbeinghub:profile", function () {
    renderLevelBar();
    renderGrid();
  });

  gridEl.addEventListener("click", function (event) {
    var card = event.target.closest("[data-game]");
    if (card) openGame(card.dataset.game);
  });

  stageEl.addEventListener("click", function (event) {
    var diff = event.target.closest("[data-difficulty]");
    if (diff && currentGameId) {
      var next = diff.dataset.difficulty;
      if (next === getDifficulty(currentGameId)) return;
      setDifficulty(currentGameId, next);
      if (difficultyEl) difficultyEl.innerHTML = renderDifficultyBar(currentGameId);
      openGame(currentGameId);
      hub.showToast("Difficulty set to " + difficultyLabel(next) + ".");
      return;
    }
    var replay = event.target.closest("[data-replay]");
    if (replay) {
      openGame(replay.dataset.replay);
      return;
    }
    if (event.target.closest("[data-close-game]")) closeGame();
  });

  renderLevelBar();
  renderGrid();
})();
