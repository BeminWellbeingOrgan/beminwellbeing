/* ============================================================
   Wellbeing Hub — shared survey engine
   Powers the Strengths and Hobbies surveys. Pages only supply
   their questions, scoring keys and result copy.
   ============================================================ */

(function () {
  "use strict";

  var hub = window.WellbeingHub;
  if (!hub) return;

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function letter(index) {
    return String.fromCharCode(65 + index);
  }

  function createSurvey(config) {
    var root = document.getElementById("survey-root");
    if (!root) return;

    var questions = config.questions;
    var textMode = config.mode === "text";
    var answers = questions.map(function () {
      return textMode ? "" : null;
    });
    var signature = questions
      .map(function (question) {
        return (
          (question.text || "") +
          "|" +
          (question.type || "") +
          "|" +
          (question.options
            ? question.options
                .map(function (option) {
                  return option.label;
                })
                .join(",")
            : "")
        );
      })
      .join(";;");
    var saved = hub.storage.get(config.key, null);
    var savedMatches = !!(
      saved &&
      Array.isArray(saved.answers) &&
      saved.answers.length === questions.length &&
      saved.signature === signature
    );
    if (savedMatches && textMode) {
      savedMatches = saved.answers.every(function (answer) {
        return typeof answer === "string";
      });
    }
    if (savedMatches) {
      answers = saved.answers.slice();
    }
    // Keep earlier results visible even when this visit's randomized question
    // set is different; only reuse saved answers when the questions match.

    var index = 0;
    var screen = "intro";
    var lastScreen = null;
    var showSaved = false;

    function hasAnswer(value) {
      if (textMode) return typeof value === "string" && value.trim().length >= 2;
      return value !== null && value !== undefined;
    }

    function totalsFrom(answerList) {
      var totals = {};
      config.keys.forEach(function (key) {
        totals[key] = 0;
      });

      if (typeof config.scoreAnswers === "function") {
        config.scoreAnswers(answerList, totals, questions);
        return totals;
      }

      answerList.forEach(function (choice, questionIndex) {
        if (choice === null || choice === undefined) return;
        var option = questions[questionIndex].options[choice];
        if (!option) return;

        Object.keys(option.scores || {}).forEach(function (key) {
          if (Object.prototype.hasOwnProperty.call(totals, key)) {
            totals[key] += option.scores[key];
          }
        });
      });

      return totals;
    }

    function factsHTML() {
      return config.facts
        .map(function (fact) {
          return '<span class="survey__fact">' + escapeHTML(fact) + "</span>";
        })
        .join("");
    }

    function renderIntro() {
      var hasSaved = !!(saved && saved.result && saved.result.top && saved.result.top.length);

      root.innerHTML =
        '<div class="survey__screen survey__intro">' +
        '<div class="survey__intro-icon" aria-hidden="true">' +
        config.icon +
        "</div>" +
        "<h2>" +
        escapeHTML(config.introTitle) +
        "</h2>" +
        "<p>" +
        escapeHTML(config.introText) +
        "</p>" +
        '<div class="survey__facts">' +
        factsHTML() +
        "</div>" +
        '<div class="survey__nav survey__nav--center">' +
        (hasSaved
          ? '<button class="btn btn--outline" type="button" data-action="results">See my last results</button>'
          : "") +
        '<button class="btn btn--primary btn--large" type="button" data-action="start">' +
        (hasSaved ? "Start again" : "Start the survey") +
        " <span aria-hidden=\"true\">→</span></button>" +
        "</div>" +
        '<p class="survey__note">No sign-up. Your answers stay on this device.</p>' +
        "</div>";
    }

    function renderQuiz() {
      var question = questions[index];
      var chosen = answers[index];
      var percent = Math.round((index / questions.length) * 100);
      var isLast = index === questions.length - 1;
      var isText = textMode || question.type === "text";
      var answerHTML;

      if (isText) {
        var value = typeof chosen === "string" ? chosen : "";
        answerHTML =
          '<div class="survey__text-wrap">' +
          '<label class="survey__text-label" for="survey-answer">Your answer</label>' +
          '<textarea id="survey-answer" class="survey__textarea" data-text maxlength="600" rows="7" placeholder="' +
          escapeHTML(question.placeholder || "Type anything that comes to mind…") +
          '">' +
          escapeHTML(value) +
          "</textarea>" +
          '<div class="survey__text-meta"><span>Write as much or as little as you like.</span><span data-count>' +
          value.length +
          " / 600</span></div>" +
          "</div>";
      } else {
        var optionsHTML = question.options
          .map(function (option, optionIndex) {
            var selected = chosen === optionIndex;
            return (
              '<button type="button" class="option' +
              (selected ? " is-selected" : "") +
              '" data-option="' +
              optionIndex +
              '" aria-pressed="' +
              selected +
              '">' +
              '<span class="option__letter" aria-hidden="true">' +
              letter(optionIndex) +
              "</span>" +
              '<span class="option__text">' +
              escapeHTML(option.label) +
              "</span>" +
              '<span class="option__check" aria-hidden="true">✓</span>' +
              "</button>"
            );
          })
          .join("");

        answerHTML =
          '<div class="options" role="group" aria-label="Answer options">' +
          optionsHTML +
          "</div>";
      }

      root.innerHTML =
        '<div class="survey__screen survey__quiz">' +
        '<div class="survey__top">' +
        '<span class="survey__count">Question ' +
        (index + 1) +
        " of " +
        questions.length +
        "</span>" +
        '<span class="survey__pill">' +
        escapeHTML(config.pill) +
        "</span>" +
        "</div>" +
        '<div class="progress" role="progressbar" aria-label="Survey progress" aria-valuenow="' +
        percent +
        '" aria-valuemin="0" aria-valuemax="100">' +
        '<div class="progress__bar" style="width: ' +
        percent +
        '%"></div>' +
        "</div>" +
        '<h3 class="question__title">' +
        escapeHTML(question.text) +
        "</h3>" +
        (question.hint
          ? '<p class="question__hint">' + escapeHTML(question.hint) + "</p>"
          : "") +
        answerHTML +
        '<div class="survey__nav">' +
        '<button class="btn btn--ghost" type="button" data-action="back"' +
        (index === 0 ? " disabled" : "") +
        ">← Back</button>" +
        '<button class="btn btn--primary" type="button" data-action="next"' +
        (hasAnswer(chosen) ? "" : " disabled") +
        ">" +
        (isLast ? "See my results ✓" : "Next question →") +
        "</button>" +
        "</div>" +
        "</div>";
    }

    function renderResults() {
      var result;

      if (showSaved && saved && saved.result) {
        result = saved.result;
      } else {
        var totals = totalsFrom(answers);
        if (typeof config.adjustScores === "function") {
          config.adjustScores(answers, totals);
        }
        result = config.makeResults(answers, totals);

        var store = {
          answers: answers.slice(),
          scores: totals,
          top: result.top,
          date: new Date().toISOString(),
          signature: signature,
          result: result
        };
        hub.storage.set(config.key, store);
        saved = store;
        hub.showToast("Your results were saved on this device ✓", "success");
        if (hub.badges) hub.badges.check();
        document.dispatchEvent(
          new CustomEvent("wellbeinghub:survey", {
            detail: { key: config.key, top: result.top, date: store.date }
          })
        );
      }

      var cardsHTML = result.cards
        .map(function (card, cardIndex) {
          var bullets = card.bullets
            .map(function (bullet) {
              return "<li>" + escapeHTML(bullet) + "</li>";
            })
            .join("");

          return (
            '<article class="result-card">' +
            '<div class="result-card__top">' +
            '<span class="result-card__rank">' +
            (cardIndex + 1) +
            "</span>" +
            '<span class="result-card__icon" aria-hidden="true">' +
            card.icon +
            "</span>" +
            "<h3>" +
            escapeHTML(card.title) +
            "</h3>" +
            "</div>" +
            '<p class="result-card__meaning">' +
            escapeHTML(card.meaning) +
            "</p>" +
            '<span class="result-card__meta">' +
            escapeHTML(card.meta) +
            "</span>" +
            '<div class="result-card__label">Try this week</div>' +
            "<ul>" +
            bullets +
            "</ul>" +
            "</article>"
          );
        })
        .join("");

      root.innerHTML =
        '<div class="survey__screen">' +
        '<div class="results__head">' +
        '<span class="eyebrow">Your snapshot</span>' +
        "<h2>" +
        escapeHTML(result.headline) +
        "</h2>" +
        "<p>" +
        escapeHTML(result.note) +
        "</p>" +
        "</div>" +
        '<div class="results__grid">' +
        cardsHTML +
        "</div>" +
        (result.extras
          ? '<div class="results__extra">' + result.extras + "</div>"
          : "") +
        '<div class="survey__nav survey__nav--center">' +
        '<button class="btn btn--outline" type="button" data-action="start">Do it again</button>' +
        '<a class="btn btn--primary" href="progress.html">See my progress <span aria-hidden="true">→</span></a>' +
        "</div>" +
        "</div>";
    }

    function render() {
      if (screen === "intro") renderIntro();
      else if (screen === "quiz") renderQuiz();
      else renderResults();

      if (screen !== lastScreen) {
        root.scrollIntoView({ behavior: "smooth", block: "start" });
        lastScreen = screen;
      }
    }

    root.addEventListener("input", function (event) {
      var textarea = event.target.closest("[data-text]");
      if (!textarea) return;
      answers[index] = textarea.value;
      var next = root.querySelector('[data-action="next"]');
      if (next) next.disabled = !hasAnswer(textarea.value);
      var counter = root.querySelector("[data-count]");
      if (counter) counter.textContent = textarea.value.length + " / 600";
    });

    root.addEventListener("click", function (event) {
      var option = event.target.closest("[data-option]");
      if (option) {
        answers[index] = Number(option.dataset.option);
        renderQuiz();
        return;
      }

      var actionButton = event.target.closest("[data-action]");
      if (!actionButton) return;
      var action = actionButton.dataset.action;

      if (action === "start") {
        showSaved = false;
        answers = questions.map(function () {
          return textMode ? "" : null;
        });
        index = 0;
        screen = "quiz";
        render();
      } else if (action === "results") {
        showSaved = true;
        screen = "results";
        render();
      } else if (action === "back") {
        if (index > 0) {
          index -= 1;
          renderQuiz();
        }
      } else if (action === "next") {
        if (!hasAnswer(answers[index])) return;
        if (index < questions.length - 1) {
          index += 1;
          renderQuiz();
        } else {
          showSaved = false;
          screen = "results";
          render();
        }
      }
    });

    render();
  }

  hub.createSurvey = createSurvey;
})();
