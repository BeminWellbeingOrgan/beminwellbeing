/* ============================================================
   Wellbeing Hub — Strengths survey content

   A bank of open questions; six are picked at random for each visit.
   Students type their own answers, and the words they use are matched
   against strength clues. Their top strengths then unlock a fresh
   scenario every day.
   ============================================================ */

(function () {
  "use strict";

  window.WellbeingHubData = window.WellbeingHubData || {};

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

  var STRENGTHS = {
    confidence: {
      name: "Confidence",
      icon: "🌟",
      meaning: "You are willing to have a go, even when you are not sure yet.",
      ideas: [
        "Put your hand up once this week, even if your answer is short.",
        "Practise a skill you like for ten minutes, then show someone.",
        "Tell a friend something you did well today."
      ]
    },
    kindness: {
      name: "Kindness",
      icon: "💛",
      meaning: "You notice how others feel and you care enough to act.",
      ideas: [
        "Thank someone who helped you this week, by name.",
        "Leave a kind note on a friend's desk or in a message.",
        "Include someone who is sitting on their own."
      ]
    },
    curiosity: {
      name: "Curiosity",
      icon: "🔍",
      meaning: "You love asking questions and finding out how things work.",
      ideas: [
        "Ask one 'why' or 'how' question every day this week.",
        "Look up something that puzzled you today.",
        "Try a new route, food or activity and notice what you learn."
      ]
    },
    creativity: {
      name: "Creativity",
      icon: "🎨",
      meaning: "You enjoy making things and seeing ideas come to life.",
      ideas: [
        "Doodle, write or build something just for fun.",
        "Give an ordinary task a new twist.",
        "Keep a small idea notebook for one week."
      ]
    },
    problemSolving: {
      name: "Problem-solving",
      icon: "🧩",
      meaning: "You like working things out and trying another way when something is stuck.",
      ideas: [
        "Break a tricky task into three smaller steps.",
        "Try a puzzle or brain teaser before bed.",
        "When something goes wrong, list two things you could try next."
      ]
    },
    teamwork: {
      name: "Teamwork",
      icon: "🤝",
      meaning: "You work well with other people and help a group move forward.",
      ideas: [
        "Ask a teammate what would help them most.",
        "Share a job in a group task without being asked.",
        "Celebrate someone else's idea out loud."
      ]
    },
    perseverance: {
      name: "Perseverance",
      icon: "🌱",
      meaning: "You keep going when something is hard, one small step at a time.",
      ideas: [
        "Set a ten-minute timer and keep going until it stops.",
        "Try a difficult thing again, but change one step.",
        "Write down one thing you improved this week."
      ]
    },
    listening: {
      name: "Listening",
      icon: "👂",
      meaning: "You pay attention to what people say, including what they do not say.",
      ideas: [
        "Put your phone away when someone is talking to you.",
        "Repeat back what you heard before you reply.",
        "Ask one follow-up question in a conversation."
      ]
    },
    leadership: {
      name: "Leadership",
      icon: "⚡",
      meaning: "You can guide a group kindly and help everyone feel included.",
      ideas: [
        "Offer to organise the next group task.",
        "Make sure a quiet person gets a turn to speak.",
        "Suggest a clear first step when a group feels stuck."
      ]
    }
  };

  var QUESTION_BANK = [
    {
      type: "text",
      text: "Tell us about a time you helped someone — at school, at home or online.",
      hint: "What did you notice? What did you do? How did it turn out?",
      placeholder: "For example: My friend was upset because...",
      focus: { kindness: 2, listening: 1, teamwork: 1 }
    },
    {
      type: "text",
      text: "Describe something you found really interesting recently. What made you want to know more?",
      hint: "It could be a fact, a game, a person, a place or a question you could not stop thinking about.",
      placeholder: "I got curious about...",
      focus: { curiosity: 2, creativity: 1, problemSolving: 1 }
    },
    {
      type: "text",
      text: "Think of a time something was hard or did not go to plan. What did you do next?",
      hint: "You can write about a small moment. What helped you keep going, or try a different way?",
      placeholder: "When that happened, I...",
      focus: { perseverance: 2, problemSolving: 1, confidence: 1 }
    },
    {
      type: "text",
      text: "Imagine your class is planning a small event. What part would you naturally take on, and why?",
      hint: "For example: sharing ideas, making a plan, checking how people feel, or setting things up.",
      placeholder: "I would probably...",
      focus: { leadership: 2, teamwork: 1, creativity: 1 }
    },
    {
      type: "text",
      text: "What is something you like making, building, drawing, writing or inventing? Tell us about it.",
      hint: "It does not have to be perfect or finished. What do you enjoy about the process?",
      placeholder: "I like making...",
      focus: { creativity: 2, confidence: 1, curiosity: 1 }
    },
    {
      type: "text",
      text: "How do you usually work with other people? What do you do when someone disagrees?",
      hint: "Think about a group task, a game, a team or a friendship.",
      placeholder: "When we disagree, I usually...",
      focus: { listening: 2, teamwork: 2, leadership: 1 }
    },
    {
      type: "text",
      text: "Describe a moment you were proud of recently. What did you do to make it happen?",
      hint: "It could be something small: finishing a task, trying again, or helping someone.",
      placeholder: "I felt proud when...",
      focus: { confidence: 2, perseverance: 1, leadership: 1 }
    },
    {
      type: "text",
      text: "When a friend is struggling, what do you usually do or say?",
      hint: "Think about a real example if you can, or what you would like to do.",
      placeholder: "When my friend is struggling, I...",
      focus: { kindness: 2, listening: 2, teamwork: 1 }
    },
    {
      type: "text",
      text: "What is something you would love to learn or get better at, and why?",
      hint: "There is no wrong answer — it can be a school subject, a hobby or a life skill.",
      placeholder: "I would love to learn...",
      focus: { curiosity: 2, perseverance: 1, creativity: 1 }
    },
    {
      type: "text",
      text: "Describe a time you worked with others to make something happen.",
      hint: "What was your part? How did the group share the work?",
      placeholder: "We worked together to...",
      focus: { teamwork: 2, leadership: 1, listening: 1 }
    },
    {
      type: "text",
      text: "What do you do when you have a problem with no obvious answer?",
      hint: "You could write about a puzzle, a disagreement, a tricky task or a mistake.",
      placeholder: "When I get stuck, I...",
      focus: { problemSolving: 2, perseverance: 1, curiosity: 1 }
    },
    {
      type: "text",
      text: "How do you like to express your ideas — talking, making, writing or something else?",
      hint: "Think about the way you feel most comfortable sharing what is in your head.",
      placeholder: "I like to express my ideas by...",
      focus: { creativity: 2, confidence: 1, listening: 1 }
    },
    {
      type: "text",
      text: "Who is someone you admire, and what do you admire about them?",
      hint: "They can be someone you know, someone famous, or a character.",
      placeholder: "I admire... because...",
      focus: { kindness: 1, listening: 1, confidence: 1, leadership: 1 }
    },
    {
      type: "text",
      text: "Describe a time you changed your mind after listening to someone.",
      hint: "What did they say that made you think differently?",
      placeholder: "I changed my mind when...",
      focus: { listening: 2, curiosity: 1, teamwork: 1 }
    }
  ];

  // Show six questions each visit, chosen from the wider bank.
  var QUESTIONS = shuffle(QUESTION_BANK).slice(0, 6);

  var KEYWORDS = {
    confidence: [
      "confident", "confidence", "brave", "try", "tried", "trying", "have a go",
      "gave it a go", "go for it", "hand up", "spoke up", "speak up", "stand up",
      "stood up", "volunteer", "volunteered", "perform", "performed", "present",
      "presented", "audience", "stage", "nervous but", "believe in myself",
      "not afraid", "took a risk", "new thing"
    ],
    kindness: [
      "kind", "kindness", "care", "cared", "caring", "help", "helped", "helping",
      "support", "supported", "comfort", "comforted", "encourage", "encouraged",
      "include", "included", "including", "alone", "lonely", "upset", "sad",
      "friend", "friends", "share", "shared", "giving", "gave", "thank", "thanked",
      "check in", "checked in", "looked out", "listened", "nice", "welcome"
    ],
    curiosity: [
      "curious", "curiosity", "question", "questions", "wonder", "wondered",
      "why", "how", "learn", "learned", "learning", "find out", "found out",
      "research", "researched", "explore", "explored", "discover", "discovered",
      "interesting", "fascinating", "experiment", "try new", "new thing",
      "looked it up", "asked why", "asked how"
    ],
    creativity: [
      "create", "created", "creative", "creativity", "make", "made", "making",
      "build", "built", "building", "draw", "drew", "drawing", "design",
      "designed", "write", "wrote", "writing", "story", "stories", "idea",
      "ideas", "invent", "invented", "imagine", "imagined", "art", "music",
      "song", "comic", "doodle", "doodled", "paint", "painted", "craft"
    ],
    problemSolving: [
      "solve", "solved", "solving", "problem", "problems", "fix", "fixed",
      "figure out", "figured out", "work out", "worked out", "plan", "planned",
      "strategy", "puzzle", "puzzles", "step by step", "break it down",
      "different way", "another way", "try again", "test", "tested", "logic",
      "clue", "clues", "mistake", "mistakes"
    ],
    teamwork: [
      "team", "teams", "teamwork", "group", "groups", "together", "work with",
      "worked with", "working with", "partner", "partners", "teammate",
      "teammates", "share", "shared", "sharing", "cooperate", "cooperated",
      "collaborate", "collaborated", "everyone", "include", "included",
      "help each other", "take turns", "fair", "fairness"
    ],
    perseverance: [
      "keep going", "kept going", "keep trying", "kept trying", "not give up",
      "did not give up", "never give up", "persevere", "perseverance",
      "practice", "practise", "practised", "practiced", "hard", "difficult",
      "tricky", "struggled", "struggle", "patience", "patient", "keep at it",
      "one step", "small steps", "again and again", "improve", "improved"
    ],
    listening: [
      "listen", "listened", "listening", "hear", "heard", "pay attention",
      "paid attention", "understand", "understood", "understand how",
      "ask how", "asked how", "ask what", "asked what", "check how",
      "checked how", "their side", "their point", "what they think",
      "what they feel", "conversation", "quiet", "body language", "notice",
      "noticed"
    ],
    leadership: [
      "lead", "leader", "leading", "leadership", "organise", "organised",
      "organize", "organized", "plan", "planned", "planning", "guide", "guided",
      "captain", "in charge", "take charge", "took charge", "first step",
      "make sure", "everyone gets a turn", "include everyone", "help the group",
      "suggest", "suggested", "decision", "decide", "decided", "responsibility",
      "responsible"
    ]
  };

  var SCENARIOS = {
    confidence: [
      "You have an idea in class but you are not sure if it is right. What could you say, and how would you say it?",
      "A friend wants you to join a new club with them. You feel nervous. Write what you would do next.",
      "You are asked to show the class something you made. What would you say in your first sentence?",
      "Someone in your group is being left out of a conversation. How could you use your confidence to include them?",
      "You make a mistake in front of other people. Write what you would tell yourself afterwards."
    ],
    kindness: [
      "You notice a new student eating alone at lunch. What could you say or do to help them feel included?",
      "A friend seems quiet in class today. Write how you would check in without making them feel embarrassed.",
      "Someone drops their books in the corridor and people are rushing past. What do you do?",
      "You see a comment online that could hurt someone's feelings. What is a kind and safe way to respond?",
      "Your teacher is having a busy day. Write one small thing you could do to make it easier."
    ],
    curiosity: [
      "You hear a strange fact that you cannot believe is true. What questions would you ask to find out more?",
      "A topic in class sparks your interest. Write three questions you would love to explore.",
      "You find a tiny insect in the garden. What would you observe, and what would you look up later?",
      "Someone tells you they have a different opinion from you. What would you ask them to understand it better?",
      "You have twenty minutes and the internet. Which mystery would you try to solve, and how?"
    ],
    creativity: [
      "Your class needs a poster for a school event. Describe the idea you would design and why.",
      "You have to turn an ordinary cardboard box into something fun. What would you make?",
      "A friend is stuck on a story idea. Write one surprising twist you could offer them.",
      "You are asked to make a game out of a simple everyday task. Describe how it would work.",
      "You can redesign your bedroom with no budget. What would you change first, and why?"
    ],
    problemSolving: [
      "Your group is stuck on a project and everyone is getting frustrated. What would you do next?",
      "A game you are playing has a rule that makes it unfair. How would you work out a better rule?",
      "Two friends want to do different things at lunch. Write how you would find a solution.",
      "Something you built keeps falling apart. What would you check, change or test?",
      "You cannot find something important before school. What steps would you take to find it?"
    ],
    teamwork: [
      "Your group project has one big job that nobody wants. How would you help the group share it fairly?",
      "A new player joins your team and does not know the rules. What would you do to help them settle in?",
      "Two people in your group keep talking over each other. Write how you would help everyone be heard.",
      "Your team has to finish a task in ten minutes. What would you do to get everyone working together?",
      "A teammate has a different idea from yours. How could you combine both ideas?"
    ],
    perseverance: [
      "A maths problem keeps going wrong. You have already tried twice. What would you try next?",
      "You are learning a new skill and it feels slow. Write what you would tell yourself to keep going.",
      "A long project is due soon and you are not finished. How would you break it into smaller steps?",
      "You did not make the team or the group you wanted. What could you do next, and who could help?",
      "Something you started feels too hard today. What is one small step you could still take?"
    ],
    listening: [
      "A friend needs to talk about a bad day. What would you ask, and how would you show you are listening?",
      "Your teacher gives a long set of instructions. How would you make sure you heard every part?",
      "Two friends are disagreeing. What could you say to help each person feel understood?",
      "Someone gives you feedback you did not expect. How would you listen without jumping in?",
      "A classmate is telling a story but keeps getting interrupted. What could you do?"
    ],
    leadership: [
      "Your class is planning a fundraiser and no one knows where to start. What would you suggest?",
      "A group member is doing all the work while others watch. How would you lead a fairer plan?",
      "Your team is arguing about which idea to choose. Write how you would guide the group to a decision.",
      "A new student joins your class. What could you organise to help them feel part of the group?",
      "Your group has to present on Friday. What steps would you put in place so everyone is ready?"
    ]
  };

  function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  }

  function scoreAnswers(answers, totals, questionList) {
    var activeQuestions = questionList && questionList.length ? questionList : QUESTIONS;
    var keywordRegexes = {};
    Object.keys(KEYWORDS).forEach(function (key) {
      keywordRegexes[key] = KEYWORDS[key].map(function (word) {
        return new RegExp("\\b" + escapeRegex(word) + "\\b", "gi");
      });
    });

    answers.forEach(function (text, questionIndex) {
      var question = activeQuestions[questionIndex] || {};
      var value = " " + String(text || "").toLowerCase() + " ";
      var hits = {};

      Object.keys(keywordRegexes).forEach(function (key) {
        keywordRegexes[key].forEach(function (regex) {
          var matches = value.match(regex);
          if (matches && matches.length) {
            hits[key] = (hits[key] || 0) + Math.min(matches.length, 2);
          }
        });
      });

      if (Object.keys(hits).length) {
        Object.keys(hits).forEach(function (key) {
          var boost = question.focus && question.focus[key] ? 2 : 1;
          totals[key] += hits[key] * boost;
        });
      } else if (question.focus) {
        // A thoughtful answer that does not use our clue words still tells us
        // something: give a gentle point to the strengths that question is about.
        Object.keys(question.focus).forEach(function (key) {
          totals[key] += 1;
        });
      }

      if (String(text || "").trim().length >= 40 && question.focus) {
        Object.keys(question.focus).forEach(function (key) {
          totals[key] += 1;
        });
      }
    });

    return totals;
  }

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

  function hashString(value) {
    var hash = 0;
    for (var i = 0; i < value.length; i += 1) {
      hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
  }

  function getDailyScenario(top, date) {
    if (!Array.isArray(top) || !top.length) return null;
    var d = date || new Date();
    var key = dateKey(d);
    var dayNumber = Math.floor(
      Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000
    );
    var strength = top[dayNumber % top.length];
    var list = SCENARIOS[strength.key];
    if (!list || !list.length) return null;
    return {
      date: key,
      key: strength.key,
      name: strength.name,
      icon: strength.icon,
      text: list[hashString(key + ":" + strength.key) % list.length]
    };
  }

  function makeResults(answers, totals) {
    var ranked = Object.keys(STRENGTHS).slice().sort(function (a, b) {
      if (totals[b] !== totals[a]) return totals[b] - totals[a];
      return Object.keys(STRENGTHS).indexOf(a) - Object.keys(STRENGTHS).indexOf(b);
    });

    var topKeys = ranked.slice(0, 3);
    var cards = topKeys.map(function (key) {
      var strength = STRENGTHS[key];
      return {
        icon: strength.icon,
        title: strength.name,
        meaning: strength.meaning,
        meta: "A strength that came through in your words",
        bullets: strength.ideas
      };
    });

    var extras =
      '<div class="results__note-card">' +
      "<h3>Your daily scenario is ready</h3>" +
      "<p>Scroll down for a new scenario chosen from your top strengths. Come back tomorrow for a different one.</p>" +
      "</div>" +
      '<div class="mini-challenges">' +
      '<a class="mini-challenge" href="good.html">' +
      '<span class="mini-challenge__icon" aria-hidden="true">💛</span>' +
      "<h4>Try a kind challenge</h4>" +
      "<p>Put one of these strengths into action today.</p>" +
      "</a>" +
      '<a class="mini-challenge" href="hobbies.html">' +
      '<span class="mini-challenge__icon" aria-hidden="true">🎨</span>' +
      "<h4>Find a matching hobby</h4>" +
      "<p>Discover activities that grow what you are good at.</p>" +
      "</a>" +
      "</div>";

    return {
      headline: "Your top strengths",
      note:
        "These are the strengths that came through in your words. Everyone's mix is different — there is no right or wrong set.",
      top: topKeys.map(function (key) {
        return { key: key, name: STRENGTHS[key].name, icon: STRENGTHS[key].icon };
      }),
      cards: cards,
      extras: extras
    };
  }

  window.WellbeingHubData.strengths = {
    key: "strengths",
    mode: "text",
    icon: "🧭",
    pill: "About you",
    keys: Object.keys(STRENGTHS),
    facts: ["About 3 minutes", "Type in your own words", "A new scenario each day"],
    introTitle: "Let's find what makes you, you",
    introText:
      "Answer six open questions in your own words. There are no options to pick and no right answers — write as much or as little as you like. We will look for clues about your strengths, then give you a new scenario every day.",
    questions: QUESTIONS,
    scoreAnswers: scoreAnswers,
    getDailyScenario: getDailyScenario,
    makeResults: makeResults
  };
})();
