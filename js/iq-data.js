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
        { items: ["Pencil", "Ruler", "Rubber", "Spoon"], odd: "Spoon", why: "The others are used for school work." }
      ];
      var set = pick(sets);
      return make("Which one does not belong?", set.odd, set.items.filter(function (item) {
        return item !== set.odd;
      }), set.why, level);
    }

    var numbers;
    var odd;
    var why;
    if (rnd(2)) {
      numbers = [4, 9, 16, 25, 30];
      odd = 30;
      why = "4, 9, 16 and 25 are square numbers. 30 is not.";
    } else {
      numbers = [7, 11, 13, 15, 17];
      odd = 15;
      why = "7, 11, 13 and 17 are prime. 15 = 3 × 5.";
    }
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

  var makers = [arithmetic, sequence, percentage, algebra, logic, oddOne, geometry, probability];
  for (var level = 1; level <= 10; level += 1) {
    for (var i = 0; i < 9; i += 1) {
      add(makers[(i + level) % makers.length](level));
    }
  }

  window.WellbeingHubData.iq = {
    bank: bank,
    maxQuestions: 50
  };
})();
