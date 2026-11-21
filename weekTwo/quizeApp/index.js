// =============================================
//   JS ARRAYS QUIZ — JAVASCRIPT
//
//   KEY CONCEPT: Arrays
//   An array stores a LIST of items inside [ ]
//   Each item has a position called an INDEX.
//   Indexes start at 0, not 1.
//
//   Example:
//     let fruits = ["apple", "mango", "banana"];
//     fruits[0]  →  "apple"   (first item)
//     fruits[1]  →  "mango"   (second item)
//     fruits.length  →  3     (how many items)
// =============================================


// -----------------------------------------------
// STEP 1 — Store all quiz questions in an ARRAY
// Each question is an OBJECT inside the array.
// An object uses { } and holds related information.
// -----------------------------------------------

let questions = [
  {
    question: "How do you create an empty array in JavaScript?",
    answers: ["let arr = {}", "let arr = []", "let arr = ()", "let arr = <>"],
    correct: 1   // index 1 → "let arr = []"
  },
  {
    question: "What does this code return?\n\nlet colors = ['red', 'green', 'blue'];\ncolors[0]",
    answers: ["'green'", "'blue'", "'red'", "undefined"],
    correct: 2   // index 2 → "'red'"
  },
  {
    question: "Which method adds a new item to the END of an array?",
    answers: ["push()", "pop()", "shift()", "add()"],
    correct: 0   // index 0 → "push()"
  },
  {
    question: "What is the INDEX of 'banana' in this array?\n\nlet fruits = ['apple', 'mango', 'banana'];",
    answers: ["1", "3", "2", "0"],
    correct: 2   // index 2 → "2"
  },
  {
    question: "How do you find out HOW MANY items are in an array?",
    answers: ["array.size()", "array.count", "array.length", "array.total()"],
    correct: 2   // index 2 → "array.length"
  },
  {
    question: "Which method REMOVES the LAST item from an array?",
    answers: ["push()", "pop()", "shift()", "splice()"],
    correct: 1   // index 1 → "pop()"
  },
  {
    question: "What does 'index' mean in an array?",
    answers: [
      "The total number of items",
      "The name of the array",
      "The position number of an item (starts at 0)",
      "A method that sorts the array"
    ],
    correct: 2
  },
  {
    question: "What will this log to the console?\n\nlet nums = [10, 20, 30];\nconsole.log(nums.length);",
    answers: ["2", "30", "3", "10"],
    correct: 2   // index 2 → "3"
  },
  {
    question: "Which method REMOVES the FIRST item from an array?",
    answers: ["pop()", "unshift()", "shift()", "delete()"],
    correct: 2   // index 2 → "shift()"
  },
  {
    question: "What does the push() method return?",
    answers: [
      "The item that was added",
      "The new length of the array",
      "The first item in the array",
      "true or false"
    ],
    correct: 1   // index 1 → "The new length of the array"
  }
];


// -----------------------------------------------
// STEP 2 — Track the quiz state using variables
// -----------------------------------------------

let currentQuestionIndex = 0;   // Which question we are on (starts at 0)
let score = 0;                   // How many correct answers the user got


// -----------------------------------------------
// STEP 3 — Grab all the HTML elements we need
// document.getElementById("id") finds an element
// by its id="" in the HTML file.
// -----------------------------------------------

let startScreen   = document.getElementById("start-screen");
let quizScreen    = document.getElementById("quiz-screen");
let resultScreen  = document.getElementById("result-screen");

let questionText      = document.getElementById("question-text");
let answersContainer  = document.getElementById("answers-container");
let questionCounter   = document.getElementById("question-counter");
let progressBar       = document.getElementById("progress-bar");
let nextBtn           = document.getElementById("next-btn");

let resultEmoji   = document.getElementById("result-emoji");
let resultTitle   = document.getElementById("result-title");
let resultScore   = document.getElementById("result-score");
let resultMessage = document.getElementById("result-message");

let startBtn   = document.getElementById("start-btn");
let restartBtn = document.getElementById("restart-btn");


// -----------------------------------------------
// STEP 4 — Listen for button clicks
// addEventListener("click", functionName) runs a
// function every time a button is clicked.
// -----------------------------------------------

startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", goToNextQuestion);
restartBtn.addEventListener("click", restartQuiz);


// -----------------------------------------------
// STEP 5 — FUNCTIONS
// A function is a reusable block of code.
// We define it once, then call it whenever needed.
// -----------------------------------------------


// --- Function: Start the quiz ---
function startQuiz() {
  // Reset state values
  currentQuestionIndex = 0;
  score = 0;

  // Switch screens
  startScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  // Show the first question
  showQuestion();
}


// --- Function: Display the current question ---
function showQuestion() {
  // 1. Clear the previous answer buttons
  answersContainer.innerHTML = "";
  nextBtn.classList.add("hidden");

  // 2. Get the current question from the array
  //    questions[currentQuestionIndex] gives us
  //    the object at that position in the array.
  let currentQuestion = questions[currentQuestionIndex];

  // 3. Update the counter text   e.g. "Question 3 of 10"
  questionCounter.textContent =
    "Question " + (currentQuestionIndex + 1) + " of " + questions.length;

  // 4. Update the progress bar width
  //    We calculate what percentage of questions we've done.
  let progressPercent = ((currentQuestionIndex) / questions.length) * 100;
  progressBar.style.width = progressPercent + "%";

  // 5. Show the question text
  questionText.textContent = currentQuestion.question;

  // 6. Loop through the answers array inside the question object
  //    and create a button for each answer.
  //
  //    currentQuestion.answers is an array like:
  //    ["push()", "pop()", "shift()", "add()"]
  //
  //    forEach() loops through every item in the array.
  //    'answer' = the text of each option
  //    'index'  = the position (0, 1, 2, 3)

  currentQuestion.answers.forEach(function(answer, index) {
    // Create a <button> element
    let btn = document.createElement("button");
    btn.textContent = answer;
    btn.classList.add("answer-btn");

    // When this button is clicked, run checkAnswer()
    // and pass the index of this answer
    btn.addEventListener("click", function() {
      checkAnswer(index);
    });

    // Add the button to the page
    answersContainer.appendChild(btn);
  });
}


// --- Function: Check if the clicked answer is correct ---
function checkAnswer(selectedIndex) {
  // Get the current question object from the array
  let currentQuestion = questions[currentQuestionIndex];

  // Get ALL the answer buttons on the page
  //    querySelectorAll returns a list (NodeList) of elements
  let allButtons = document.querySelectorAll(".answer-btn");

  // Disable all buttons so the user can't click again
  allButtons.forEach(function(btn) {
    btn.disabled = true;
  });

  // Did the user pick the right answer?
  if (selectedIndex === currentQuestion.correct) {
    // ✅ Correct! Highlight the button green
    allButtons[selectedIndex].classList.add("correct");
    score = score + 1;   // Add 1 to the score
  } else {
    // ❌ Wrong! Highlight the clicked button red...
    allButtons[selectedIndex].classList.add("wrong");
    // ...and also show which one was correct
    allButtons[currentQuestion.correct].classList.add("correct");
  }

  // Show the "Next" button so the user can continue
  nextBtn.classList.remove("hidden");
}


// --- Function: Move to the next question ---
function goToNextQuestion() {
  currentQuestionIndex = currentQuestionIndex + 1;  // Move forward by 1

  // Have we finished all the questions?
  if (currentQuestionIndex >= questions.length) {
    showResults();   // Yes → show the result screen
  } else {
    showQuestion();  // No  → show the next question
  }
}


// --- Function: Show the final results ---
function showResults() {
  // Switch from quiz screen to result screen
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  // Fill the progress bar to 100%
  progressBar.style.width = "100%";

  // Show the score
  resultScore.textContent = score + " / " + questions.length + " correct";

  // Show a message based on how well they did
  if (score === questions.length) {
    resultEmoji.textContent   = "🏆";
    resultTitle.textContent   = "Perfect Score!";
    resultMessage.textContent = "Amazing! You know your JS Arrays very well!";
  } else if (score >= 7) {
    resultEmoji.textContent   = "🎉";
    resultTitle.textContent   = "Great Job!";
    resultMessage.textContent = "You have a solid understanding of arrays. Keep it up!";
  } else if (score >= 5) {
    resultEmoji.textContent   = "👍";
    resultTitle.textContent   = "Good Effort!";
    resultMessage.textContent = "You're on the right track. Review the concepts and try again!";
  } else {
    resultEmoji.textContent   = "📚";
    resultTitle.textContent   = "Keep Studying!";
    resultMessage.textContent = "Arrays can be tricky at first. Read through the notes and try again!";
  }
}


// --- Function: Restart the whole quiz ---
function restartQuiz() {
  // Hide result screen, show start screen
  resultScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");

  // Reset the progress bar
  progressBar.style.width = "0%";
}
