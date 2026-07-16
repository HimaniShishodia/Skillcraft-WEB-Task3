// ===== Quiz Data =====
// type: "single" (radio), "multi" (checkbox), "fill" (text input)
const quizData = [
  {
    type: "single",
    question: "What does HTML stand for?",
    options: ["Hyper Trainer Marking Language", "HyperText Markup Language", "HyperText Marketing Language", "Hyper Text Markup Leveler"],
    answer: "HyperText Markup Language"
  },
  {
    type: "single",
    question: "Which CSS property changes text color?",
    options: ["font-color", "text-color", "color", "background-color"],
    answer: "color"
  },
  {
    type: "multi",
    question: "Which of the following are JavaScript data types? (Select all that apply)",
    options: ["String", "Number", "Boolean", "Class"],
    answer: ["String", "Number", "Boolean"]
  },
  {
    type: "fill",
    question: "Fill in the blank: The CSS property used to make text bold is font-______.",
    answer: "weight"
  },
  {
    type: "single",
    question: "Which HTML tag is used to link a CSS file?",
    options: ["<style>", "<css>", "<link>", "<script>"],
    answer: "<link>"
  },
  {
    type: "multi",
    question: "Which of these are valid JavaScript array methods? (Select all that apply)",
    options: ["push()", "pop()", "append()", "map()"],
    answer: ["push()", "pop()", "map()"]
  },
  {
    type: "fill",
    question: "Fill in the blank: JSON stands for JavaScript Object ______.",
    answer: "Notation"
  },
  {
    type: "single",
    question: "Which method is used to select an element by ID in JavaScript?",
    options: ["querySelector()", "getElementById()", "getElementsByClass()", "selectElement()"],
    answer: "getElementById()"
  },
  {
    type: "multi",
    question: "Which are valid CSS position values? (Select all that apply)",
    options: ["static", "relative", "absolute", "centered"],
    answer: ["static", "relative", "absolute"]
  },
  {
    type: "fill",
    question: "Fill in the blank: The ______ box model includes margin, border, padding, and content.",
    answer: "CSS"
  }
];

// ===== State =====
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = []; // stores { question, userAnswer, correct }
let selectedOptions = []; // for current question

// ===== DOM References =====
const startScreen = document.getElementById('startScreen');
const quizScreen = document.getElementById('quizScreen');
const resultScreen = document.getElementById('resultScreen');

const startBtn = document.getElementById('startBtn');
const submitAnswerBtn = document.getElementById('submitAnswerBtn');
const nextBtn = document.getElementById('nextBtn');
const restartBtn = document.getElementById('restartBtn');

const progressBar = document.getElementById('progressBar');
const questionCounter = document.getElementById('questionCounter');
const questionText = document.getElementById('questionText');
const questionTypeTag = document.getElementById('questionTypeTag');
const optionsContainer = document.getElementById('optionsContainer');
const feedbackMsg = document.getElementById('feedbackMsg');

const scoreValue = document.getElementById('scoreValue');
const scoreMessage = document.getElementById('scoreMessage');
const reviewList = document.getElementById('reviewList');

/**
 * Switches the visible screen (start / quiz / result).
 */
function showScreen(screen) {
  [startScreen, quizScreen, resultScreen].forEach((s) => s.classList.remove('active'));
  screen.classList.add('active');
}

/**
 * Renders the current question and its options based on its type.
 */
function loadQuestion() {
  const q = quizData[currentQuestionIndex];
  selectedOptions = [];

  // Update progress bar and counter
  const progressPercent = ((currentQuestionIndex + 1) / quizData.length) * 100;
  progressBar.style.width = `${progressPercent}%`;
  questionCounter.textContent = `Question ${currentQuestionIndex + 1} of ${quizData.length}`;

  // Update question text and type tag
  questionText.textContent = q.question;
  questionTypeTag.textContent =
    q.type === 'single' ? 'Single Select' : q.type === 'multi' ? 'Multi Select' : 'Fill in the Blank';

  // Reset feedback and buttons
  feedbackMsg.textContent = '';
  feedbackMsg.className = 'feedback-msg';
  submitAnswerBtn.style.display = 'block';
  submitAnswerBtn.disabled = false;
  nextBtn.style.display = 'none';

  optionsContainer.innerHTML = '';

  if (q.type === 'single') {
    q.options.forEach((option) => {
      const optionEl = createOptionElement(option, 'radio', q.type);
      optionsContainer.appendChild(optionEl);
    });
  } else if (q.type === 'multi') {
    q.options.forEach((option) => {
      const optionEl = createOptionElement(option, 'checkbox', q.type);
      optionsContainer.appendChild(optionEl);
    });
  } else if (q.type === 'fill') {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'fill-blank-input';
    input.placeholder = 'Type your answer here...';
    input.id = 'fillBlankInput';
    optionsContainer.appendChild(input);
  }
}

/**
 * Creates a clickable option element (radio or checkbox style).
 */
function createOptionElement(optionText, inputType, questionType) {
  const label = document.createElement('label');
  label.className = 'option-item';

  const input = document.createElement('input');
  input.type = inputType;
  input.name = 'quizOption';
  input.value = optionText;

  input.addEventListener('change', () => {
    if (questionType === 'single') {
      // Deselect all, then select the clicked one
      document.querySelectorAll('.option-item').forEach((el) => el.classList.remove('selected'));
      label.classList.add('selected');
      selectedOptions = [optionText];
    } else {
      // Multi-select toggle
      label.classList.toggle('selected', input.checked);
      if (input.checked) {
        selectedOptions.push(optionText);
      } else {
        selectedOptions = selectedOptions.filter((opt) => opt !== optionText);
      }
    }
  });

  const span = document.createElement('span');
  span.textContent = optionText;

  label.appendChild(input);
  label.appendChild(span);
  return label;
}

/**
 * Checks the user's answer against the correct answer, updates score,
 * and displays visual feedback (correct/incorrect highlighting).
 */
function submitAnswer() {
  const q = quizData[currentQuestionIndex];
  let isCorrect = false;
  let userAnswerDisplay = '';

  if (q.type === 'fill') {
    const input = document.getElementById('fillBlankInput');
    const userValue = input.value.trim();
    userAnswerDisplay = userValue || '(no answer)';
    isCorrect = userValue.toLowerCase() === q.answer.toLowerCase();

    input.classList.add(isCorrect ? 'correct' : 'incorrect');
    input.disabled = true;
  } else if (q.type === 'single') {
    userAnswerDisplay = selectedOptions[0] || '(no answer)';
    isCorrect = selectedOptions[0] === q.answer;
    highlightOptions(q, isCorrect);
  } else if (q.type === 'multi') {
    userAnswerDisplay = selectedOptions.length ? selectedOptions.join(', ') : '(no answer)';
    // Correct only if selected set exactly matches the answer set
    isCorrect =
      selectedOptions.length === q.answer.length &&
      selectedOptions.every((opt) => q.answer.includes(opt));
    highlightOptions(q, isCorrect);
  }

  if (isCorrect) score++;

  // Store for review screen
  userAnswers.push({
    question: q.question,
    userAnswer: userAnswerDisplay,
    correctAnswer: Array.isArray(q.answer) ? q.answer.join(', ') : q.answer,
    isCorrect
  });

  // Show feedback message
  feedbackMsg.textContent = isCorrect ? '✓ Correct!' : `✗ Incorrect. Correct answer: ${Array.isArray(q.answer) ? q.answer.join(', ') : q.answer}`;
  feedbackMsg.classList.add(isCorrect ? 'correct' : 'incorrect');

  // Lock in the answer, show Next button
  submitAnswerBtn.style.display = 'none';
  nextBtn.style.display = 'block';
  disableAllInputs();
}

/**
 * Highlights each option green (correct) or red (incorrect) after submission.
 */
function highlightOptions(q, isCorrect) {
  const optionEls = document.querySelectorAll('.option-item');
  optionEls.forEach((el) => {
    const value = el.querySelector('input').value;
    const isAnswerCorrect = Array.isArray(q.answer) ? q.answer.includes(value) : value === q.answer;

    if (isAnswerCorrect) {
      el.classList.add('correct');
    } else if (selectedOptions.includes(value)) {
      el.classList.add('incorrect');
    }
  });
}

/**
 * Disables all inputs after an answer is submitted to prevent changes.
 */
function disableAllInputs() {
  document.querySelectorAll('.option-item input').forEach((input) => (input.disabled = true));
}

/**
 * Moves to the next question, or shows results if the quiz is complete.
 */
function nextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex < quizData.length) {
    loadQuestion();
  } else {
    showResults();
  }
}

/**
 * Displays the final score and a full review of all answers.
 */
function showResults() {
  showScreen(resultScreen);
  scoreValue.textContent = score;

  const percentage = (score / quizData.length) * 100;
  let message = '';
  if (percentage === 100) message = 'Perfect score! Outstanding work!';
  else if (percentage >= 70) message = 'Great job! You know your stuff.';
  else if (percentage >= 40) message = 'Good effort! Keep practicing.';
  else message = 'Keep learning — you will improve next time!';
  scoreMessage.textContent = message;

  reviewList.innerHTML = '';
  userAnswers.forEach((ans, index) => {
    const li = document.createElement('li');
    li.className = `review-item ${ans.isCorrect ? 'correct-answer' : 'wrong-answer'}`;
    li.innerHTML = `
      <div class="review-q">${index + 1}. ${ans.question}</div>
      <div>Your answer: <span class="your-answer">${ans.userAnswer}</span></div>
      ${!ans.isCorrect ? `<div>Correct answer: <span class="correct-text">${ans.correctAnswer}</span></div>` : ''}
    `;
    reviewList.appendChild(li);
  });
}

/**
 * Resets all state and restarts the quiz from question one.
 */
function restartQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  userAnswers = [];
  selectedOptions = [];
  showScreen(quizScreen);
  loadQuestion();
}

// ===== Event Listeners =====
startBtn.addEventListener('click', () => {
  showScreen(quizScreen);
  loadQuestion();
});

submitAnswerBtn.addEventListener('click', submitAnswer);
nextBtn.addEventListener('click', nextQuestion);
restartBtn.addEventListener('click', restartQuiz);