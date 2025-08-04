const questionEl = document.getElementById('question');
const optionsEl = document.getElementById('options');
const submitBtn = document.getElementById('submitBtn');
const tryAgainBtn = document.getElementById('tryAgainBtn');
const scoreEl = document.getElementById('score');
const progressEl = document.getElementById('progress');

let currentQuestionIndex = 0;
let questions = [];
let score = 0;
let selectedAnswer = null;
let timer;
let timeLeft = 20;
let bestScore = localStorage.getItem('bestScore') || 0;

// Shuffle helper
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

// Fetch questions from API
async function fetchQuestions() {
  try {
    const res = await fetch('https://opentdb.com/api.php?amount=8&type=multiple');
    const data = await res.json();
    questions = data.results.map(q => {
      const answers = [...q.incorrect_answers];
      const correctIndex = Math.floor(Math.random() * (answers.length + 1));
      answers.splice(correctIndex, 0, q.correct_answer);
      return {
        question: q.question,
        answers: shuffle(answers),
        correct: q.correct_answer,
        category: q.category,
        difficulty: q.difficulty
      };
    });
    loadQuestion();
  } catch (error) {
    questionEl.innerHTML = "Failed to load quiz. Please try again.";
    console.error(error);
  }
}

// Load question
function loadQuestion() {
  clearInterval(timer);
  timeLeft = 20;
  startTimer();

  const q = questions[currentQuestionIndex];
  questionEl.innerHTML = `
    <span style="color:#4f7bf9;font-weight:700;">Q${currentQuestionIndex + 1}:</span> 
    ${q.question}
    <div style="font-size:0.9rem;color:#ccc;margin-top:6px;">
      Category: <b>${q.category}</b> | Difficulty: <b>${q.difficulty}</b>
    </div>
    <div id="timer" style="margin-top:6px;font-size:0.95rem;color:#ff7675;">
      ⏱ Time Left: ${timeLeft}s
    </div>
  `;

  optionsEl.innerHTML = '';
  selectedAnswer = null;
  const letters = ['A', 'B', 'C', 'D'];

  q.answers.forEach((answer, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="option-letter">${letters[i]}</span> ${answer}`;
    li.addEventListener('click', () => {
      document.querySelectorAll('.options-list li').forEach(el => el.classList.remove('selected'));
      li.classList.add('selected');
      selectedAnswer = answer;
    });
    optionsEl.appendChild(li);
  });

  progressEl.style.width = `${((currentQuestionIndex) / questions.length) * 100}%`;
}

// Timer
function startTimer() {
  const timerEl = document.getElementById('timer');
  timer = setInterval(() => {
    timeLeft--;
    if (timerEl) timerEl.textContent = `⏱ Time Left: ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      handleTimeout();
    }
  }, 1000);
}

function handleTimeout() {
  markAnswer(null);
  setTimeout(() => {
    moveToNextQuestion();
  }, 1200);
}

// Mark correct/wrong
function markAnswer(selected) {
  const q = questions[currentQuestionIndex];
  const options = document.querySelectorAll('.options-list li');
  options.forEach(li => {
    if (li.textContent.includes(q.correct)) {
      li.style.background = "#2ecc71";
      li.style.color = "#fff";
    }
    if (selected && li.classList.contains('selected') && selected !== q.correct) {
      li.style.background = "#e74c3c";
      li.style.color = "#fff";
    }
    li.classList.add('disabled');
  });
}

// Submit button
submitBtn.addEventListener('click', () => {
  if (!selectedAnswer) return alert('Please select an option!');
  clearInterval(timer);
  if (selectedAnswer === questions[currentQuestionIndex].correct) {
    score++;
  }
  markAnswer(selectedAnswer);
  setTimeout(() => {
    moveToNextQuestion();
  }, 1500);
});

function moveToNextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex < questions.length) {
    loadQuestion();
  } else {
    finishQuiz();
  }
}

// Finish quiz
function finishQuiz() {
  clearInterval(timer);
  questionEl.innerHTML = "🎉 Quiz Completed!";
  optionsEl.innerHTML = '';
  submitBtn.style.display = 'none';
  scoreEl.innerHTML = `Your Score: ${score} / ${questions.length}`;

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('bestScore', bestScore);
    scoreEl.innerHTML += `<br>🏆 New High Score! (${bestScore})`;
  } else {
    scoreEl.innerHTML += `<br>Best Score: ${bestScore}`;
  }

  tryAgainBtn.style.display = 'inline-block';
  progressEl.style.width = '100%';

  createCertificateButton();
}

// Try again button
tryAgainBtn.addEventListener('click', () => {
  currentQuestionIndex = 0;
  score = 0;
  submitBtn.style.display = 'inline-block';
  tryAgainBtn.style.display = 'none';
  scoreEl.innerHTML = '';
  fetchQuestions();
});

// Certificate
function createCertificateButton() {
  const certBtn = document.createElement('button');
  certBtn.textContent = "Download Certificate";
  certBtn.className = "btn";
  certBtn.style.background = "linear-gradient(90deg,#27ae60,#219150)";
  certBtn.style.marginTop = "1rem";
  certBtn.addEventListener('click', downloadCertificate);
  document.querySelector('.quiz-container').appendChild(certBtn);
}

function downloadCertificate() {
  const userName = prompt("Enter your name for the certificate:");
  if (!userName) return alert("Name is required!");
  
  const certWindow = window.open('', 'PRINT', 'height=600,width=800');
  certWindow.document.write(`
    <html><head><title>Certificate</title></head><body>
    <div style="text-align:center;padding:50px;border:5px solid #4f7bf9;">
      <h1 style="color:#4f7bf9;">Certificate of Completion</h1>
      <p style="font-size:20px;">This is to certify that</p>
      <h2>${userName}</h2>
      <p style="font-size:18px;">has successfully completed the Interactive Quiz with a score of</p>
      <h3>${score} / ${questions.length}</h3>
      <p>Date: ${new Date().toLocaleDateString()}</p>
      <p style="margin-top:40px;font-size:16px;">Issued by CODTECH Internship Program</p>
    </div>
    </body></html>
  `);
  certWindow.document.close();
  certWindow.print();
}

// Initialize
fetchQuestions();
