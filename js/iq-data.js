/* ============================================================
   Wellbeing Hub — IQ Challenge question banks
   Ten real brain teasers per year level, increasing in difficulty.
   ============================================================ */

(function () {
  "use strict";

  window.WellbeingHubData = window.WellbeingHubData || {};

  window.WellbeingHubData.iq = {
    7: [
      { q: "What number comes next? 2, 4, 8, 16, …", options: ["18", "24", "32", "30"], answer: 2, why: "Each number doubles: 2 × 2 = 4, 4 × 2 = 8, 8 × 2 = 16, so next is 32." },
      { q: "Which shape has exactly three sides?", options: ["Square", "Triangle", "Circle", "Pentagon"], answer: 1, why: "A triangle has three sides. A square has four and a pentagon has five." },
      { q: "What comes next? A, C, E, G, …", options: ["H", "I", "J", "K"], answer: 1, why: "The letters skip one each time: A, C, E, G, then I." },
      { q: "Maya is taller than Leo. Leo is taller than Sam. Who is shortest?", options: ["Maya", "Leo", "Sam", "Cannot tell"], answer: 2, why: "Maya > Leo > Sam, so Sam is the shortest of the three." },
      { q: "Which number is the odd one out? 9, 16, 25, 36, 12", options: ["16", "25", "36", "12"], answer: 3, why: "9, 16, 25 and 36 are square numbers (3², 4², 5², 6²). 12 is not." },
      { q: "A rectangle is 4 cm by 3 cm. What is its area?", options: ["7 cm²", "12 cm²", "14 cm²", "24 cm²"], answer: 1, why: "Area = length × width = 4 × 3 = 12 cm²." },
      { q: "Which one does not belong?", options: ["Apple", "Banana", "Carrot", "Orange"], answer: 2, why: "Apple, banana and orange are fruits. A carrot is a vegetable." },
      { q: "A bag has 5 red marbles and 3 blue marbles. How many must you draw (without looking) to be sure of at least one red?", options: ["2", "3", "4", "6"], answer: 2, why: "The worst case is drawing all 3 blue marbles first. The next one must be red, so 4." },
      { q: "What comes next? 1, 1, 2, 3, 5, 8, …", options: ["10", "11", "12", "13"], answer: 3, why: "Each number is the sum of the two before it: 5 + 8 = 13." },
      { q: "Bird is to nest as bee is to…", options: ["Hive", "Web", "Den", "Burrow"], answer: 0, why: "A bird lives in a nest; a bee lives in a hive. A spider makes a web." }
    ],
    8: [
      { q: "What is 15% of 80?", options: ["8", "12", "15", "20"], answer: 1, why: "10% of 80 is 8 and 5% is 4, so 15% is 8 + 4 = 12." },
      { q: "If 3x + 4 = 19, what is x?", options: ["3", "4", "5", "6"], answer: 2, why: "Subtract 4 from both sides: 3x = 15. Divide by 3: x = 5." },
      { q: "What comes next? 3, 6, 12, 24, …", options: ["36", "42", "48", "50"], answer: 2, why: "Each term doubles, so 24 × 2 = 48." },
      { q: "A car travels 90 km in 1.5 hours. What is its average speed?", options: ["50 km/h", "60 km/h", "70 km/h", "75 km/h"], answer: 1, why: "Speed = distance ÷ time = 90 ÷ 1.5 = 60 km/h." },
      { q: "Which fraction is largest?", options: ["2/3", "5/8", "3/4", "7/10"], answer: 2, why: "As decimals: 2/3 ≈ 0.67, 5/8 = 0.625, 3/4 = 0.75, 7/10 = 0.7. Largest is 3/4." },
      { q: "A triangle has angles of 50° and 60°. What is the third angle?", options: ["60°", "70°", "80°", "90°"], answer: 1, why: "Angles in a triangle add to 180°, so 180 − 50 − 60 = 70°." },
      { q: "If a = 4 and b = −3, what is a − b?", options: ["1", "−1", "7", "−7"], answer: 2, why: "Subtracting a negative is adding: 4 − (−3) = 4 + 3 = 7." },
      { q: "What comes next? 1, 4, 9, 16, …", options: ["20", "25", "30", "36"], answer: 1, why: "These are square numbers: 1², 2², 3², 4², so next is 5² = 25." },
      { q: "What is the median of 3, 7, 9, 12, 15?", options: ["7", "9", "10", "12"], answer: 1, why: "The numbers are already in order and there are five of them, so the median is the middle one: 9." },
      { q: "A box has 4 red, 5 blue and 3 green balls. What is the probability of picking red?", options: ["1/4", "1/3", "2/5", "1/2"], answer: 1, why: "There are 12 balls and 4 are red, so P(red) = 4/12 = 1/3." }
    ],
    9: [
      { q: "Solve 2(x − 3) = x + 5. What is x?", options: ["8", "9", "11", "13"], answer: 2, why: "Expand: 2x − 6 = x + 5. Subtract x: x − 6 = 5. Add 6: x = 11." },
      { q: "If y = 2x² − 3, what is y when x = 4?", options: ["13", "26", "29", "35"], answer: 2, why: "x² = 16, so 2 × 16 − 3 = 32 − 3 = 29." },
      { q: "A price of £200 increases by 15%. What is the new price?", options: ["£215", "£220", "£230", "£240"], answer: 2, why: "15% of 200 is 30, so 200 + 30 = £230." },
      { q: "Which decimal is equal to 3/5?", options: ["0.35", "0.5", "0.6", "0.65"], answer: 2, why: "3 ÷ 5 = 0.6, which is also 60%." },
      { q: "What is the gradient of the line through (1, 2) and (4, 8)?", options: ["1", "2", "3", "6"], answer: 1, why: "Gradient = change in y ÷ change in x = (8 − 2) ÷ (4 − 1) = 6 ÷ 3 = 2." },
      { q: "3.2 × 10⁴ equals…", options: ["320", "3,200", "32,000", "320,000"], answer: 2, why: "10⁴ = 10,000, so 3.2 × 10,000 = 32,000." },
      { q: "A right-angled triangle has legs of 9 cm and 12 cm. What is the hypotenuse?", options: ["13 cm", "15 cm", "18 cm", "21 cm"], answer: 1, why: "Pythagoras: 9² + 12² = 81 + 144 = 225, and √225 = 15 cm." },
      { q: "The nth term of a sequence is 3n + 2. What is the 5th term?", options: ["14", "15", "17", "20"], answer: 2, why: "Substitute n = 5: 3 × 5 + 2 = 17." },
      { q: "Simplify (2³ × 2⁴) ÷ 2²", options: ["2³", "2⁴", "2⁵", "2⁶"], answer: 2, why: "Multiply powers by adding indices: 2⁷. Divide by subtracting: 2⁷⁻² = 2⁵." },
      { q: "A bag has 5 red and 3 blue marbles. Two are drawn without replacement. What is P(both red)?", options: ["5/14", "4/14", "5/28", "10/28"], answer: 0, why: "P(first red) = 5/8, then P(second red) = 4/7. 5/8 × 4/7 = 20/56 = 5/14." }
    ]
  };
})();
