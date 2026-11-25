/* ============================================================
   Wellbeing Hub — Strengths survey content
   Eighteen everyday questions. Each answer gives points to a
   main strength and a little to a second one.
   ============================================================ */

(function () {
  "use strict";

  window.WellbeingHubData = window.WellbeingHubData || {};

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

  var QUESTIONS = [
    {
      text: "Your teacher asks for a volunteer to explain a task to the class. You…",
      options: [
        { label: "Put your hand up and have a go", scores: { confidence: 3, leadership: 1 } },
        { label: "Check with a friend what to say first", scores: { listening: 3, teamwork: 1 } },
        { label: "Draw a quick diagram to make it clear", scores: { creativity: 3, problemSolving: 1 } },
        { label: "Ask what would happen if you tried it another way", scores: { curiosity: 3, confidence: 1 } }
      ]
    },
    {
      text: "Someone in your year group looks upset at lunch. You…",
      options: [
        { label: "Sit with them and ask if they are okay", scores: { kindness: 3, listening: 1 } },
        { label: "Think about who could help them", scores: { problemSolving: 3, kindness: 1 } },
        { label: "Invite them to join your game", scores: { teamwork: 3, confidence: 1 } },
        { label: "Give them space, then check back later", scores: { listening: 3, perseverance: 1 } }
      ]
    },
    {
      text: "A new club starts at lunchtime. You…",
      options: [
        { label: "Go along to see what it is like", scores: { curiosity: 3, confidence: 1 } },
        { label: "Ask three people what they enjoyed about it", scores: { listening: 3, kindness: 1 } },
        { label: "Think of a way to make it even better", scores: { creativity: 3, problemSolving: 1 } },
        { label: "Bring a friend who might like it", scores: { teamwork: 3, leadership: 1 } }
      ]
    },
    {
      text: "You have ten free minutes and a blank page. You…",
      options: [
        { label: "Sketch, doodle or write a tiny story", scores: { creativity: 3, curiosity: 1 } },
        { label: "Plan how to solve a puzzle you left yesterday", scores: { problemSolving: 3, perseverance: 1 } },
        { label: "Message a friend to see what they are making", scores: { teamwork: 3, listening: 1 } },
        { label: "Start something you have never tried before", scores: { confidence: 3, curiosity: 1 } }
      ]
    },
    {
      text: "A game or task is not working the way you expected. You…",
      options: [
        { label: "Try a different approach and test it", scores: { problemSolving: 3, perseverance: 1 } },
        { label: "Ask someone to explain the rules again", scores: { listening: 3, kindness: 1 } },
        { label: "Keep going until you crack it", scores: { perseverance: 3, confidence: 1 } },
        { label: "Turn it into a new version of the game", scores: { creativity: 3, leadership: 1 } }
      ]
    },
    {
      text: "Your group has one day to finish a project. You…",
      options: [
        { label: "Ask who wants to do which part", scores: { teamwork: 3, leadership: 1 } },
        { label: "Make a simple plan so nobody is stuck", scores: { leadership: 3, problemSolving: 1 } },
        { label: "Make sure everyone's ideas are heard", scores: { listening: 3, kindness: 1 } },
        { label: "Find a quicker way to do the hard part", scores: { problemSolving: 3, creativity: 1 } }
      ]
    },
    {
      text: "You are learning a skill, but it still feels tricky. You…",
      options: [
        { label: "Practise a little bit every day", scores: { perseverance: 3, confidence: 1 } },
        { label: "Break it into smaller pieces", scores: { problemSolving: 3, perseverance: 1 } },
        { label: "Watch someone good at it and copy their steps", scores: { listening: 3, curiosity: 1 } },
        { label: "Ask a friend to practise with you", scores: { teamwork: 3, kindness: 1 } }
      ]
    },
    {
      text: "A friend is telling you about their day. You…",
      options: [
        { label: "Listen properly and ask about the details", scores: { listening: 3, curiosity: 1 } },
        { label: "Say something encouraging at the end", scores: { kindness: 3, listening: 1 } },
        { label: "Offer to help with the problem", scores: { teamwork: 3, problemSolving: 1 } },
        { label: "Share a similar story from your day", scores: { confidence: 3, teamwork: 1 } }
      ]
    },
    {
      text: "Your class needs someone to organise a small event. You…",
      options: [
        { label: "Volunteer and write down the jobs", scores: { leadership: 3, teamwork: 1 } },
        { label: "Suggest a fun idea for everyone", scores: { creativity: 3, confidence: 1 } },
        { label: "Ask people what they would enjoy", scores: { listening: 3, kindness: 1 } },
        { label: "Work out what needs doing first", scores: { problemSolving: 3, perseverance: 1 } }
      ]
    },
    {
      text: "You have to speak in front of people you do not know well. You…",
      options: [
        { label: "Take a breath and just start", scores: { confidence: 3, leadership: 1 } },
        { label: "Write notes so you feel prepared", scores: { perseverance: 3, problemSolving: 1 } },
        { label: "Check how the room feels before you begin", scores: { listening: 3, kindness: 1 } },
        { label: "Add a joke or a picture to break the ice", scores: { creativity: 3, teamwork: 1 } }
      ]
    },
    {
      text: "Someone new joins your class. You…",
      options: [
        { label: "Say hello and show them around", scores: { kindness: 3, leadership: 1 } },
        { label: "Ask where they are from and what they like", scores: { curiosity: 3, listening: 1 } },
        { label: "Invite them into a group activity", scores: { teamwork: 3, kindness: 1 } },
        { label: "Remember one thing they told you", scores: { listening: 3, perseverance: 1 } }
      ]
    },
    {
      text: "You find a strange object and wonder what it does. You…",
      options: [
        { label: "Look closely and ask lots of questions", scores: { curiosity: 3, problemSolving: 1 } },
        { label: "Try a few safe experiments", scores: { problemSolving: 3, confidence: 1 } },
        { label: "Ask someone who might know", scores: { listening: 3, kindness: 1 } },
        { label: "Imagine a wild story about it", scores: { creativity: 3, curiosity: 1 } }
      ]
    },
    {
      text: "Your best idea for a poster needs to be made real. You…",
      options: [
        { label: "Start making it straight away", scores: { creativity: 3, confidence: 1 } },
        { label: "Ask the group what they think", scores: { teamwork: 3, listening: 1 } },
        { label: "Plan the colours and layout carefully", scores: { problemSolving: 3, creativity: 1 } },
        { label: "Keep improving it until it feels right", scores: { perseverance: 3, creativity: 1 } }
      ]
    },
    {
      text: "The Wi-Fi drops just as you need to finish your work. You…",
      options: [
        { label: "Find another way to get it done", scores: { problemSolving: 3, perseverance: 1 } },
        { label: "Stay calm and keep trying", scores: { perseverance: 3, confidence: 1 } },
        { label: "Ask a classmate to share their notes", scores: { teamwork: 3, kindness: 1 } },
        { label: "Tell someone so they can fix it for everyone", scores: { leadership: 3, problemSolving: 1 } }
      ]
    },
    {
      text: "Your team disagrees about what to do next. You…",
      options: [
        { label: "Hear everyone, then suggest a way forward", scores: { leadership: 3, listening: 1 } },
        { label: "Look for an option that works for both sides", scores: { problemSolving: 3, teamwork: 1 } },
        { label: "Make sure nobody is left out of the chat", scores: { kindness: 3, teamwork: 1 } },
        { label: "Stay patient and keep the group together", scores: { perseverance: 3, leadership: 1 } }
      ]
    },
    {
      text: "You signed up for something hard and now feel like quitting. You…",
      options: [
        { label: "Remember why you started and keep going", scores: { perseverance: 3, confidence: 1 } },
        { label: "Change the plan but stick with the goal", scores: { problemSolving: 3, creativity: 1 } },
        { label: "Ask someone to keep you company", scores: { teamwork: 3, kindness: 1 } },
        { label: "Talk about how you feel with a friend", scores: { listening: 3, kindness: 1 } }
      ]
    },
    {
      text: "Two friends are arguing and you are in the middle. You…",
      options: [
        { label: "Let each one speak without interrupting", scores: { listening: 3, kindness: 1 } },
        { label: "Help them find a fair solution", scores: { problemSolving: 3, leadership: 1 } },
        { label: "Suggest a break and a fresh start", scores: { teamwork: 3, perseverance: 1 } },
        { label: "Say something kind to both of them", scores: { kindness: 3, confidence: 1 } }
      ]
    },
    {
      text: "A younger student asks you for help in the playground. You…",
      options: [
        { label: "Show them what to do, step by step", scores: { leadership: 3, kindness: 1 } },
        { label: "Listen to what they are worried about", scores: { listening: 3, kindness: 1 } },
        { label: "Think of the safest place to go", scores: { problemSolving: 3, perseverance: 1 } },
        { label: "Invite others to help too", scores: { teamwork: 3, confidence: 1 } }
      ]
    }
  ];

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
        meta: "A strength you might already have",
        bullets: strength.ideas
      };
    });

    var extras =
      '<div class="results__note-card">' +
      "<h3>Strengths grow when you use them</h3>" +
      "<p>You do not need to be perfect at these. Small, repeated steps count.</p>" +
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
        "These are strengths you might already have. Everyone's mix is different — there is no right or wrong set.",
      top: topKeys.map(function (key) {
        return { key: key, name: STRENGTHS[key].name, icon: STRENGTHS[key].icon };
      }),
      cards: cards,
      extras: extras
    };
  }

  window.WellbeingHubData.strengths = {
    key: "strengths",
    icon: "🧭",
    pill: "About you",
    keys: Object.keys(STRENGTHS),
    facts: ["⏱️ About 4 minutes", "🙂 No right answers", "🔒 Saved on this device"],
    introTitle: "Let's find what makes you, you",
    introText:
      "Answer 18 quick questions about everyday situations. Pick what feels most like you — there are no trick questions.",
    questions: QUESTIONS,
    makeResults: makeResults
  };
})();
