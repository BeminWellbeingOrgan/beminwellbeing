/* ============================================================
   Wellbeing Hub — quick-play game content
   Emoji Guess, Word Scramble and Would You Rather.
   Short, friendly and safe for Year 7–9.
   ============================================================ */

(function () {
  "use strict";

  window.WellbeingHubMiniData = {
    emoji: [
      { icon: "🌈", answer: "Rainbow", options: ["Rainbow", "Sunset", "Balloon", "Umbrella"] },
      { icon: "🪁", answer: "Kite", options: ["Kite", "Parachute", "Balloon", "Flag"] },
      { icon: "🦋", answer: "Butterfly", options: ["Butterfly", "Moth", "Bee", "Dragonfly"] },
      { icon: "🔑", answer: "Key", options: ["Key", "Lock", "Screw", "Whistle"] },
      { icon: "🧊", answer: "Ice cube", options: ["Ice cube", "Snowball", "Window", "Diamond"] },
      { icon: "🎧", answer: "Headphones", options: ["Headphones", "Microphone", "Glasses", "Camera"] },
      { icon: "🪐", answer: "Planet", options: ["Planet", "Moon", "Comet", "Rocket"] },
      { icon: "🍀", answer: "Clover", options: ["Clover", "Leaf", "Salad", "Flower"] },
      { icon: "🧠", answer: "Brain", options: ["Brain", "Heart", "Cloud", "Walnut"] },
      { icon: "🎨", answer: "Paint palette", options: ["Paint palette", "Painting", "Easel", "Colour wheel"] },
      { icon: "🚀", answer: "Rocket", options: ["Rocket", "Jet", "Kite", "Train"] },
      { icon: "🌊", answer: "Wave", options: ["Wave", "Ocean", "River", "Waterfall"] },
      { icon: "🎂", answer: "Birthday cake", options: ["Birthday cake", "Cupcake", "Pancake", "Pie"] },
      { icon: "🐢", answer: "Tortoise", options: ["Tortoise", "Turtle", "Snail", "Crab"] },
      { icon: "💤", answer: "Sleepy", options: ["Sleepy", "Dreaming", "Tired", "Snoring"] },
      { icon: "🎯", answer: "Bullseye", options: ["Bullseye", "Target", "Dart", "Goal"] },
      { icon: "👀", answer: "Looking", options: ["Looking", "Watching", "Seeing", "Listening"] },
      { icon: "🪄", answer: "Magic wand", options: ["Magic wand", "Broom", "Spoon", "Paintbrush"] },
      { icon: "🌻", answer: "Sunflower", options: ["Sunflower", "Daisy", "Rose", "Tulip"] },
      { icon: "🧩", answer: "Puzzle piece", options: ["Puzzle piece", "Jigsaw", "Block", "Tile"] }
    ],

    scramble: [
      { word: "puzzle", hint: "Something you solve" },
      { word: "kindness", hint: "Being lovely to others" },
      { word: "courage", hint: "Being brave" },
      { word: "galaxy", hint: "A huge group of stars" },
      { word: "rocket", hint: "It launches into space" },
      { word: "garden", hint: "Where plants grow" },
      { word: "friend", hint: "Someone you like spending time with" },
      { word: "melody", hint: "The tune of a song" },
      { word: "adventure", hint: "An exciting experience" },
      { word: "rainbow", hint: "Colours after rain" },
      { word: "captain", hint: "The leader of a team" },
      { word: "jungle", hint: "A hot, leafy forest" },
      { word: "biscuit", hint: "A crunchy snack" },
      { word: "bubble", hint: "It floats and pops" },
      { word: "strength", hint: "Something you are good at" },
      { word: "journey", hint: "A trip you take" }
    ],

    wyr: [
      { a: "Take $1 million in cash", b: "Get a permanent mansion with a butler", tagA: "Big Spender", tagB: "Lounge Legend" },
      { a: "Have a pet dragon", b: "Have a pet dinosaur", tagA: "Fire Fancier", tagB: "Dino Devotee" },
      { a: "Never do homework again", b: "Never do chores again", tagA: "Free Timer", tagB: "Couch Champion" },
      { a: "Be able to fly", b: "Be able to turn invisible", tagA: "Sky Hopper", tagB: "Sneaky Ninja" },
      { a: "Eat only pizza for a year", b: "Eat only ice cream for a year", tagA: "Pizza Person", tagB: "Sundae Soul" },
      { a: "Live on a space station", b: "Live in an underwater base", tagA: "Star Gazer", tagB: "Deep Diver" },
      { a: "Have a robot butler", b: "Have a personal jetpack", tagA: "Lazy Luxury", tagB: "Sky Commuter" },
      { a: "Win every board game", b: "Never lose at rock paper scissors", tagA: "Game Master", tagB: "Lucky Hand" },
      { a: "Be a famous chef", b: "Be a famous video game champion", tagA: "Master Cook", tagB: "High Score Hero" },
      { a: "Make summer last forever", b: "Make winter last forever", tagA: "Sun Worshipper", tagB: "Snow Lover" },
      { a: "Talk to animals", b: "Talk to plants", tagA: "Animal Whisperer", tagB: "Plant Parent" },
      { a: "Run at super speed", b: "Have super strength", tagA: "Speed Demon", tagB: "Strong Stuff" },
      { a: "Free cinema tickets for life", b: "Free concert tickets for life", tagA: "Film Buff", tagB: "Front Row Fan" },
      { a: "Own a private island", b: "Own a private train", tagA: "Island Boss", tagB: "Rail Tycoon" }
    ]
  };
})();
