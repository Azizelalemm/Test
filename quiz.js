// Quiz State Management
let currentQuestionIndex = 0;
let userAnswers = Array(quizData.length).fill(null);
let score = 0;
let isRevealing = false;

// DOM Elements
const welcomeScreen = document.getElementById('welcome-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultsScreen = document.getElementById('results-screen');
const reviewScreen = document.getElementById('review-screen');

const startQuizBtn = document.getElementById('start-quiz-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const submitQuizBtn = document.getElementById('submit-quiz-btn');
const restartQuizBtn = document.getElementById('restart-quiz-btn');
const reviewAnswersBtn = document.getElementById('review-answers-btn');
const backToResultsBtn = document.getElementById('back-to-results-btn');

const questionNumberEl = document.getElementById('question-number');
const questionCategoryEl = document.getElementById('question-category');
const questionTextEl = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const currentQuestionEl = document.getElementById('current-question');
const totalQuestionsEl = document.getElementById('total-questions');
const currentScoreEl = document.getElementById('current-score');
const progressBar = document.getElementById('progress-bar');
const questionDotsContainer = document.getElementById('question-dots');

// Event Listeners
startQuizBtn.addEventListener('click', startQuiz);
prevBtn.addEventListener('click', navigateToPreviousUnanswered);
nextBtn.addEventListener('click', handleNextAction);
submitQuizBtn.addEventListener('click', showResults);
restartQuizBtn.addEventListener('click', restartQuiz);
reviewAnswersBtn.addEventListener('click', showReview);
backToResultsBtn.addEventListener('click', () => showScreen(resultsScreen));

// Initialize
totalQuestionsEl.textContent = quizData.length;

// Functions
function startQuiz() {
    currentQuestionIndex = 0;
    userAnswers = Array(quizData.length).fill(null);
    score = 0;
    currentScoreEl.textContent = '0';
    showScreen(quizScreen);
    generateQuestionDots();
    loadQuestion();
}

function showScreen(screen) {
    [welcomeScreen, quizScreen, resultsScreen, reviewScreen].forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

function generateQuestionDots() {
    questionDotsContainer.innerHTML = '';
    quizData.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = 'question-dot';
        dot.addEventListener('click', () => jumpToQuestion(index));
        questionDotsContainer.appendChild(dot);
    });
}

function loadQuestion() {
    if (isRevealing) return;

    const question = quizData[currentQuestionIndex];

    questionNumberEl.textContent = `Question ${currentQuestionIndex + 1}`;
    questionCategoryEl.textContent = question.category;
    questionTextEl.textContent = question.question;
    currentQuestionEl.textContent = currentQuestionIndex + 1;

    // Update progress
    const progress = ((currentQuestionIndex + 1) / quizData.length) * 100;
    progressBar.style.width = `${progress}%`;

    // Load options
    optionsContainer.innerHTML = '';

    question.options.forEach((option, index) => {
        const optionEl = document.createElement('div');
        optionEl.className = 'option';

        // Show selected option (visual only)
        if (userAnswers[currentQuestionIndex] === index) {
            optionEl.classList.add('selected');
        }

        optionEl.innerHTML = `
            <div class="option-letter">${String.fromCharCode(65 + index)}</div>
            <div class="option-text">${option}</div>
        `;

        optionEl.addEventListener('click', () => selectOption(index));
        optionsContainer.appendChild(optionEl);
    });

    // Navigation buttons state
    updateNavigationButtonsState();

    // Update results button text
    const answeredCount = userAnswers.filter(a => a !== null).length;
    const submitBtnText = submitQuizBtn.querySelector('span');
    if (answeredCount === quizData.length) {
        submitBtnText.textContent = 'Submit & View Results';
    } else {
        submitBtnText.textContent = `View Results (${answeredCount}/${quizData.length} answered)`;
    }

    // Update question dots
    updateQuestionDots();
}

function updateNavigationButtonsState() {
    // Previous button only enabled if there's an unanswered question behind us
    const hasUnansweredBehind = userAnswers.slice(0, currentQuestionIndex).some(a => a === null);
    prevBtn.disabled = !hasUnansweredBehind || isRevealing;

    nextBtn.disabled = isRevealing;
}

function selectOption(index) {
    if (isRevealing) return;

    // Save user choice
    userAnswers[currentQuestionIndex] = index;

    // Update UI selection
    const options = document.querySelectorAll('.option');
    options.forEach((opt, i) => {
        opt.classList.toggle('selected', i === index);
    });

    updateNavigationButtonsState();
}

function handleNextAction() {
    if (isRevealing) return;

    const question = quizData[currentQuestionIndex];
    const userAnswer = userAnswers[currentQuestionIndex];

    if (userAnswer === null) {
        // Just advance if not answered
        navigateQuestion(1);
    } else {
        // Reveal then advance
        revealAnswerAndAdvance(question, userAnswer);
    }
}

function revealAnswerAndAdvance(question, userAnswer) {
    isRevealing = true;
    const options = document.querySelectorAll('.option');

    // Disable clicks during reveal
    options.forEach(opt => opt.style.pointerEvents = 'none');

    // Show correct/incorrect colors
    options.forEach((opt, i) => {
        if (i === question.correct) {
            opt.classList.add('correct');
        } else if (i === userAnswer && userAnswer !== question.correct) {
            opt.classList.add('incorrect');
        }
    });

    // Update score UI for "wow" effect (will be recalculated in final screen)
    updateScoreUI();

    // Wait 1.5s then advance
    setTimeout(() => {
        isRevealing = false;
        navigateQuestion(1);
    }, 1500);
}

function updateScoreUI() {
    let currentScore = 0;
    userAnswers.forEach((ans, idx) => {
        if (ans !== null && ans === quizData[idx].correct) currentScore++;
    });
    currentScoreEl.textContent = currentScore;
}

function navigateQuestion(direction) {
    if (isRevealing) return;

    currentQuestionIndex += direction;
    if (currentQuestionIndex < 0) currentQuestionIndex = 0;
    if (currentQuestionIndex >= quizData.length) currentQuestionIndex = quizData.length - 1;
    loadQuestion();
}

function navigateToPreviousUnanswered() {
    if (isRevealing) return;

    // Find the last unanswered question index before current
    let targetIndex = -1;
    for (let i = currentQuestionIndex - 1; i >= 0; i--) {
        if (userAnswers[i] === null) {
            targetIndex = i;
            break;
        }
    }

    if (targetIndex !== -1) {
        currentQuestionIndex = targetIndex;
        loadQuestion();
    }
}

function jumpToQuestion(index) {
    if (isRevealing) return;
    currentQuestionIndex = index;
    loadQuestion();
}

function updateQuestionDots() {
    const dots = questionDotsContainer.querySelectorAll('.question-dot');
    dots.forEach((dot, index) => {
        dot.classList.remove('answered', 'current');
        if (userAnswers[index] !== null) dot.classList.add('answered');
        if (index === currentQuestionIndex) dot.classList.add('current');
    });
}

function showResults() {
    if (isRevealing) return;

    // Calculate score from all answers
    score = 0;
    quizData.forEach((question, index) => {
        if (userAnswers[index] === question.correct) score++;
    });

    const percentage = Math.round((score / quizData.length) * 100);
    const correctAnswers = score;
    const incorrectAnswers = quizData.length - score;

    // Update results display
    document.getElementById('final-score').textContent = score;
    document.getElementById('correct-answers').textContent = correctAnswers;
    document.getElementById('incorrect-answers').textContent = incorrectAnswers;
    document.getElementById('percentage').textContent = `${percentage}%`;

    // Animate score ring
    const circumference = 2 * Math.PI * 90;
    const offset = circumference - (percentage / 100) * circumference;
    document.getElementById('score-ring-fill').style.strokeDashoffset = offset;

    // Performance message
    let message = '';
    if (percentage >= 90) {
        message = '<strong>Excellent!</strong> 🎉 Outstanding performance! You have a deep understanding of software testing.';
    } else if (percentage >= 75) {
        message = '<strong>Very Good!</strong> 👏 Strong performance! You have good knowledge in this area.';
    } else if (percentage >= 60) {
        message = '<strong>Good!</strong> 👍 Acceptable performance, but there is room for improvement in some topics.';
    } else {
        message = '<strong>Needs Improvement</strong> 📚 We recommend reviewing the study materials and focusing on fundamental concepts.';
    }
    document.getElementById('performance-message').innerHTML = message;

    showScreen(resultsScreen);
}

function showReview() {
    const reviewContainer = document.getElementById('review-container');
    reviewContainer.innerHTML = '';

    quizData.forEach((question, index) => {
        const isCorrect = userAnswers[index] === question.correct;
        const reviewItem = document.createElement('div');
        reviewItem.className = `review-item ${isCorrect ? 'correct' : 'incorrect'}`;

        const userAnswerText = userAnswers[index] !== null ? question.options[userAnswers[index]] : 'Not answered';
        const correctAnswerText = question.options[question.correct];

        reviewItem.innerHTML = `
            <h3>Question ${index + 1} - ${question.category}</h3>
            <p class="review-question">${question.question}</p>
            <div class="review-answer user">
                <strong>Your answer:</strong> ${userAnswerText} ${isCorrect ? '✓' : '✗'}
            </div>
            ${!isCorrect ? `
                <div class="review-answer correct-answer">
                    <strong>Correct answer:</strong> ${correctAnswerText}
                </div>
            ` : ''}
        `;

        reviewContainer.appendChild(reviewItem);
    });

    showScreen(reviewScreen);
}

function restartQuiz() {
    currentQuestionIndex = 0;
    userAnswers = Array(quizData.length).fill(null);
    score = 0;
    currentScoreEl.textContent = '0';
    showScreen(welcomeScreen);
}

// Add SVG gradient for score ring
const svg = document.querySelector('.score-ring');
if (svg) {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    gradient.setAttribute('id', 'scoreGradient');
    gradient.setAttribute('x1', '0%');
    gradient.setAttribute('y1', '0%');
    gradient.setAttribute('x2', '100%');
    gradient.setAttribute('y2', '100%');

    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('stop-color', 'hsl(260, 85%, 60%)');

    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('stop-color', 'hsl(200, 70%, 55%)');

    gradient.appendChild(stop1);
    gradient.appendChild(stop2);
    defs.appendChild(gradient);
    svg.appendChild(defs);
}
