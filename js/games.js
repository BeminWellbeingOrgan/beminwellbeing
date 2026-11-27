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
  var bodyEl = document.getElementById("game-body");
  if (!gridEl || !stageEl || !titleEl || !subtitleEl || !bodyEl) return;

  var GAMES = [
    {
      id: "iq",
      icon: "🧠",
      name: "IQ Challenge",
      tag: "Logic & patterns",
      desc: "Ten real brain teasers. Every answer gets a short explanation.",
      unit: "/ 10 right",
      betterHigh: true
    },
    {
      id: "memory",
      icon: "🃏",
      name: "Memory Match",
      tag: "Memory",
      desc: "Flip the cards and find all six matching pairs.",
      unit: "moves",
      betterHigh: false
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
      desc: "Eight silly either-or questions, then a fun label based on your picks.",
      unit: "rounds played",
      betterHigh: true
    }
  ];

  var active = null;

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
      wyr: "accent"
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

    if (isBest) hub.showToast("New personal best! 🎉", "success");
  }

  function finish(id, value, innerHTML) {
    saveScore(id, value);
    if (hub.badges) hub.badges.check();
    bodyEl.innerHTML =
      innerHTML +
      '<div class="game-result__actions">' +
      '<button class="btn btn--primary" type="button" data-replay="' +
      id +
      '">Play again</button>' +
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

    titleEl.textContent = game.name;
    subtitleEl.textContent =
      game.tag +
      (game.id === "iq" || game.id === "maths" ? " · Year " + currentLevel() : "") +
      " · " +
      game.desc;
    stageEl.hidden = false;
    stageEl.scrollIntoView({ behavior: "smooth", block: "start" });

    if (id === "iq") active = startIQ();
    else if (id === "memory") active = startMemory();
    else if (id === "maths") active = startMaths();
    else if (id === "reaction") active = startReaction();
    else if (id === "emoji") active = startEmoji();
    else if (id === "scramble") active = startScramble();
    else if (id === "wyr") active = startWyr();
  }

  function closeGame() {
    stopActive();
    stageEl.hidden = true;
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

  function getIQBank() {
    var data = window.WellbeingHubData && window.WellbeingHubData.iq;
    return (data && data[currentLevel()]) || (data && data[7]) || [];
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
      "<span>Difficulty</span>" +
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
        .join("");
  }

  function startIQ() {
    var questions = getIQBank().map(function (item) {
      var options = shuffle(
        item.options.map(function (label, index) {
          return { label: label, correct: index === item.answer };
        })
      );
      return { q: item.q, options: options, why: item.why };
    });

    var index = 0;
    var picks = [];

    function correctCount() {
      return questions.reduce(function (total, question, questionIndex) {
        var pick = picks[questionIndex];
        return total + (pick !== undefined && question.options[pick].correct ? 1 : 0);
      }, 0);
    }

    function render() {
      var question = questions[index];
      var picked = picks[index];
      var answered = picked !== undefined;
      var isCorrect = answered && question.options[picked].correct;

      var optionsHTML = question.options
        .map(function (option, optionIndex) {
          var classes = "quiz-option";
          if (answered && option.correct) classes += " is-correct";
          if (answered && picked === optionIndex && !option.correct) classes += " is-wrong";
          return (
            '<button type="button" class="' +
            classes +
            '" data-option="' +
            optionIndex +
            '"' +
            (answered ? " disabled" : "") +
            ">" +
            '<span class="quiz-option__letter">' +
            String.fromCharCode(65 + optionIndex) +
            "</span>" +
            "<span>" +
            esc(option.label) +
            "</span></button>"
          );
        })
        .join("");

      bodyEl.innerHTML =
        '<div class="game-round">' +
        '<div class="game-round__top"><strong>Question ' +
        (index + 1) +
        " of " +
        questions.length +
        "</strong><span>Score: " +
        correctCount() +
        "</span></div>" +
        progressBar(index, questions.length) +
        '<h3 class="game-question">' +
        esc(question.q) +
        "</h3>" +
        '<div class="quiz-options">' +
        optionsHTML +
        "</div>" +
        (answered
          ? '<div class="answer-feedback ' +
            (isCorrect ? "is-correct" : "is-wrong") +
            '"><strong>' +
            (isCorrect ? "Correct! 🎉" : "Not quite — here's why:") +
            "</strong><p>" +
            esc(question.why) +
            "</p></div>" +
            '<button class="btn btn--primary" type="button" data-next>' +
            (index === questions.length - 1 ? "See my results ✓" : "Next question →") +
            "</button>"
          : "") +
        "</div>";
    }

    bodyEl.onclick = function (event) {
      var option = event.target.closest("[data-option]");
      if (option && picks[index] === undefined) {
        picks[index] = Number(option.dataset.option);
        render();
        return;
      }
      if (!event.target.closest("[data-next]")) return;

      if (index < questions.length - 1) {
        index += 1;
        render();
      } else {
        var score = correctCount();
        var message =
          score === 10
            ? "Perfect! You spotted every pattern."
            : score >= 7
            ? "Great thinking — you got most of them."
            : score >= 4
            ? "Good effort. Try again and see if you can beat it."
            : "Nice try. These puzzles get easier with practice.";
        finish(
          "iq",
          score,
          '<div class="game-result">' +
            '<span class="game-result__icon" aria-hidden="true">🧠</span>' +
            "<h3>" +
            score +
            " / 10 correct</h3><p>" +
            message +
            "</p><small>Brain teasers are practice, not an official IQ test.</small></div>"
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

  /* ---------- Game 2: Memory Match ---------- */
  function startMemory() {
    var emojis = ["🍎", "⭐", "🎈", "🐻", "🌈", "🍀"];
    var deck = shuffle(
      emojis.concat(emojis).map(function (emoji) {
        return { emoji: emoji, matched: false };
      })
    );
    var flipped = [];
    var matched = 0;
    var moves = 0;
    var seconds = 0;
    var lock = false;
    var timer = null;
    var flipTimer = null;

    function render() {
      var cardsHTML = deck
        .map(function (card, index) {
          var revealed = card.matched || flipped.indexOf(index) !== -1;
          return (
            '<button type="button" class="memory-card' +
            (revealed ? " is-flipped" : "") +
            (card.matched ? " is-matched" : "") +
            '" data-card="' +
            index +
            '" aria-label="' +
            (revealed ? card.emoji : "Hidden card") +
            '">' +
            '<span aria-hidden="true">' +
            (revealed ? card.emoji : "❓") +
            "</span></button>"
          );
        })
        .join("");

      bodyEl.innerHTML =
        '<div class="game-round">' +
        '<div class="game-round__top"><strong>Find all six pairs</strong><span>' +
        moves +
        " moves · " +
        seconds +
        "s</span></div>" +
        '<div class="memory-grid">' +
        cardsHTML +
        "</div>" +
        '<p class="game-tip">Tip: remember where each emoji is hiding.</p>' +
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
          finish(
            "memory",
            moves,
            '<div class="game-result"><span class="game-result__icon" aria-hidden="true">🃏</span>' +
              "<h3>All pairs found!</h3><p>" +
              moves +
              " moves in " +
              seconds +
              " seconds.</p><small>Fewer moves means a sharper memory.</small></div>"
          );
        }
      }, 700);
    };

    render();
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
    var kind = Math.random();

    if (level === 7) {
      var a = randomInt(3, 30);
      var b = randomInt(3, 30);
      if (kind < 0.4) {
        q = a + " + " + b + " = ?";
        answer = a + b;
      } else if (kind < 0.7) {
        q = a + 10 + " − " + b + " = ?";
        answer = a + 10 - b;
      } else {
        var ma = randomInt(2, 12);
        var mb = randomInt(2, 12);
        q = ma + " × " + mb + " = ?";
        answer = ma * mb;
      }
    } else if (level === 8) {
      if (kind < 0.35) {
        var divisor = randomInt(3, 12);
        var result = randomInt(2, 10);
        q = divisor * result + " ÷ " + divisor + " = ?";
        answer = result;
      } else if (kind < 0.7) {
        var x = randomInt(3, 12);
        var y = randomInt(3, 9);
        var z = randomInt(2, 15);
        q = x + " × " + y + " + " + z + " = ?";
        answer = x * y + z;
      } else {
        var high = randomInt(30, 90);
        var low = randomInt(5, 29);
        q = high + " − " + low + " = ?";
        answer = high - low;
      }
    } else {
      if (kind < 0.25) {
        var n = randomInt(2, 12);
        var add = randomInt(2, 9);
        q = n + "x + " + add + " = " + (n * n + add) + ". What is x?";
        answer = n;
      } else if (kind < 0.5) {
        var square = randomInt(3, 9);
        var extra = randomInt(2, 9);
        q = square + "² + " + extra + " = ?";
        answer = square * square + extra;
      } else if (kind < 0.75) {
        var percent = [10, 15, 20, 25, 50][randomInt(0, 4)];
        var number = randomInt(2, 9) * 20;
        q = percent + "% of " + number + " = ?";
        answer = (percent * number) / 100;
      } else {
        var powerA = randomInt(3, 6);
        var powerB = randomInt(1, 3);
        q = "2^" + powerA + " × 2^" + powerB + " = 2^? What is the missing index?";
        answer = powerA + powerB;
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
    var questions = [];
    for (var i = 0; i < 10; i += 1) questions.push(makeMathsQuestion(currentLevel()));

    var index = 0;
    var picks = [];

    function score() {
      return questions.reduce(function (total, question, questionIndex) {
        return total + (picks[questionIndex] === question.answer ? 1 : 0);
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
        " of 10</strong><span>Score: " +
        score() +
        "</span></div>" +
        progressBar(index, 10) +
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
            (index === 9 ? "See my results ✓" : "Next sum →") +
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

      if (index < 9) {
        index += 1;
        render();
      } else {
        var finalScore = score();
        var message =
          finalScore >= 9
            ? "Super fast and accurate!"
            : finalScore >= 6
            ? "Strong work — keep practising."
            : "Good try. Accuracy grows with practice.";
        finish(
          "maths",
          finalScore,
          '<div class="game-result"><span class="game-result__icon" aria-hidden="true">⚡</span>' +
            "<h3>" +
            finalScore +
            " / 10 right</h3><p>" +
            message +
            "</p><small>Take your time if you want — there is no timer here.</small></div>"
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
    var totalRounds = 5;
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
        "</span></div>" +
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
        }, randomInt(1200, 3200));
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
              (averageMs < 300
                ? "Lightning fast!"
                : averageMs < 500
                ? "Great reaction time!"
                : "Nice focus — try again to beat it.") +
              "</p><small>Your fastest round: " +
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
    var source = (window.WellbeingHubMiniData && window.WellbeingHubMiniData.emoji) || [];
    var questions = shuffle(source)
      .slice(0, 8)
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
            " / 8 right</h3><p>" +
            (finalScore === 8
              ? "Emoji expert! You read every clue."
              : finalScore >= 5
              ? "Great eye — you got most of them."
              : "Nice try. Have another go and see if you beat it.") +
            "</p><small>No speed pressure here — just a quick fun break.</small></div>"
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
    var source = (window.WellbeingHubMiniData && window.WellbeingHubMiniData.scramble) || [];
    var questions = shuffle(source)
      .slice(0, 8)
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
            '<button class="btn btn--ghost" type="button" data-hint>' +
            (hintOn ? "Hint: " + esc(masked) : "Show a hint 💡") +
            "</button>" +
            '<button class="btn btn--ghost" type="button" data-skip>Skip this one →</button>' +
            "</div>") +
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
            " / 8 words</h3><p>" +
            (correct === 8
              ? "Word wizard! Every letter found its place."
              : correct >= 5
              ? "Great word power — try again to beat your score."
              : "Good effort. Hints are there to help you learn.") +
            "</p><small>Scrambling is practice, never a test you need to worry about.</small></div>"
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
          '" data-wyr="' +
          side +
          '"' +
          (answered ? " disabled" : "") +
          ">" +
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
            "</button>"
          : '<p class="game-tip">There are no right answers. Pick what feels like you.</p>') +
        "</div>";
    }

    bodyEl.onclick = function (event) {
      var option = event.target.closest("[data-wyr]");
      if (option && picks[index] === undefined) {
        var side = option.dataset.wyr;
        picks[index] = side;
        var tag = questions[index]["tag" + side.toUpperCase()];
        tally[tag] = (tally[tag] || 0) + 1;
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
      hub.showToast("Difficulty set to Year " + profile.year + ".");
      document.dispatchEvent(new CustomEvent("wellbeinghub:profile"));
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
