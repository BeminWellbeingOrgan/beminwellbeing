/* ============================================================
   Wellbeing Hub — adaptive IQ-style question bank

   Questions are tagged with a difficulty level from 1 to 10.
   The IQ game picks nearby levels and moves up or down based on
   answers, up to a maximum of 50 questions.

   This is a game-style estimate, not a clinical IQ test.
   ============================================================ */

(function () {
  "use strict";

  window.WellbeingHubData = window.WellbeingHubData || {};

  function rnd(n) {
    return Math.floor(Math.random() * n);
  }

  function pick(list) {
    return list[rnd(list.length)];
  }

  function shuffle(list) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i -= 1) {
      var j = rnd(i + 1);
      var temp = out[i];
      out[i] = out[j];
      out[j] = temp;
    }
    return out;
  }

  function gcd(a, b) {
    while (b) {
      var temp = a % b;
      a = b;
      b = temp;
    }
    return Math.abs(a) || 1;
  }

  function fraction(numerator, denominator) {
    if (denominator === 1) return String(numerator);
    var divisor = gcd(numerator, denominator);
    return numerator / divisor + "/" + denominator / divisor;
  }

  function make(question, correct, wrongs, why, level) {
    var correctLabel = String(correct);
    var labels = [correctLabel];
    var seen = {};
    seen[correctLabel] = true;

    for (var i = 0; i < wrongs.length && labels.length < 4; i += 1) {
      var label = String(wrongs[i]);
      if (!seen[label]) {
        seen[label] = true;
        labels.push(label);
      }
    }

    var isNumeric = /^-?\d+$/.test(correctLabel);
    var fallback = 1;
    while (labels.length < 4) {
      var extra;
      if (isNumeric) {
        var direction = labels.length % 2 === 0 ? 1 : -1;
        extra = String(Number(correctLabel) + direction * (fallback + 1));
      } else {
        extra = pick(["None of these", "Not sure", "All of these", "Another option"]);
      }
      if (!seen[extra]) {
        seen[extra] = true;
        labels.push(extra);
      }
      fallback += 1;
      if (fallback > 20) break;
    }

    var options = shuffle(labels);
    return {
      q: question,
      options: options,
      answer: options.indexOf(correctLabel),
      why: why,
      level: level
    };
  }

  function numericWrongs(correct, level) {
    var base = Math.max(1, Math.round(Math.abs(correct) * (0.08 + level * 0.012)));
    var offsets = [base, base + 1, base * 2, Math.max(1, base - 1), base + 3, base * 3];
    var out = [];
    for (var i = 0; i < offsets.length; i += 1) {
      var above = correct + offsets[i];
      var below = correct - offsets[i];
      if (above > 0) out.push(above);
      if (below > 0) out.push(below);
    }
    return out;
  }

  function arithmetic(level) {
    var a, b, c, d, expression, correct, why;

    if (level <= 2) {
      a = rnd(8) + 2;
      b = rnd(8) + 2;
      if (rnd(2)) {
        expression = a + " + " + b;
        correct = a + b;
      } else {
        expression = a + " × " + b;
        correct = a * b;
      }
      why = expression + " = " + correct + ".";
    } else if (level <= 4) {
      a = rnd(9) + 3;
      b = rnd(8) + 2;
      c = rnd(9) + 2;
      if (rnd(2)) {
        expression = a + " × " + b + " + " + c;
        correct = a * b + c;
      } else {
        expression = "(" + a + " + " + b + ") × " + c;
        correct = (a + b) * c;
      }
      why = expression + " = " + correct + ".";
    } else if (level <= 6) {
      a = rnd(12) + 4;
      b = rnd(9) + 3;
      c = rnd(8) + 2;
      d = rnd(6) + 2;
      if (rnd(2)) {
        expression = a + " × " + b + " − " + c + " × " + d;
        correct = a * b - c * d;
      } else {
        expression = a + "² + " + b + " × " + c;
        correct = a * a + b * c;
      }
      why = expression + " = " + correct + ".";
    } else if (level <= 8) {
      a = rnd(9) + 2;
      b = rnd(8) + 2;
      c = rnd(9) + 3;
      d = rnd(c - 1) + 1;
      if (rnd(2)) {
        expression = "(" + a + " + " + b + ") × (" + c + " − " + d + ")";
        correct = (a + b) * (c - d);
      } else {
        expression = a + "³ − " + b + "²";
        correct = a * a * a - b * b;
      }
      why = expression + " = " + correct + ".";
    } else {
      a = rnd(7) + 2;
      b = rnd(6) + 2;
      c = rnd(5) + 2;
      expression = a + "³ + " + b + "² − " + c;
      correct = a * a * a + b * b - c;
      why = expression + " = " + correct + ".";
    }

    return make("Work out " + expression + ".", correct, numericWrongs(correct, level), why, level);
  }

  function sequence(level) {
    var terms = [];
    var next;
    var why;
    var i;

    if (level <= 2) {
      if (rnd(2)) {
        var start = rnd(8) + 1;
        var step = rnd(4) + 1;
        for (i = 0; i < 5; i += 1) terms.push(start + i * step);
        next = start + 5 * step;
        why = "The numbers go up by " + step + " each time.";
      } else {
        var first = rnd(4) + 1;
        var multiplier = rnd(2) ? 2 : 3;
        for (i = 0; i < 5; i += 1) terms.push(first * Math.pow(multiplier, i));
        next = first * Math.pow(multiplier, 5);
        why = "Each number is multiplied by " + multiplier + ".";
      }
    } else if (level <= 4) {
      var kind = rnd(3);
      if (kind === 0) {
        var offset = rnd(5) + 1;
        for (i = 1; i <= 5; i += 1) terms.push(i * i + offset);
        next = 36 + offset;
        why = "These are square numbers plus " + offset + ". The next is 6² + " + offset + ".";
      } else if (kind === 1) {
        var x = rnd(3) + 1;
        var y = rnd(3) + 1;
        terms = [x, y, x + y, x + 2 * y, 2 * x + 3 * y];
        next = 3 * x + 5 * y;
        why = "Each number is the sum of the two before it.";
      } else {
        var seed = rnd(8) + 1;
        var addA = rnd(3) + 1;
        var addB = rnd(4) + 2;
        terms = [seed, seed + addA, seed + addA + addB, seed + 2 * addA + addB, seed + 2 * addA + 2 * addB];
        next = seed + 3 * addA + 2 * addB;
        why = "The steps alternate +" + addA + " and +" + addB + ".";
      }
    } else if (level <= 6) {
      if (rnd(2)) {
        var begin = rnd(6) + 1;
        var increase = rnd(3) + 1;
        var current = begin;
        var addition = increase;
        terms.push(begin);
        for (i = 0; i < 4; i += 1) {
          current += addition;
          terms.push(current);
          addition += increase;
        }
        next = current + addition;
        why = "The amount added goes up by " + increase + " each step.";
      } else {
        var base = rnd(4) + 2;
        var mult = rnd(4) + 2;
        var plus = rnd(4) + 1;
        terms.push(base);
        for (i = 0; i < 4; i += 1) terms.push(terms[i] * mult + plus);
        next = terms[4] * mult + plus;
        why = "Each term is the previous term × " + mult + " + " + plus + ".";
      }
    } else if (level <= 8) {
      if (rnd(2)) {
        var k = rnd(6) + 1;
        for (i = 1; i <= 5; i += 1) terms.push(i * i + 3 * i + k);
        next = 36 + 18 + k;
        why = "Use the rule n² + 3n + " + k + ". For n = 6 that is 36 + 18 + " + k + ".";
      } else {
        var initial = rnd(5) + 3;
        var factor = rnd(3) + 2;
        for (i = 0; i < 5; i += 1) terms.push(initial * Math.pow(factor, i));
        next = initial * Math.pow(factor, 5);
        why = "This is a geometric sequence multiplying by " + factor + ".";
      }
    } else {
      var value = rnd(5) + 2;
      terms.push(value);
      for (i = 1; i <= 4; i += 1) terms.push(terms[i - 1] + i * i);
      next = terms[4] + 25;
      why = "Add 1², then 2², then 3², 4² and finally 5².";
    }

    return make(
      "What number comes next? " + terms.join(", ") + ", …",
      next,
      numericWrongs(next, level),
      why,
      level
    );
  }

  function percentage(level) {
    var percent;
    var amount;
    var correct;
    var why;
    var question;

    if (level <= 4) {
      percent = pick([10, 20, 25, 50]);
      amount = (rnd(18) + 2) * 20;
      correct = (percent * amount) / 100;
      question = "What is " + percent + "% of " + amount + "?";
      why = percent + "% of " + amount + " = " + correct + ".";
    } else if (level <= 6) {
      percent = pick([15, 30, 40, 75]);
      amount = (rnd(12) + 2) * 20;
      correct = (percent * amount) / 100;
      question = "What is " + percent + "% of " + amount + "?";
      why = percent + "% of " + amount + " = " + correct + ".";
    } else if (level <= 8) {
      percent = pick([10, 20, 25, 50]);
      amount = (rnd(10) + 2) * 20;
      var increase = rnd(2);
      correct = increase ? amount + (percent * amount) / 100 : amount - (percent * amount) / 100;
      question = "A price of £" + amount + " is " + (increase ? "increased" : "decreased") + " by " + percent + "%. What is the new price?";
      why = (increase ? "Add " : "Subtract ") + (percent * amount) / 100 + " to get £" + correct + ".";
    } else {
      var up = pick([10, 20]);
      var down = pick([10, 20]);
      amount = (rnd(8) + 2) * 100;
      var middle = amount + (up * amount) / 100;
      correct = middle - (down * middle) / 100;
      question = "A price of £" + amount + " goes up " + up + "% and then down " + down + "%. What is the final price?";
      why = "Up " + up + "% gives £" + middle + ", then down " + down + "% gives £" + correct + ".";
    }

    return make(question, correct, numericWrongs(correct, level), why, level);
  }

  function algebra(level) {
    var a;
    var b;
    var c;
    var x;
    var expression;
    var why;

    if (level <= 4) {
      a = rnd(6) + 2;
      x = rnd(9) + 2;
      b = rnd(10) + 1;
      c = a * x + b;
      expression = a + "x + " + b + " = " + c;
      why = "Subtract " + b + ": " + a + "x = " + (c - b) + ". Divide by " + a + ": x = " + x + ".";
    } else if (level <= 6) {
      a = rnd(6) + 2;
      b = rnd(6) + 1;
      x = rnd(8) + 2;
      c = a * (x + b);
      expression = a + "(x + " + b + ") = " + c;
      why = "Divide by " + a + ": x + " + b + " = " + (x + b) + ". Subtract " + b + ": x = " + x + ".";
    } else if (level <= 8) {
      a = rnd(6) + 3;
      var other = rnd(a - 2) + 1;
      b = rnd(9) + 1;
      x = rnd(8) + 2;
      var d = b + (a - other) * x;
      expression = a + "x + " + b + " = " + other + "x + " + d;
      why = "Subtract " + other + "x: " + (a - other) + "x + " + b + " = " + d + ". So " + (a - other) + "x = " + ((a - other) * x) + " and x = " + x + ".";
    } else {
      var rootA = rnd(6) + 1;
      var rootB = rnd(6) + 1;
      if (rootB === rootA) rootB += 1;
      var sum = rootA + rootB;
      var product = rootA * rootB;
      expression = "x² − " + sum + "x + " + product + " = 0";
      x = Math.max(rootA, rootB);
      why = "It factors as (x − " + rootA + ")(x − " + rootB + ") = 0, so x = " + rootA + " or " + rootB + ". The larger answer is " + x + ".";
    }

    return make("Solve " + expression + " What is x?", x, numericWrongs(x, level), why, level);
  }

  function logic(level) {
    var names = shuffle(["Ava", "Ben", "Cleo", "Dev", "Elle", "Finn"]);
    var count = level <= 3 ? 3 : level <= 6 ? 4 : level <= 8 ? 5 : 6;
    var chain = names.slice(0, count);
    var older = rnd(2);
    var relation = older ? "older than" : "taller than";
    var most = older ? "oldest" : "tallest";
    var least = older ? "youngest" : "shortest";
    var lines = [];
    var i;

    for (i = 0; i < count - 1; i += 1) {
      lines.push(chain[i] + " is " + relation + " " + chain[i + 1]);
    }

    var kind = rnd(3);
    var question;
    var correct;
    if (kind === 0) {
      question = "Who is the " + most + "?";
      correct = chain[0];
    } else if (kind === 1) {
      question = "Who is the " + least + "?";
      correct = chain[count - 1];
    } else {
      var younger = older ? "younger" : "shorter";
      question = "Who is " + younger + " than " + chain[0] + " but " + relation + " " + chain[2] + "?";
      correct = chain[1];
    }

    var why = "The order is " + chain.join(" > ") + ".";
    return make(question + " " + lines.join(". ") + ".", correct, chain.filter(function (name) {
      return name !== correct;
    }), why, level);
  }

  function oddOne(level) {
    if (level <= 3) {
      var sets = [
        { items: ["Apple", "Banana", "Carrot", "Orange"], odd: "Carrot", why: "Apple, banana and orange are fruits. A carrot is a vegetable." },
        { items: ["Square", "Triangle", "Circle", "Hexagon"], odd: "Circle", why: "The others have straight sides. A circle does not." },
        { items: ["Dog", "Cat", "Lion", "Rose"], odd: "Rose", why: "The others are animals. A rose is a flower." },
        { items: ["Pencil", "Ruler", "Rubber", "Spoon"], odd: "Spoon", why: "The others are used for school work." },
        { items: ["Red", "Blue", "Green", "Loud"], odd: "Loud", why: "The others are colours. Loud is a sound." },
        { items: ["Car", "Bus", "Train", "Apple"], odd: "Apple", why: "The others are vehicles. An apple is a fruit." },
        { items: ["Summer", "Winter", "Spring", "Monday"], odd: "Monday", why: "The others are seasons. Monday is a day of the week." },
        { items: ["Violin", "Guitar", "Piano", "Drum"], odd: "Drum", why: "The others have strings. A drum is percussion." },
        { items: ["Whale", "Shark", "Dolphin", "Seal"], odd: "Shark", why: "The others are mammals. A shark is a fish." },
        { items: ["Copper", "Iron", "Wood", "Gold"], odd: "Wood", why: "The others are metals. Wood is not." },
        { items: ["Mercury", "Venus", "Moon", "Mars"], odd: "Moon", why: "The others are planets. The Moon is a moon." },
        { items: ["Triangle", "Square", "Rectangle", "Sphere"], odd: "Sphere", why: "The others are flat 2D shapes. A sphere is 3D." },
        { items: ["Swimming", "Running", "Reading", "Cycling"], odd: "Reading", why: "The others are physical activities." },
        { items: ["Tea", "Coffee", "Juice", "Bread"], odd: "Bread", why: "The others are drinks. Bread is food." },
        { items: ["Eagle", "Penguin", "Parrot", "Owl"], odd: "Penguin", why: "The others can fly. Penguins cannot." },
        { items: ["January", "March", "June", "Friday"], odd: "Friday", why: "The others are months. Friday is a day." }
      ];
      var set = pick(sets);
      return make("Which one does not belong?", set.odd, set.items.filter(function (item) {
        return item !== set.odd;
      }), set.why, level);
    }

    var numberSets = [
      { numbers: [4, 9, 16, 25, 30], odd: 30, why: "4, 9, 16 and 25 are square numbers. 30 is not." },
      { numbers: [7, 11, 13, 15, 17], odd: 15, why: "7, 11, 13 and 17 are prime. 15 = 3 × 5." },
      { numbers: [2, 4, 6, 8, 9], odd: 9, why: "The others are even. 9 is odd." },
      { numbers: [5, 10, 15, 20, 24], odd: 24, why: "The others are multiples of 5." },
      { numbers: [1, 4, 9, 16, 20], odd: 20, why: "The others are square numbers." },
      { numbers: [3, 6, 9, 12, 14], odd: 14, why: "The others are multiples of 3." },
      { numbers: [11, 13, 17, 19, 21], odd: 21, why: "The others are prime. 21 = 3 × 7." },
      { numbers: [8, 16, 24, 32, 35], odd: 35, why: "The others are multiples of 8." },
      { numbers: [2, 3, 5, 8, 12], odd: 12, why: "2, 3, 5 and 8 are Fibonacci numbers. 12 is not." },
      { numbers: [10, 20, 30, 40, 45], odd: 45, why: "The others are multiples of 10." },
      { numbers: [6, 10, 14, 18, 21], odd: 21, why: "The others are even numbers." },
      { numbers: [12, 18, 24, 30, 35], odd: 35, why: "The others are multiples of 6." }
    ];

    var set = pick(numberSets);
    var numbers = set.numbers;
    var odd = set.odd;
    var why = set.why;
    if (level >= 7 && rnd(2)) {
      var multiple = pick([3, 4, 6, 7]);
      numbers = [multiple * 2, multiple * 4, multiple * 6, multiple * 10, multiple * 6 + 1];
      odd = multiple * 6 + 1;
      why = "All the others are multiples of " + multiple + ".";
    }
    return make("Which number is the odd one out? " + numbers.join(", ") + ".", odd, numbers.filter(function (number) {
      return number !== odd;
    }), why, level);
  }

  function geometry(level) {
    var question;
    var correct;
    var why;

    if (level <= 3) {
      var width = rnd(8) + 2;
      var height = rnd(8) + 2;
      correct = width * height;
      question = "A rectangle is " + width + " cm by " + height + " cm. What is its area?";
      why = "Area = length × width = " + width + " × " + height + " = " + correct + " cm².";
    } else if (level <= 5) {
      var angleA = rnd(80) + 30;
      var angleB = rnd(60) + 20;
      if (angleA + angleB >= 180) {
        angleA = 60;
        angleB = 50;
      }
      correct = 180 - angleA - angleB;
      question = "A triangle has angles " + angleA + "° and " + angleB + "°. What is the third angle?";
      why = "Angles in a triangle add to 180°, so 180 − " + angleA + " − " + angleB + " = " + correct + "°.";
    } else if (level <= 7) {
      var triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [9, 12, 15], [8, 15, 17]];
      var triple = pick(triples);
      correct = triple[2];
      question = "A right-angled triangle has legs " + triple[0] + " cm and " + triple[1] + " cm. What is the hypotenuse?";
      why = "Pythagoras: " + triple[0] + "² + " + triple[1] + "² = " + correct + "².";
    } else {
      var x1 = rnd(4);
      var dx = rnd(5) + 1;
      var y1 = rnd(8) + 1;
      var gradient = rnd(4) + 1;
      var x2 = x1 + dx;
      var y2 = y1 + gradient * dx;
      correct = gradient;
      question = "What is the gradient of the line through (" + x1 + ", " + y1 + ") and (" + x2 + ", " + y2 + ")?";
      why = "Gradient = change in y ÷ change in x = " + (y2 - y1) + " ÷ " + dx + " = " + gradient + ".";
    }

    return make(question, correct, numericWrongs(correct, level), why, level);
  }

  function probability(level) {
    var red;
    var blue;
    var total;
    var correct;
    var wrongs;
    var question;
    var why;

    if (level <= 5) {
      red = rnd(6) + 1;
      blue = rnd(6) + 1;
      total = red + blue;
      correct = fraction(red, total);
      question = "A bag has " + red + " red and " + blue + " blue balls. What is P(red)?";
      why = "There are " + total + " balls and " + red + " are red, so P(red) = " + correct + ".";
      wrongs = [fraction(blue, total), fraction(red + 1, total + 1), "1/" + total, fraction(blue + 1, total + 1)];
    } else {
      red = rnd(5) + 3;
      blue = rnd(4) + 1;
      total = red + blue;
      correct = fraction(red * (red - 1), total * (total - 1));
      question = "A bag has " + red + " red and " + blue + " blue balls. Two are picked without replacement. What is P(both red)?";
      why = "P(first red) = " + red + "/" + total + ", then P(second red) = " + (red - 1) + "/" + (total - 1) + ". Multiplying gives " + correct + ".";
      wrongs = [fraction(red, total), fraction(red - 1, total), fraction(red * (red - 1), total * total), "1/2"];
    }

    return make(question, correct, wrongs, why, level);
  }

  /* ---------- Extra generated topics ---------- */

  function ratios(level) {
    var a;
    var b;
    var unit;
    var total;
    var correct;
    var question;
    var why;

    if (level <= 4) {
      a = rnd(3) + 1;
      b = rnd(4) + 2;
      unit = rnd(6) + 2;
      total = (a + b) * unit;
      correct = Math.max(a, b) * unit;
      question = "Share £" + total + " in the ratio " + a + ":" + b + ". What is the larger share?";
      why = "There are " + (a + b) + " parts, so one part is £" + unit + ". The larger share is " + Math.max(a, b) + " × £" + unit + " = £" + correct + ".";
    } else if (level <= 7) {
      var people = rnd(5) + 2;
      var cups = rnd(4) + 1;
      var more = people * (rnd(3) + 2);
      correct = cups * (more / people);
      question = "A recipe for " + people + " people needs " + cups + " cups of flour. How many cups are needed for " + more + " people?";
      why = more + " people is " + (more / people) + " times " + people + ", so you need " + cups + " × " + (more / people) + " = " + correct + " cups.";
    } else {
      var scale = pick([100, 200, 500]);
      var cm = rnd(8) + 2;
      correct = (cm * scale) / 100;
      question = "A map uses a scale of 1:" + scale + ". A line on the map is " + cm + " cm long. How many metres is that in real life?";
      why = "Multiply by " + scale + " to get " + (cm * scale) + " cm, then divide by 100 to get " + correct + " m.";
    }

    return make(question, correct, numericWrongs(correct, level), why, level);
  }

  function statistics(level) {
    var list = [];
    var i;
    var count;
    var total = 0;
    var correct;
    var question;
    var why;
    var sorted;

    if (level <= 4) {
      count = 4;
      for (i = 0; i < count; i += 1) {
        var value = rnd(9) + 1;
        list.push(value);
        total += value;
      }
      var adjust = (count - (total % count)) % count;
      list[count - 1] += adjust;
      total += adjust;
      correct = total / count;
      question = "What is the mean of " + list.join(", ") + "?";
      why = "Add the numbers to get " + total + ", then divide by " + count + " to get " + correct + ".";
    } else if (level <= 7) {
      count = 5;
      for (i = 0; i < count; i += 1) list.push(rnd(15) + 1);
      sorted = list.slice().sort(function (a, b) { return a - b; });
      correct = sorted[2];
      question = "What is the median of " + list.join(", ") + "?";
      why = "In order the numbers are " + sorted.join(", ") + ". The middle value is " + correct + ".";
    } else {
      count = 5;
      for (i = 0; i < count; i += 1) list.push(rnd(18) + 1);
      sorted = list.slice().sort(function (a, b) { return a - b; });
      correct = sorted[count - 1] - sorted[0];
      question = "What is the range of " + list.join(", ") + "?";
      why = "The largest is " + sorted[count - 1] + " and the smallest is " + sorted[0] + ", so the range is " + correct + ".";
    }

    return make(question, correct, numericWrongs(correct, level), why, level);
  }

  function timeMoney(level) {
    var correct;
    var question;
    var why;

    if (level <= 4) {
      var priceA = rnd(60) + 15;
      var priceB = rnd(60) + 15;
      correct = 200 - priceA - priceB;
      question = "You buy two snacks for " + priceA + "p and " + priceB + "p. How much change do you get from £2, in pence?";
      why = "£2 is 200p. 200 − " + priceA + " − " + priceB + " = " + correct + "p.";
    } else if (level <= 7) {
      var startHour = rnd(9) + 1;
      var startMin = pick([5, 10, 15, 20, 25, 35, 40, 45, 50]);
      var duration = pick([35, 40, 50, 55, 65, 75, 90]);
      var startTotal = startHour * 60 + startMin;
      var endTotal = startTotal + duration;
      var endHour = Math.floor(endTotal / 60);
      var endMin = endTotal % 60;
      correct = duration;
      question = "A lesson starts at " + startHour + ":" + (startMin < 10 ? "0" + startMin : startMin) +
        " and ends at " + endHour + ":" + (endMin < 10 ? "0" + endMin : endMin) +
        ". How many minutes long is it?";
      why = "The lesson lasts " + duration + " minutes.";
    } else {
      var speed = pick([30, 40, 45, 50, 60, 75]);
      var hours = pick([2, 3, 4, 5]);
      var distance = speed * hours;
      correct = speed;
      question = "A car travels " + distance + " km in " + hours + " hours. What is its average speed in km/h?";
      why = "Speed = distance ÷ time = " + distance + " ÷ " + hours + " = " + correct + " km/h.";
    }

    return make(question, correct, numericWrongs(correct, level), why, level);
  }

  function letters(level) {
    var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    var terms = [];
    var i;
    var correct;
    var question;
    var why;

    if (level <= 4) {
      var start = rnd(10);
      var step = pick([1, 2, 3]);
      for (i = 0; i < 5; i += 1) terms.push(alphabet.charAt(start + i * step));
      correct = alphabet.charAt(start + 5 * step);
      question = "What letter comes next? " + terms.join(", ") + ", …";
      why = "The letters move forward " + step + " place" + (step === 1 ? "" : "s") + " each time, so the next letter is " + correct + ".";
    } else if (level <= 7) {
      var backStart = 25;
      var backStep = pick([2, 3]);
      for (i = 0; i < 5; i += 1) terms.push(alphabet.charAt(backStart - i * backStep));
      correct = alphabet.charAt(backStart - 5 * backStep);
      question = "What letter comes next? " + terms.join(", ") + ", …";
      why = "The letters move back " + backStep + " places each time, so the next letter is " + correct + ".";
    } else {
      var position = rnd(6);
      var add = 1;
      terms.push(alphabet.charAt(position));
      for (i = 1; i < 5; i += 1) {
        position += add;
        terms.push(alphabet.charAt(position));
        add += 1;
      }
      correct = alphabet.charAt(position + add);
      question = "What letter comes next? " + terms.join(", ") + ", …";
      why = "The gaps grow by one each time: +1, +2, +3, +4, then +5. The next letter is " + correct + ".";
    }

    var wrongs = shuffle(alphabet.split("").filter(function (letter) {
      return letter !== correct;
    })).slice(0, 3);
    return make(question, correct, wrongs, why, level);
  }

  function numberFacts(level) {
    var correct;
    var question;
    var why;
    var i;
    var count;
    var a;
    var b;

    if (level <= 4) {
      a = pick([2, 3, 4, 5, 6, 7, 8, 9, 10]);
      correct = a * a;
      question = "What is " + a + "²?";
      why = a + "² means " + a + " × " + a + " = " + correct + ".";
    } else if (level <= 6) {
      a = pick([12, 16, 18, 20, 24, 28, 30]);
      count = 0;
      for (i = 1; i <= a; i += 1) {
        if (a % i === 0) count += 1;
      }
      correct = count;
      question = "How many factors does " + a + " have?";
      why = "The factors of " + a + " are the whole numbers that divide it exactly. There are " + correct + " of them.";
    } else if (level <= 8) {
      a = rnd(6) + 4;
      b = rnd(6) + 4;
      correct = gcd(a, b);
      question = "What is the highest common factor of " + a + " and " + b + "?";
      why = "The highest number that divides both " + a + " and " + b + " is " + correct + ".";
    } else {
      a = rnd(6) + 4;
      b = rnd(6) + 4;
      correct = (a * b) / gcd(a, b);
      question = "What is the lowest common multiple of " + a + " and " + b + "?";
      why = "The smallest number that both " + a + " and " + b + " divide into is " + correct + ".";
    }

    return make(question, correct, numericWrongs(correct, level), why, level);
  }

  /* ---------- Hand-written topic pools ---------- */

  function fromPool(pool, level) {
    var near = pool.filter(function (item) {
      return Math.abs(item.level - level) <= 1;
    });
    if (!near.length) near = pool.slice();
    var item = pick(near);
    return make(item.q, item.correct, item.wrongs, item.why, item.level);
  }

  var GENERAL = [
    { level: 1, q: "Which planet is closest to the Sun?", correct: "Mercury", wrongs: ["Venus", "Earth", "Mars"], why: "Mercury is the closest planet to the Sun." },
    { level: 1, q: "How many legs does a spider have?", correct: "8", wrongs: ["6", "10", "12"], why: "Spiders have eight legs." },
    { level: 1, q: "What is H₂O more commonly called?", correct: "Water", wrongs: ["Salt", "Air", "Sugar"], why: "H₂O is the chemical formula for water." },
    { level: 2, q: "Which animal is known as the fastest land animal?", correct: "Cheetah", wrongs: ["Lion", "Horse", "Ostrich"], why: "Cheetahs can reach about 110 km/h." },
    { level: 2, q: "How many continents are there on Earth?", correct: "7", wrongs: ["5", "6", "8"], why: "There are seven continents." },
    { level: 2, q: "What is the capital city of France?", correct: "Paris", wrongs: ["Lyon", "Rome", "Madrid"], why: "Paris is the capital of France." },
    { level: 2, q: "Which of these is a mammal?", correct: "Dolphin", wrongs: ["Shark", "Octopus", "Penguin"], why: "Dolphins are mammals: they breathe air and feed their young milk." },
    { level: 2, q: "What do plants mainly need for photosynthesis?", correct: "Sunlight", wrongs: ["Darkness", "Salt", "Sand"], why: "Plants use sunlight to make food." },
    { level: 3, q: "How many days are in a leap year?", correct: "366", wrongs: ["365", "364", "367"], why: "A leap year has 366 days." },
    { level: 3, q: "How many sides does a hexagon have?", correct: "6", wrongs: ["5", "7", "8"], why: "A hexagon has six sides." },
    { level: 4, q: "What is the capital of Japan?", correct: "Tokyo", wrongs: ["Kyoto", "Beijing", "Seoul"], why: "Tokyo is the capital of Japan." },
    { level: 4, q: "Which is the largest ocean on Earth?", correct: "Pacific", wrongs: ["Atlantic", "Indian", "Arctic"], why: "The Pacific is the largest ocean." },
    { level: 4, q: "Which gas do plants take in during photosynthesis?", correct: "Carbon dioxide", wrongs: ["Oxygen", "Nitrogen", "Hydrogen"], why: "Plants take in carbon dioxide and release oxygen." },
    { level: 5, q: "What is the chemical symbol for gold?", correct: "Au", wrongs: ["Ag", "Go", "Gd"], why: "Gold uses the symbol Au, from its Latin name aurum." },
    { level: 5, q: "Who wrote the play 'Romeo and Juliet'?", correct: "William Shakespeare", wrongs: ["Charles Dickens", "Jane Austen", "Roald Dahl"], why: "Shakespeare wrote Romeo and Juliet." },
    { level: 5, q: "How many bones are in the adult human body?", correct: "206", wrongs: ["186", "226", "246"], why: "An adult skeleton has 206 bones." },
    { level: 5, q: "At sea level, water boils at what temperature?", correct: "100°C", wrongs: ["90°C", "110°C", "120°C"], why: "Water boils at 100°C at sea level." },
    { level: 5, q: "Which planet is known as the Red Planet?", correct: "Mars", wrongs: ["Venus", "Jupiter", "Mercury"], why: "Iron oxide makes Mars look red." },
    { level: 6, q: "What is the longest river in Africa?", correct: "Nile", wrongs: ["Amazon", "Thames", "Danube"], why: "The Nile is the longest river in Africa." },
    { level: 6, q: "Which of these is a renewable energy source?", correct: "Wind", wrongs: ["Coal", "Oil", "Natural gas"], why: "Wind is renewable; the others are fossil fuels." },
    { level: 6, q: "Which organ pumps blood around the body?", correct: "Heart", wrongs: ["Lungs", "Brain", "Liver"], why: "The heart pumps blood." },
    { level: 6, q: "Which gas is most abundant in Earth's atmosphere?", correct: "Nitrogen", wrongs: ["Oxygen", "Carbon dioxide", "Argon"], why: "About 78% of the atmosphere is nitrogen." },
    { level: 7, q: "What is the capital of Australia?", correct: "Canberra", wrongs: ["Sydney", "Melbourne", "Perth"], why: "Canberra is the capital of Australia." },
    { level: 7, q: "Which is the smallest country in the world?", correct: "Vatican City", wrongs: ["Monaco", "Malta", "Luxembourg"], why: "Vatican City is the smallest country by area." },
    { level: 7, q: "What is the approximate speed of light?", correct: "300,000 km/s", wrongs: ["30,000 km/s", "3,000 km/s", "3,000,000 km/s"], why: "Light travels at about 300,000 km every second." },
    { level: 7, q: "What is the chemical symbol for potassium?", correct: "K", wrongs: ["P", "Po", "Pt"], why: "Potassium uses K, from its Latin name kalium." },
    { level: 8, q: "Which part of the cell is known as the powerhouse?", correct: "Mitochondria", wrongs: ["Nucleus", "Ribosome", "Cell wall"], why: "Mitochondria release energy for the cell." },
    { level: 8, q: "Which layer of Earth is liquid?", correct: "Outer core", wrongs: ["Inner core", "Crust", "Mantle"], why: "The outer core is liquid metal." },
    { level: 8, q: "What is the longest bone in the human body?", correct: "Femur", wrongs: ["Tibia", "Humerus", "Spine"], why: "The femur is the thigh bone and the longest bone." },
    { level: 8, q: "In which year did humans first land on the Moon?", correct: "1969", wrongs: ["1965", "1972", "1959"], why: "Apollo 11 landed on the Moon in 1969." },
    { level: 8, q: "Who painted the Mona Lisa?", correct: "Leonardo da Vinci", wrongs: ["Michelangelo", "Van Gogh", "Picasso"], why: "Leonardo da Vinci painted the Mona Lisa." },
    { level: 9, q: "What does DNA stand for?", correct: "Deoxyribonucleic acid", wrongs: ["Dinucleic acid", "Double nucleic acid", "Deoxyribose acid"], why: "DNA stands for deoxyribonucleic acid." },
    { level: 9, q: "Which ancient civilisation built the pyramids at Giza?", correct: "Egyptians", wrongs: ["Romans", "Greeks", "Aztecs"], why: "The pyramids at Giza were built in ancient Egypt." },
    { level: 9, q: "What is the largest planet in the Solar System?", correct: "Jupiter", wrongs: ["Saturn", "Neptune", "Earth"], why: "Jupiter is the largest planet." },
    { level: 9, q: "Which planet has the Great Red Spot?", correct: "Jupiter", wrongs: ["Mars", "Saturn", "Venus"], why: "The Great Red Spot is a huge storm on Jupiter." }
  ];

  var VOCABULARY = [
    { level: 1, q: "Which word is closest in meaning to 'brave'?", correct: "Courageous", wrongs: ["Careful", "Curious", "Calm"], why: "Courageous means brave." },
    { level: 1, q: "Which word is closest in meaning to 'rapid'?", correct: "Quick", wrongs: ["Slow", "Steady", "Quiet"], why: "Rapid means quick or fast." },
    { level: 1, q: "'Enormous' means…", correct: "Very large", wrongs: ["Very small", "Very fast", "Very cold"], why: "Enormous means extremely large." },
    { level: 2, q: "Which word is a synonym of 'happy'?", correct: "Joyful", wrongs: ["Angry", "Anxious", "Bored"], why: "Joyful is another word for happy." },
    { level: 2, q: "Which word is the opposite of 'ancient'?", correct: "Modern", wrongs: ["Old", "Historic", "Past"], why: "Ancient means very old, so modern is the opposite." },
    { level: 2, q: "Which word is the opposite of 'generous'?", correct: "Selfish", wrongs: ["Kind", "Giving", "Helpful"], why: "Selfish is the opposite of generous." },
    { level: 2, q: "Bird is to nest as bee is to…", correct: "Hive", wrongs: ["Web", "Den", "Burrow"], why: "A bird lives in a nest; a bee lives in a hive." },
    { level: 3, q: "Which word means 'very tired'?", correct: "Exhausted", wrongs: ["Excited", "Energetic", "Curious"], why: "Exhausted means extremely tired." },
    { level: 3, q: "Which word is the opposite of 'victory'?", correct: "Defeat", wrongs: ["Win", "Success", "Triumph"], why: "Defeat is the opposite of victory." },
    { level: 3, q: "Book is to reading as fork is to…", correct: "Eating", wrongs: ["Writing", "Drawing", "Sleeping"], why: "A book is used for reading; a fork is used for eating." },
    { level: 3, q: "Which word is a synonym of 'observe'?", correct: "Notice", wrongs: ["Ignore", "Create", "Hide"], why: "To observe is to notice carefully." },
    { level: 4, q: "Which word means 'to make something better'?", correct: "Improve", wrongs: ["Ignore", "Remove", "Repeat"], why: "Improve means make better." },
    { level: 4, q: "'Cautious' means…", correct: "Careful", wrongs: ["Careless", "Brave", "Loud"], why: "Cautious means careful about danger." },
    { level: 4, q: "'Collaborate' means…", correct: "Work together", wrongs: ["Compete", "Argue", "Rest"], why: "Collaborate means work jointly with others." },
    { level: 4, q: "Hot is to cold as near is to…", correct: "Far", wrongs: ["Close", "Next", "Beside"], why: "Hot and cold are opposites, so the opposite of near is far." },
    { level: 5, q: "Which word is an antonym of 'scarce'?", correct: "Plentiful", wrongs: ["Rare", "Limited", "Tiny"], why: "Scarce means in short supply; plentiful means there is lots." },
    { level: 5, q: "Which word best describes someone who keeps trying?", correct: "Persistent", wrongs: ["Lazy", "Forgetful", "Shy"], why: "Persistent means keeps going." },
    { level: 5, q: "Which word is the opposite of 'expand'?", correct: "Contract", wrongs: ["Grow", "Stretch", "Widen"], why: "Expand means get bigger; contract means get smaller." },
    { level: 5, q: "'Analyse' means…", correct: "Examine closely", wrongs: ["Guess quickly", "Copy exactly", "Forget completely"], why: "To analyse is to examine something in detail." },
    { level: 5, q: "'Potential' means…", correct: "Possible ability", wrongs: ["Certain failure", "Final result", "Loud noise"], why: "Potential is ability that could develop." },
    { level: 6, q: "Which word is a synonym of 'significant'?", correct: "Important", wrongs: ["Tiny", "Silent", "Regular"], why: "Significant means important or notable." },
    { level: 6, q: "'Reluctant' means…", correct: "Unwilling", wrongs: ["Eager", "Certain", "Joyful"], why: "Reluctant means not keen to do something." },
    { level: 6, q: "Which word is the opposite of 'permanent'?", correct: "Temporary", wrongs: ["Forever", "Stable", "Fixed"], why: "Permanent lasts; temporary does not." },
    { level: 6, q: "'Innovative' means…", correct: "New and creative", wrongs: ["Old and broken", "Loud and messy", "Slow and steady"], why: "Innovative means introducing new ideas." },
    { level: 7, q: "'Meticulous' means…", correct: "Very careful", wrongs: ["Very messy", "Very quick", "Very loud"], why: "Meticulous means showing great attention to detail." },
    { level: 7, q: "'Ambiguous' means…", correct: "Unclear", wrongs: ["Obvious", "Colourful", "Simple"], why: "Ambiguous means open to more than one meaning." },
    { level: 7, q: "'Resilient' means…", correct: "Able to recover", wrongs: ["Always sad", "Easily bored", "Very quiet"], why: "Resilient means able to bounce back." },
    { level: 7, q: "Which word is an antonym of 'optimistic'?", correct: "Pessimistic", wrongs: ["Hopeful", "Cheerful", "Positive"], why: "Optimistic is hopeful; pessimistic expects the worst." },
    { level: 8, q: "'Benevolent' means…", correct: "Kind", wrongs: ["Cruel", "Greedy", "Rude"], why: "Benevolent means kind and generous." },
    { level: 8, q: "'Candid' means…", correct: "Honest", wrongs: ["Secretive", "Rude", "Confused"], why: "Candid means truthful and direct." }
  ];

  var SPATIAL = [
    { level: 1, q: "Which shape has no corners?", correct: "Circle", wrongs: ["Square", "Triangle", "Rectangle"], why: "A circle is a smooth curve with no corners." },
    { level: 1, q: "How many sides does a hexagon have?", correct: "6", wrongs: ["5", "7", "8"], why: "A hexagon has six sides." },
    { level: 2, q: "How many faces does a cube have?", correct: "6", wrongs: ["4", "8", "12"], why: "A cube has six square faces." },
    { level: 2, q: "Which shape has five sides?", correct: "Pentagon", wrongs: ["Hexagon", "Octagon", "Triangle"], why: "A pentagon has five sides." },
    { level: 2, q: "If you face north and turn 180°, which direction are you facing?", correct: "South", wrongs: ["East", "West", "North"], why: "A half turn from north points south." },
    { level: 2, q: "How many degrees are in a full turn?", correct: "360", wrongs: ["180", "90", "270"], why: "A full turn is 360°." },
    { level: 2, q: "How many sides does an octagon have?", correct: "8", wrongs: ["6", "7", "10"], why: "An octagon has eight sides." },
    { level: 3, q: "How many edges does a cube have?", correct: "12", wrongs: ["6", "8", "16"], why: "A cube has twelve edges." },
    { level: 3, q: "If you face north and turn 90° clockwise, which direction are you facing?", correct: "East", wrongs: ["West", "South", "North"], why: "Clockwise from north is east." },
    { level: 3, q: "Which 3D shape has a circular base and a single point?", correct: "Cone", wrongs: ["Cylinder", "Sphere", "Cube"], why: "A cone has a circular base and an apex." },
    { level: 3, q: "How many cubes are in a 2 × 2 × 2 stack?", correct: "8", wrongs: ["4", "6", "12"], why: "2 × 2 × 2 = 8 cubes." },
    { level: 4, q: "How many lines of symmetry does a square have?", correct: "4", wrongs: ["1", "2", "8"], why: "A square has four lines of symmetry." },
    { level: 4, q: "How many faces does a square-based pyramid have?", correct: "5", wrongs: ["4", "6", "8"], why: "Four triangular faces plus one square base makes five." },
    { level: 4, q: "How many vertices does a cube have?", correct: "8", wrongs: ["6", "10", "12"], why: "A cube has eight corners." },
    { level: 4, q: "A rectangle is 6 cm by 3 cm. How many 1 cm squares fit inside?", correct: "18", wrongs: ["9", "12", "24"], why: "The area is 6 × 3 = 18 cm², so 18 squares fit." },
    { level: 4, q: "A shape is rotated 90° four times. How many degrees has it turned in total?", correct: "360", wrongs: ["90", "180", "270"], why: "4 × 90° = 360°." },
    { level: 4, q: "If you fold a square piece of paper in half twice, how many layers are there?", correct: "4", wrongs: ["2", "6", "8"], why: "Each fold doubles the layers: 2, then 4." },
    { level: 5, q: "How many faces does a triangular prism have?", correct: "5", wrongs: ["4", "6", "8"], why: "Two triangular ends and three rectangular sides make five faces." },
    { level: 5, q: "Which direction is opposite to north-east?", correct: "South-west", wrongs: ["North-west", "South-east", "East"], why: "The opposite of north-east is south-west." },
    { level: 6, q: "How many vertices does a triangular prism have?", correct: "6", wrongs: ["4", "5", "8"], why: "Each triangular end has three vertices, so 3 + 3 = 6." },
    { level: 5, q: "How many squares are in the net of a cube?", correct: "6", wrongs: ["4", "5", "8"], why: "A cube net is made from six squares." },
    { level: 9, q: "A cube is painted on all faces and cut into 27 smaller cubes. How many small cubes have no paint?", correct: "1", wrongs: ["0", "6", "8"], why: "Only the centre cube is hidden from every face." }
  ];

  var DATA = [
    { level: 2, q: "How many minutes are in three-quarters of an hour?", correct: "45", wrongs: ["30", "40", "50"], why: "Three-quarters of 60 minutes is 45 minutes." },
    { level: 3, q: "How many seconds are in 2 minutes 30 seconds?", correct: "150", wrongs: ["130", "180", "230"], why: "2 minutes is 120 seconds, plus 30 gives 150." },
    { level: 3, q: "What is the mean of 2, 4, 6, 8?", correct: "5", wrongs: ["4", "6", "10"], why: "The total is 20 and 20 ÷ 4 = 5." },
    { level: 3, q: "What is the mean of 10, 20, 30?", correct: "20", wrongs: ["15", "25", "30"], why: "The total is 60 and 60 ÷ 3 = 20." },
    { level: 4, q: "What is the median of 3, 7, 9, 12, 15?", correct: "9", wrongs: ["7", "10", "12"], why: "The middle number in order is 9." },
    { level: 4, q: "What is the mode of 2, 3, 3, 4, 5?", correct: "3", wrongs: ["2", "4", "5"], why: "The mode is the most common value, which is 3." },
    { level: 4, q: "What is the range of 4, 9, 2, 11?", correct: "9", wrongs: ["7", "11", "13"], why: "The largest is 11 and the smallest is 2, so the range is 9." },
    { level: 4, q: "You buy items costing 65p and 80p. What is the change from £2, in pence?", correct: "55", wrongs: ["45", "60", "75"], why: "200 − 65 − 80 = 55p." },
    { level: 4, q: "How many metres are in 2.5 kilometres?", correct: "2500", wrongs: ["250", "25000", "25"], why: "1 km = 1000 m, so 2.5 km = 2500 m." },
    { level: 4, q: "A recipe for 4 people uses 300 g of rice. How much for 8 people?", correct: "600 g", wrongs: ["450 g", "750 g", "900 g"], why: "8 people is double 4, so double 300 g to 600 g." },
    { level: 5, q: "What is the range of 15, 8, 22, 11, 19?", correct: "14", wrongs: ["7", "11", "22"], why: "22 − 8 = 14." },
    { level: 5, q: "What is the mean of 5, 7, 9, 11?", correct: "8", wrongs: ["7", "9", "10"], why: "The total is 32 and 32 ÷ 4 = 8." },
    { level: 5, q: "A train leaves at 09:40 and arrives at 11:25. How long is the journey?", correct: "105 minutes", wrongs: ["85 minutes", "95 minutes", "115 minutes"], why: "From 09:40 to 11:25 is 1 hour 45 minutes, or 105 minutes." },
    { level: 5, q: "A film starts at 7:15pm and lasts 105 minutes. How long is that?", correct: "1 h 45 min", wrongs: ["1 h 30 min", "2 h 5 min", "1 h 15 min"], why: "105 minutes is 60 + 45, so 1 hour 45 minutes." },
    { level: 5, q: "What is the median of 4, 8, 6, 10?", correct: "7", wrongs: ["6", "8", "9"], why: "In order: 4, 6, 8, 10. The middle pair is 6 and 8, so the median is 7." },
    { level: 6, q: "A phone battery is at 40% and charges to 85%. How many percentage points did it gain?", correct: "45", wrongs: ["40", "55", "85"], why: "85 − 40 = 45 percentage points." },
    { level: 6, q: "A car travels 120 km in 2 hours. What is its average speed?", correct: "60 km/h", wrongs: ["40 km/h", "80 km/h", "120 km/h"], why: "120 ÷ 2 = 60 km/h." },
    { level: 6, q: "The mean of five numbers is 8. What is their total?", correct: "40", wrongs: ["13", "32", "45"], why: "Mean × count = 8 × 5 = 40." },
    { level: 7, q: "A jumper costs £40 and is reduced by 25%. What is the new price?", correct: "£30", wrongs: ["£10", "£35", "£32"], why: "25% of £40 is £10, so £40 − £10 = £30." },
    { level: 7, q: "A bag has 3 red, 2 blue and 5 green counters. What fraction are green?", correct: "1/2", wrongs: ["1/5", "2/5", "3/10"], why: "There are 10 counters and 5 are green, so 5/10 = 1/2." }
  ];

  var RIDDLES = [
    { level: 2, q: "What has words but never speaks?", correct: "A book", wrongs: ["A radio", "A person", "A parrot"], why: "A book is full of words but cannot speak." },
    { level: 2, q: "What has keys but cannot open locks?", correct: "A piano", wrongs: ["A map", "A door", "A bag"], why: "A piano has keys you press to make music." },
    { level: 2, q: "What has many teeth but cannot bite?", correct: "A comb", wrongs: ["A saw", "A zipper", "A fork"], why: "A comb has teeth but does not bite." },
    { level: 2, q: "What has a neck but no head?", correct: "A bottle", wrongs: ["A shirt", "A guitar", "A tree"], why: "A bottle has a neck but no head." },
    { level: 2, q: "What runs but never walks?", correct: "A river", wrongs: ["A car", "A dog", "A clock"], why: "A river runs but does not walk." },
    { level: 3, q: "What has hands but cannot clap?", correct: "A clock", wrongs: ["A glove", "A book", "A chair"], why: "A clock has hands that point to the numbers." },
    { level: 3, q: "What has a head and a tail but no body?", correct: "A coin", wrongs: ["A snake", "A kite", "A train"], why: "A coin has heads and tails sides." },
    { level: 3, q: "What has to be broken before you can use it?", correct: "An egg", wrongs: ["A pencil", "A window", "A promise"], why: "You break an egg before cooking it." },
    { level: 3, q: "What has one eye but cannot see?", correct: "A needle", wrongs: ["A potato", "A storm", "A camera"], why: "A needle has an eye for the thread." },
    { level: 4, q: "What gets wetter the more it dries?", correct: "A towel", wrongs: ["A sponge", "A river", "A cloud"], why: "A towel absorbs water as it dries things." },
    { level: 4, q: "What goes up but never comes down?", correct: "Your age", wrongs: ["A balloon", "A rocket", "Smoke"], why: "Your age only goes up." },
    { level: 4, q: "What is full of holes but still holds water?", correct: "A sponge", wrongs: ["A net", "A basket", "A sieve"], why: "A sponge is full of holes yet soaks up water." },
    { level: 4, q: "What can you catch but not throw?", correct: "A cold", wrongs: ["A ball", "A fish", "A smile"], why: "You can catch a cold but cannot throw one." },
    { level: 4, q: "What begins with T, ends with T and has T in it?", correct: "A teapot", wrongs: ["A tent", "A ticket", "A tooth"], why: "Teapot begins and ends with T and contains tea." },
    { level: 5, q: "I have cities but no houses, roads but no cars. What am I?", correct: "A map", wrongs: ["A country", "A street", "A globe"], why: "A map shows cities and roads but has no real houses or cars." },
    { level: 5, q: "How many months have 28 days?", correct: "All 12", wrongs: ["1", "2", "6"], why: "Every month has at least 28 days." },
    { level: 5, q: "What weighs more: 1 kg of feathers or 1 kg of iron?", correct: "The same", wrongs: ["Feathers", "Iron", "Cannot tell"], why: "A kilogram is a kilogram, so they weigh the same." },
    { level: 5, q: "What has four legs but only one foot?", correct: "A bed", wrongs: ["A dog", "A table", "A chair"], why: "A bed has four legs and one foot at the end." },
    { level: 6, q: "A farmer has 17 sheep. All but 9 run away. How many are left?", correct: "9", wrongs: ["8", "17", "0"], why: "All but 9 run away, so 9 remain." },
    { level: 6, q: "If you overtake the person in second place, what place are you in?", correct: "Second", wrongs: ["First", "Third", "Last"], why: "You take the place of the person you overtake." },
    { level: 7, q: "The more you take, the more you leave behind. What are they?", correct: "Footsteps", wrongs: ["Coins", "Photos", "Books"], why: "Every step you take leaves a footprint behind." },
    { level: 7, q: "What has a bottom at the top?", correct: "A leg", wrongs: ["A mug", "A tree", "A hill"], why: "Your leg has a bottom at the top." },
    { level: 8, q: "What comes once in a minute, twice in a moment, but never in a thousand years?", correct: "The letter M", wrongs: ["The letter A", "The number 1", "The letter T"], why: "Minute has one M, moment has two, and thousand years has none." },
    { level: 8, q: "I am always in front of you but cannot be seen. What am I?", correct: "The future", wrongs: ["The past", "Your shadow", "The wind"], why: "The future is always ahead but cannot be seen." }
  ];

  var RATIOS = [
    { level: 3, q: "Share £12 in the ratio 1:2. What is the larger share?", correct: "£8", wrongs: ["£4", "£6", "£9"], why: "There are 3 parts, so one part is £4. The larger share is 2 × £4 = £8." },
    { level: 3, q: "A recipe uses 2 cups of flour for 4 people. How many cups for 8 people?", correct: "4", wrongs: ["2", "6", "8"], why: "8 people is double 4, so use 2 × 2 = 4 cups." },
    { level: 3, q: "If 3 pencils cost 45p, how much do 6 pencils cost?", correct: "90p", wrongs: ["60p", "75p", "135p"], why: "6 pencils is double 3, so 2 × 45p = 90p." },
    { level: 4, q: "There are 15 boys and 10 girls. What is the ratio of boys to girls in simplest form?", correct: "3:2", wrongs: ["2:3", "5:2", "3:5"], why: "Divide both by 5: 15:10 = 3:2." },
    { level: 4, q: "Share £45 in the ratio 2:3. What is the smaller share?", correct: "£18", wrongs: ["£27", "£15", "£20"], why: "There are 5 parts, so one part is £9. The smaller share is 2 × £9 = £18." },
    { level: 5, q: "A map scale is 1:100. A line is 4 cm on the map. How many metres is it in real life?", correct: "4 m", wrongs: ["40 m", "400 m", "0.4 m"], why: "4 cm × 100 = 400 cm = 4 m." },
    { level: 5, q: "A recipe for 6 people needs 300 g of pasta. How much for 9 people?", correct: "450 g", wrongs: ["400 g", "500 g", "600 g"], why: "9 people is 1.5 times 6, so 300 g × 1.5 = 450 g." },
    { level: 5, q: "If 5 pens cost £2, how much do 15 pens cost?", correct: "£6", wrongs: ["£4", "£5", "£10"], why: "15 pens is 3 times 5 pens, so 3 × £2 = £6." },
    { level: 6, q: "You mix paint in the ratio 2 parts blue to 3 parts yellow. If you use 8 parts blue, how many parts yellow?", correct: "12", wrongs: ["10", "15", "16"], why: "8 is 4 times 2, so use 4 × 3 = 12 parts yellow." },
    { level: 6, q: "The ratio of cats to dogs is 4:5. If there are 20 dogs, how many cats?", correct: "16", wrongs: ["15", "20", "25"], why: "20 dogs is 4 times 5, so there are 4 × 4 = 16 cats." },
    { level: 7, q: "A model is built to a scale of 1:50. The model is 6 cm tall. How tall is the real object?", correct: "300 cm", wrongs: ["30 cm", "150 cm", "600 cm"], why: "6 cm × 50 = 300 cm." },
    { level: 7, q: "Two numbers are in the ratio 3:7 and add to 30. What is the larger number?", correct: "21", wrongs: ["9", "18", "24"], why: "There are 10 parts, so one part is 3. The larger number is 7 × 3 = 21." },
    { level: 7, q: "A train travels 150 km in 3 hours. At the same speed, how far in 5 hours?", correct: "250 km", wrongs: ["200 km", "225 km", "300 km"], why: "The speed is 50 km/h, so 5 × 50 = 250 km." },
    { level: 7, q: "The ratio of boys to girls is 3:4. There are 21 boys. How many girls?", correct: "28", wrongs: ["24", "27", "32"], why: "21 boys is 7 times 3, so there are 7 × 4 = 28 girls." },
    { level: 8, q: "A 2.4 m ribbon is cut in the ratio 1:3. How long is the longer piece?", correct: "1.8 m", wrongs: ["1.2 m", "1.6 m", "2.0 m"], why: "There are 4 parts, so one part is 0.6 m. The longer piece is 3 × 0.6 = 1.8 m." },
    { level: 8, q: "If 4 workers build a wall in 6 days, how many days would 8 workers take at the same rate?", correct: "3 days", wrongs: ["2 days", "4 days", "12 days"], why: "Twice as many workers take half the time: 6 ÷ 2 = 3 days." }
  ];

  var REASONING = [
    { level: 2, q: "If today is Tuesday, what day will it be in 3 days?", correct: "Friday", wrongs: ["Thursday", "Saturday", "Monday"], why: "Tuesday + 3 days is Friday." },
    { level: 2, q: "A is taller than B. B is taller than C. Who is shortest?", correct: "C", wrongs: ["A", "B", "Cannot tell"], why: "The order is A > B > C, so C is shortest." },
    { level: 2, q: "Sam is older than Alex. Alex is older than Jo. Who is oldest?", correct: "Sam", wrongs: ["Alex", "Jo", "Cannot tell"], why: "The order is Sam > Alex > Jo." },
    { level: 4, q: "What comes next? 1, 4, 9, 16, 25, …", correct: "36", wrongs: ["30", "32", "49"], why: "These are square numbers, so after 5² comes 6² = 36." },
    { level: 4, q: "If you turn a clock hand from 12 to 3, how many degrees has it turned?", correct: "90", wrongs: ["45", "180", "360"], why: "A quarter turn is 90°." },
    { level: 5, q: "What comes next? 1, 1, 2, 3, 5, 8, …", correct: "13", wrongs: ["11", "12", "15"], why: "Each number is the sum of the previous two, so 5 + 8 = 13." },
    { level: 5, q: "What comes next? 2, 3, 5, 7, 11, …", correct: "13", wrongs: ["12", "14", "15"], why: "These are prime numbers, so the next prime is 13." },
    { level: 6, q: "What comes next? J, F, M, A, M, J, …", correct: "J", wrongs: ["A", "S", "O"], why: "These are the first letters of the months: January, February, March… so July comes next." },
    { level: 6, q: "What comes next? A, D, G, J, …", correct: "M", wrongs: ["K", "L", "N"], why: "The letters move forward three places each time, so J + 3 = M." },
    { level: 6, q: "What comes next? Z, X, V, T, …", correct: "R", wrongs: ["S", "Q", "P"], why: "The letters move back two places each time, so T − 2 = R." },
    { level: 7, q: "If all Bloops are Razzies and all Razzies are Lazzies, are all Bloops Lazzies?", correct: "Yes", wrongs: ["No", "Only some", "Cannot tell"], why: "Every Bloop is a Razzie, and every Razzie is a Lazzie, so every Bloop is a Lazzie." },
    { level: 7, q: "All roses are flowers. Some flowers fade quickly. Which must be true?", correct: "Some roses may fade quickly", wrongs: ["All roses fade quickly", "No roses fade quickly", "All flowers are roses"], why: "We know roses are flowers and some flowers fade quickly, but not which ones." },
    { level: 8, q: "What comes next? O, T, T, F, F, S, S, …", correct: "E", wrongs: ["N", "T", "S"], why: "These are the first letters of one, two, three, four, five, six, seven — so eight (E) comes next." },
    { level: 8, q: "If it rains, the ground gets wet. The ground is wet. What can we say for certain?", correct: "Nothing certain about rain", wrongs: ["It definitely rained", "It definitely did not rain", "It will rain tomorrow"], why: "The ground could be wet for another reason, so we cannot be certain it rained." },
    { level: 9, q: "A bat and a ball cost £1.10 together. The bat costs £1 more than the ball. How much is the ball?", correct: "5p", wrongs: ["10p", "55p", "£1"], why: "If the ball is 5p, the bat is £1.05 and together they make £1.10." },
    { level: 9, q: "If 5 machines make 5 widgets in 5 minutes, how long do 100 machines take to make 100 widgets?", correct: "5 minutes", wrongs: ["100 minutes", "20 minutes", "1 minute"], why: "Each machine makes one widget in 5 minutes, so 100 machines make 100 in the same 5 minutes." },
    { level: 9, q: "You have two coins that add to 30p, and one is not a 20p coin. What are they?", correct: "A 20p and a 10p", wrongs: ["Two 15p coins", "A 25p and a 5p", "A 30p coin"], why: "One coin is a 10p (which is not a 20p), and the other is a 20p." },
    { level: 9, q: "A snail climbs 3 m up a 10 m wall each day and slips 2 m each night. On which day does it reach the top?", correct: "Day 8", wrongs: ["Day 5", "Day 7", "Day 10"], why: "After 7 days it is 7 m up. On day 8 it climbs the final 3 m and reaches the top." }
  ];

  /* Original hand-written questions, now tagged with difficulty levels. */
  var legacy = {
    7: [
      { q: "What number comes next? 2, 4, 8, 16, …", options: ["18", "24", "32", "30"], answer: 2, why: "Each number doubles, so next is 32." },
      { q: "Which shape has exactly three sides?", options: ["Square", "Triangle", "Circle", "Pentagon"], answer: 1, why: "A triangle has three sides." },
      { q: "What comes next? A, C, E, G, …", options: ["H", "I", "J", "K"], answer: 1, why: "The letters skip one each time, then I." },
      { q: "Maya is taller than Leo. Leo is taller than Sam. Who is shortest?", options: ["Maya", "Leo", "Sam", "Cannot tell"], answer: 2, why: "Maya > Leo > Sam, so Sam is shortest." },
      { q: "Which number is odd one out? 9, 16, 25, 36, 12", options: ["16", "25", "36", "12"], answer: 3, why: "9, 16, 25 and 36 are square numbers. 12 is not." },
      { q: "A rectangle is 4 cm by 3 cm. What is its area?", options: ["7 cm²", "12 cm²", "14 cm²", "24 cm²"], answer: 1, why: "Area = 4 × 3 = 12 cm²." },
      { q: "Which one does not belong?", options: ["Apple", "Banana", "Carrot", "Orange"], answer: 2, why: "Apple, banana and orange are fruits." },
      { q: "Bag has 5 red and 3 blue marbles. How many draws to guarantee a red?", options: ["2", "3", "4", "6"], answer: 2, why: "Worst case is 3 blue first, so the 4th must be red." },
      { q: "What comes next? 1, 1, 2, 3, 5, 8, …", options: ["10", "11", "12", "13"], answer: 3, why: "Each number is the sum of the previous two: 13." },
      { q: "Bird is to nest as bee is to…", options: ["Hive", "Web", "Den", "Burrow"], answer: 0, why: "A bird lives in a nest; a bee lives in a hive." }
    ],
    8: [
      { q: "What is 15% of 80?", options: ["8", "12", "15", "20"], answer: 1, why: "10% is 8 and 5% is 4, so 15% is 12." },
      { q: "If 3x + 4 = 19, what is x?", options: ["3", "4", "5", "6"], answer: 2, why: "3x = 15, so x = 5." },
      { q: "What comes next? 3, 6, 12, 24, …", options: ["36", "42", "48", "50"], answer: 2, why: "Each term doubles, so 48." },
      { q: "A car travels 90 km in 1.5 hours. Average speed?", options: ["50 km/h", "60 km/h", "70 km/h", "75 km/h"], answer: 1, why: "90 ÷ 1.5 = 60 km/h." },
      { q: "Which fraction is largest?", options: ["2/3", "5/8", "3/4", "7/10"], answer: 2, why: "3/4 = 0.75, the largest." },
      { q: "Triangle angles 50° and 60°. Third angle?", options: ["60°", "70°", "80°", "90°"], answer: 1, why: "180 − 50 − 60 = 70°." },
      { q: "If a = 4 and b = −3, what is a − b?", options: ["1", "−1", "7", "−7"], answer: 2, why: "4 − (−3) = 7." },
      { q: "What comes next? 1, 4, 9, 16, …", options: ["20", "25", "30", "36"], answer: 1, why: "Square numbers: next is 25." },
      { q: "Median of 3, 7, 9, 12, 15?", options: ["7", "9", "10", "12"], answer: 1, why: "The middle number is 9." },
      { q: "Box: 4 red, 5 blue, 3 green. P(red)?", options: ["1/4", "1/3", "2/5", "1/2"], answer: 1, why: "4 of 12 balls are red, so 1/3." }
    ],
    9: [
      { q: "Solve 2(x − 3) = x + 5. What is x?", options: ["8", "9", "11", "13"], answer: 2, why: "2x − 6 = x + 5, so x = 11." },
      { q: "If y = 2x² − 3, what is y when x = 4?", options: ["13", "26", "29", "35"], answer: 2, why: "2 × 16 − 3 = 29." },
      { q: "£200 increases by 15%. New price?", options: ["£215", "£220", "£230", "£240"], answer: 2, why: "15% of 200 is 30, so £230." },
      { q: "Which decimal equals 3/5?", options: ["0.35", "0.5", "0.6", "0.65"], answer: 2, why: "3 ÷ 5 = 0.6." },
      { q: "Gradient through (1, 2) and (4, 8)?", options: ["1", "2", "3", "6"], answer: 1, why: "6 ÷ 3 = 2." },
      { q: "3.2 × 10⁴ equals…", options: ["320", "3,200", "32,000", "320,000"], answer: 2, why: "3.2 × 10,000 = 32,000." },
      { q: "Right triangle legs 9 and 12. Hypotenuse?", options: ["13 cm", "15 cm", "18 cm", "21 cm"], answer: 1, why: "√(81 + 144) = 15 cm." },
      { q: "nth term 3n + 2. 5th term?", options: ["14", "15", "17", "20"], answer: 2, why: "3 × 5 + 2 = 17." },
      { q: "Simplify (2³ × 2⁴) ÷ 2²", options: ["2³", "2⁴", "2⁵", "2⁶"], answer: 2, why: "2⁷ ÷ 2² = 2⁵." },
      { q: "5 red, 3 blue. Two drawn. P(both red)?", options: ["5/14", "4/14", "5/28", "10/28"], answer: 0, why: "5/8 × 4/7 = 5/14." }
    ]
  };

  var bank = [];
  var seenQuestions = {};

  function add(question) {
    if (!seenQuestions[question.q]) {
      seenQuestions[question.q] = true;
      bank.push(question);
    }
  }

  Object.keys(legacy).forEach(function (year) {
    var level = year === "7" ? 3 : year === "8" ? 6 : 9;
    legacy[year].forEach(function (question) {
      add({
        q: question.q,
        options: question.options,
        answer: question.answer,
        why: question.why,
        level: level
      });
    });
  });

  [GENERAL, VOCABULARY, SPATIAL, DATA, RIDDLES, RATIOS, REASONING].forEach(function (pool) {
    pool.forEach(function (item) {
      add(make(item.q, item.correct, item.wrongs, item.why, item.level));
    });
  });

  var makers = [
    arithmetic,
    sequence,
    percentage,
    algebra,
    logic,
    oddOne,
    geometry,
    probability,
    ratios,
    statistics,
    timeMoney,
    letters,
    numberFacts
  ];
  for (var level = 1; level <= 10; level += 1) {
    for (var i = 0; i < 24; i += 1) {
      add(makers[(i + level) % makers.length](level));
    }
  }

  window.WellbeingHubData.iq = {
    bank: bank,
    maxQuestions: 50
  };
})();
