// Quiz functionality for Operations Management Website

class Quiz {
    constructor(quizData, quizContainer, resultsContainer, submitButton) {
        this.quizData = quizData;
        this.quizContainer = quizContainer;
        this.resultsContainer = resultsContainer;
        this.submitButton = submitButton;
        this.currentSlide = 0;
        this.answers = {};
        this.score = 0;
        this.quizCompleted = false;
        
        this.init();
    }
    
    init() {
        this.buildQuiz();
        this.showSlide(0);
        
        document.getElementById('next-button').addEventListener('click', () => {
            this.showNextSlide();
        });
        
        document.getElementById('prev-button').addEventListener('click', () => {
            this.showPreviousSlide();
        });
        
        this.submitButton.addEventListener('click', () => {
            this.showResults();
        });
    }
    
    buildQuiz() {
        const output = [];
        
        this.quizData.forEach((question, questionIndex) => {
            const answers = [];
            
            for (let option in question.options) {
                answers.push(
                    `<div class="form-check quiz-option">
                        <input type="radio" id="question${questionIndex}option${option}" name="question${questionIndex}" value="${option}" class="form-check-input">
                        <label for="question${questionIndex}option${option}" class="form-check-label">
                            ${question.options[option]}
                        </label>
                    </div>`
                );
            }
            
            output.push(
                `<div class="quiz-slide">
                    <div class="quiz-question">
                        <h5 class="card-title">Question ${questionIndex + 1} of ${this.quizData.length}</h5>
                        <p class="fw-bold">${question.question}</p>
                        <div class="options">${answers.join('')}</div>
                        <button class="btn btn-primary check-answer-btn mt-3" data-question="${questionIndex}">
                            <i class="fas fa-check-circle me-2"></i>Check Answer
                        </button>
                        <div class="answer-feedback mt-3" id="general-feedback-${questionIndex}" style="display: none;"></div>
                    </div>
                </div>`
            );
        });
        
        this.quizContainer.innerHTML = output.join('');
        
        // Add event listeners for check buttons
        document.querySelectorAll('.check-answer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const questionIndex = parseInt(e.currentTarget.dataset.question);
                this.checkAnswer(questionIndex);
            });
        });
    }
    
    showSlide(n) {
        const slides = document.querySelectorAll('.quiz-slide');
        slides[this.currentSlide].classList.remove('active-slide');
        slides[n].classList.add('active-slide');
        this.currentSlide = n;
        
        const prevButton = document.getElementById('prev-button');
        const nextButton = document.getElementById('next-button');
        
        if (this.currentSlide === 0) {
            prevButton.style.display = 'none';
        } else {
            prevButton.style.display = 'inline-block';
        }
        
        if (this.currentSlide === slides.length - 1) {
            nextButton.style.display = 'none';
            this.submitButton.style.display = 'inline-block';
        } else {
            nextButton.style.display = 'inline-block';
            this.submitButton.style.display = 'none';
        }
    }
    
    showNextSlide() {
        this.saveCurrentAnswers();
        this.showSlide(this.currentSlide + 1);
    }
    
    showPreviousSlide() {
        this.saveCurrentAnswers();
        this.showSlide(this.currentSlide - 1);
    }
    
    saveCurrentAnswers() {
        const currentQuestionNumber = this.currentSlide;
        const selectedOption = document.querySelector(`input[name="question${currentQuestionNumber}"]:checked`);
        
        if (selectedOption) {
            this.answers[currentQuestionNumber] = selectedOption.value;
        }
    }
    
    checkAnswer(questionIndex) {
        const selectedOption = document.querySelector(`input[name="question${questionIndex}"]:checked`);
        
        if (!selectedOption) {
            alert('Please select an answer before checking.');
            return;
        }
        
        const userAnswer = selectedOption.value;
        const correctAnswer = this.quizData[questionIndex].correctAnswer;
        const feedbackDiv = document.getElementById(`general-feedback-${questionIndex}`);
        const checkBtn = document.querySelector(`button[data-question="${questionIndex}"]`);
        
        // Save the answer
        this.answers[questionIndex] = userAnswer;
        
        // Disable the check button
        checkBtn.disabled = true;
        checkBtn.classList.remove('btn-primary');
        checkBtn.classList.add('btn-secondary');
        
        // Show feedback
        const isCorrect = userAnswer === correctAnswer;
        const feedbackClass = isCorrect ? 'alert-success' : 'alert-danger';
        const feedbackIcon = isCorrect ? 'fa-check-circle' : 'fa-times-circle';
        const feedbackText = isCorrect ? 'Correct!' : 'Incorrect';
        
        feedbackDiv.className = `alert ${feedbackClass} answer-feedback mt-3`;
        feedbackDiv.style.display = 'block';
        feedbackDiv.innerHTML = `
            <h6><i class="fas ${feedbackIcon} me-2"></i>${feedbackText}</h6>
            <p class="mb-2"><strong>Correct Answer:</strong> ${this.quizData[questionIndex].options[correctAnswer]}</p>
            ${this.quizData[questionIndex].explanation ? `<p class="mb-0"><strong>Explanation:</strong> ${this.quizData[questionIndex].explanation}</p>` : ''}
        `;
        
        // Highlight correct and incorrect answers
        document.querySelectorAll(`input[name="question${questionIndex}"]`).forEach(input => {
            const parent = input.parentElement;
            if (input.value === correctAnswer) {
                parent.classList.add('correct-answer');
            } else if (input.value === userAnswer && userAnswer !== correctAnswer) {
                parent.classList.add('wrong-answer');
            }
        });
    }
    
    showResults() {
        if (this.quizCompleted) return;
        
        this.saveCurrentAnswers();
        
        // Calculate the score
        this.score = 0;
        for (let questionIndex in this.answers) {
            if (this.answers[questionIndex] === this.quizData[questionIndex].correctAnswer) {
                this.score++;
            }
        }
        
        // Mark correct and incorrect answers
        this.quizData.forEach((question, questionIndex) => {
            const selector = `input[name="question${questionIndex}"]`;
            const options = document.querySelectorAll(selector);
            
            options.forEach(option => {
                option.disabled = true;
                const optionParent = option.parentElement;
                
                if (option.value === question.correctAnswer) {
                    optionParent.classList.add('correct-answer');
                    
                    // Add explanation if available
                    if (question.explanation && !optionParent.querySelector('.explanation')) {
                        const explanation = document.createElement('div');
                        explanation.className = 'mt-2 explanation';
                        explanation.innerHTML = `<strong>Explanation:</strong> ${question.explanation}`;
                        optionParent.appendChild(explanation);
                    }
                } else if (option.value === this.answers[questionIndex] && option.value !== question.correctAnswer) {
                    optionParent.classList.add('wrong-answer');
                }
            });
        });
        
        // Show the result
        const scorePercentage = Math.round((this.score / this.quizData.length) * 100);
        let resultClass = 'text-danger';
        if (scorePercentage >= 80) {
            resultClass = 'text-success';
        } else if (scorePercentage >= 60) {
            resultClass = 'text-warning';
        }
        
        this.resultsContainer.innerHTML = `
            <div class="card mb-4">
                <div class="card-body text-center">
                    <h5 class="card-title">Quiz Results</h5>
                    <p class="card-text ${resultClass} fs-4">You scored ${this.score} out of ${this.quizData.length} (${scorePercentage}%)</p>
                    <button class="btn btn-primary" id="restart-quiz">Restart Quiz</button>
                </div>
            </div>
        `;
        
        document.getElementById('restart-quiz').addEventListener('click', () => {
            location.reload();
        });
        
        // Hide navigation buttons
        document.getElementById('prev-button').style.display = 'none';
        document.getElementById('next-button').style.display = 'none';
        this.submitButton.style.display = 'none';
        
        this.quizCompleted = true;
    }
}

// Topic-specific quiz class with individual question checking
class TopicQuiz {
    constructor(quizData, container) {
        this.quizData = quizData;
        this.container = container;
        this.answers = {};
        this.checkedQuestions = new Set();
        this.correctCount = 0;
        
        this.buildQuiz();
    }
    
    buildQuiz() {
        const output = [];
        
        this.quizData.forEach((question, index) => {
            const answers = [];
            
            for (let option in question.options) {
                answers.push(
                    `<div class="form-check quiz-option">
                        <input type="radio" id="topic_q${index}_opt${option}" name="topic_question${index}" value="${option}" class="form-check-input">
                        <label for="topic_q${index}_opt${option}" class="form-check-label">
                            ${question.options[option]}
                        </label>
                    </div>`
                );
            }
            
            output.push(
                `<div class="card mb-4 shadow-sm">
                    <div class="card-body">
                        <h5 class="card-title">Question ${index + 1}</h5>
                        <p class="fw-bold mb-3">${question.question}</p>
                        <div class="options mb-3">${answers.join('')}</div>
                        <button class="btn btn-primary check-answer-btn" data-question="${index}">
                            <i class="fas fa-check-circle me-2"></i>Check Answer
                        </button>
                        <div class="answer-feedback mt-3" id="feedback-${index}" style="display: none;"></div>
                    </div>
                </div>`
            );
        });
        
        this.container.innerHTML = output.join('');
        
        // Add event listeners for check buttons
        document.querySelectorAll('.check-answer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const questionIndex = parseInt(e.currentTarget.dataset.question);
                this.checkAnswer(questionIndex);
            });
        });
    }
    
    checkAnswer(questionIndex) {
        const selectedOption = document.querySelector(`input[name="topic_question${questionIndex}"]:checked`);
        
        if (!selectedOption) {
            alert('Please select an answer before checking.');
            return;
        }
        
        const userAnswer = selectedOption.value;
        const correctAnswer = this.quizData[questionIndex].correctAnswer;
        const feedbackDiv = document.getElementById(`feedback-${questionIndex}`);
        const checkBtn = document.querySelector(`button[data-question="${questionIndex}"]`);
        
        // Disable all options for this question
        document.querySelectorAll(`input[name="topic_question${questionIndex}"]`).forEach(input => {
            input.disabled = true;
        });
        
        // Disable the check button
        checkBtn.disabled = true;
        checkBtn.classList.remove('btn-primary');
        checkBtn.classList.add('btn-secondary');
        
        // Update count if this is first time checking
        if (!this.checkedQuestions.has(questionIndex)) {
            this.checkedQuestions.add(questionIndex);
            if (userAnswer === correctAnswer) {
                this.correctCount++;
            }
        }
        
        // Show feedback
        const isCorrect = userAnswer === correctAnswer;
        const feedbackClass = isCorrect ? 'alert-success' : 'alert-danger';
        const feedbackIcon = isCorrect ? 'fa-check-circle' : 'fa-times-circle';
        const feedbackText = isCorrect ? 'Correct!' : 'Incorrect';
        
        feedbackDiv.className = `alert ${feedbackClass} answer-feedback mt-3`;
        feedbackDiv.style.display = 'block';
        feedbackDiv.innerHTML = `
            <h6><i class="fas ${feedbackIcon} me-2"></i>${feedbackText}</h6>
            <p class="mb-2"><strong>Correct Answer:</strong> ${this.quizData[questionIndex].options[correctAnswer]}</p>
            <p class="mb-0"><strong>Explanation:</strong> ${this.quizData[questionIndex].explanation}</p>
        `;
        
        // Highlight correct and incorrect answers
        document.querySelectorAll(`input[name="topic_question${questionIndex}"]`).forEach(input => {
            const parent = input.parentElement;
            if (input.value === correctAnswer) {
                parent.classList.add('correct-answer');
            } else if (input.value === userAnswer && userAnswer !== correctAnswer) {
                parent.classList.add('wrong-answer');
            }
        });
        
        // Update summary
        this.updateSummary();
    }
    
    updateSummary() {
        const summaryDiv = document.getElementById('topic-quiz-summary');
        const totalQuestions = this.quizData.length;
        const checkedCount = this.checkedQuestions.size;
        const percentage = checkedCount > 0 ? Math.round((this.correctCount / checkedCount) * 100) : 0;
        
        if (checkedCount > 0) {
            let resultClass = 'text-danger';
            if (percentage >= 80) {
                resultClass = 'text-success';
            } else if (percentage >= 60) {
                resultClass = 'text-warning';
            }
            
            summaryDiv.innerHTML = `
                <div class="card">
                    <div class="card-body text-center">
                        <h5 class="card-title">Your Progress</h5>
                        <p class="mb-2">Questions Answered: ${checkedCount} / ${totalQuestions}</p>
                        <p class="mb-2">Correct Answers: <span class="${resultClass} fw-bold">${this.correctCount} / ${checkedCount} (${percentage}%)</span></p>
                        ${checkedCount === totalQuestions ? '<p class="text-success fw-bold"><i class="fas fa-trophy me-2"></i>Quiz Complete!</p>' : ''}
                    </div>
                </div>
            `;
        }
    }
}

// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", function() {
    // General Quiz Initialization
    const quizContainer = document.getElementById('quiz-container');
    const resultsContainer = document.getElementById('quiz-results');
    const submitButton = document.getElementById('submit-button');
    
    if (quizContainer && resultsContainer && submitButton) {
        // General quiz page - combine all quiz data
        const quizData = [...operationsStrategyQuizData, ...gameTheoryQuizData, 
                    ...demandForecastingQuizData, ...serviceOperationsQuizData, 
                    ...processDesignQuizData, ...processFlowQuizData,
                    ...inventoryManagementQuizData, ...projectManagementQuizData];
        // Shuffle questions for variety
        const shuffledQuizData = shuffleArray(quizData).slice(0, 15);
        
        if (shuffledQuizData.length > 0) {
            const quiz = new Quiz(shuffledQuizData, quizContainer, resultsContainer, submitButton);
        }
    }
    
    // Topic-Specific Quiz Initialization
    const topicSelector = document.getElementById('topic-selector');
    if (topicSelector) {
        topicSelector.addEventListener('change', function() {
            const selectedTopic = this.value;
            const topicQuizContainer = document.getElementById('topic-quiz-container');
            const topicQuizContent = document.getElementById('topic-quiz-content');
            const topicQuizPlaceholder = document.getElementById('topic-quiz-placeholder');
            const topicQuizSummary = document.getElementById('topic-quiz-summary');
            
            if (selectedTopic) {
                topicQuizPlaceholder.style.display = 'none';
                topicQuizContainer.style.display = 'block';
                topicQuizSummary.innerHTML = '';
                
                let quizData = [];
                switch(selectedTopic) {
                    case 'operations_strategy':
                        quizData = operationsStrategyQuizData;
                        break;
                    case 'game_theory':
                        quizData = gameTheoryQuizData;
                        break;
                    case 'demand_forecasting':
                        quizData = demandForecastingQuizData;
                        break;
                    case 'service_operations':
                        quizData = serviceOperationsQuizData;
                        break;
                    case 'process_design':
                        quizData = processDesignQuizData;
                        break;
                    case 'process_flow':
                        quizData = processFlowQuizData;
                        break;
                    case 'inventory_management':
                        quizData = inventoryManagementQuizData;
                        break;
                    case 'project_management':
                        quizData = projectManagementQuizData;
                        break;
                }
                
                if (quizData.length > 0) {
                    new TopicQuiz(quizData, topicQuizContent);
                }
            } else {
                topicQuizPlaceholder.style.display = 'block';
                topicQuizContainer.style.display = 'none';
            }
        });
    }
});

// Quiz data for Operations Strategy (Expanded to 10 questions)
const operationsStrategyQuizData = [
    {
        question: "Which of the following is NOT part of the Triple Bottom Line theory?",
        options: {
            a: "Planet",
            b: "People",
            c: "Profit",
            d: "Productivity"
        },
        correctAnswer: "d",
        explanation: "The Triple Bottom Line theory expands business success metrics to include contributions to environmental health (planet), social well-being (people), and the economy (profit)."
    },
    {
        question: "What is Operations Management primarily responsible for?",
        options: {
            a: "Managing employee relationships",
            b: "Creating value by transforming inputs into outputs",
            c: "Marketing products to customers",
            d: "Financial planning and budgeting"
        },
        correctAnswer: "b",
        explanation: "Operations Management is the set of activities that creates value in the form of goods and services by transforming inputs into outputs."
    },
    {
        question: "Which of the following is NOT one of the key operations performance objectives?",
        options: {
            a: "Cost",
            b: "Innovation",
            c: "Speed",
            d: "Dependability"
        },
        correctAnswer: "b",
        explanation: "The five key operations performance objectives are Cost, Quality, Speed, Dependability, and Flexibility."
    },
    {
        question: "What does the 'Quality' performance objective focus on?",
        options: {
            a: "Doing things fast",
            b: "Doing things right and error-free",
            c: "Doing things at low cost",
            d: "Doing things on time"
        },
        correctAnswer: "b",
        explanation: "Quality as a performance objective means doing things right, providing error-free goods and services that meet specifications."
    },
    {
        question: "Which performance objective relates to the ability to change operations?",
        options: {
            a: "Speed",
            b: "Dependability",
            c: "Flexibility",
            d: "Cost"
        },
        correctAnswer: "c",
        explanation: "Flexibility is the ability to change the operation, including changing what is done, how it is done, or when it is done."
    },
    {
        question: "What is the primary goal of supply chain management?",
        options: {
            a: "To minimize costs only",
            b: "To coordinate the flow of materials, information, and finances across the supply chain",
            c: "To eliminate all suppliers",
            d: "To maximize inventory levels"
        },
        correctAnswer: "b",
        explanation: "Supply chain management aims to coordinate the flow of materials, information, and finances as they move from supplier to manufacturer to wholesaler to retailer to consumer."
    },
    {
        question: "Which of the following is an example of 'Dependability' as a performance objective?",
        options: {
            a: "Delivering products on time as promised",
            b: "Offering customized products",
            c: "Reducing manufacturing costs",
            d: "Producing defect-free products"
        },
        correctAnswer: "a",
        explanation: "Dependability means doing things on time, keeping delivery promises, and being reliable in timing."
    },
    {
        question: "In operations strategy, what does 'Speed' refer to?",
        options: {
            a: "The quality of products",
            b: "The time between customer request and delivery",
            c: "The cost of production",
            d: "The flexibility of operations"
        },
        correctAnswer: "b",
        explanation: "Speed refers to the time between a customer's request for a product or service and receiving it - the total throughput time."
    },
    {
        question: "What is a competitive advantage in operations management?",
        options: {
            a: "Having the most employees",
            b: "Having capabilities that allow an organization to outperform competitors",
            c: "Having the largest factory",
            d: "Having the most suppliers"
        },
        correctAnswer: "b",
        explanation: "Competitive advantage refers to capabilities that allow an organization to differentiate itself from competitors and outperform them."
    },
    {
        question: "Which operations performance objective directly affects customer satisfaction by ensuring promises are kept?",
        options: {
            a: "Cost",
            b: "Quality",
            c: "Dependability",
            d: "Flexibility"
        },
        correctAnswer: "c",
        explanation: "Dependability ensures that operations are reliable and promises to customers are kept, directly affecting customer trust and satisfaction."
    }
];

// Quiz data for Game Theory (Expanded to 10 questions)
const gameTheoryQuizData = [
    {
        question: "In Game Theory, what is a Nash Equilibrium?",
        options: {
            a: "A state where all players receive equal payoffs",
            b: "A state where no player can improve their payoff by unilaterally changing their strategy",
            c: "A state where one player dominates all others",
            d: "A state where cooperation leads to the best outcome for all players"
        },
        correctAnswer: "b",
        explanation: "Nash Equilibrium is a state in which no player can improve their payoff by unilaterally changing their strategy, given the strategies chosen by others."
    },
    {
        question: "What is a dominant strategy in Game Theory?",
        options: {
            a: "A strategy that always leads to the highest payoff",
            b: "A strategy used by the most powerful player",
            c: "The best response to all possible strategies, independent of the opponent's action",
            d: "A strategy that involves cooperation between players"
        },
        correctAnswer: "c",
        explanation: "A dominant strategy is the best response to all possible strategies independent of the opponent's action."
    },
    {
        question: "In the Stackelberg Model, what advantage does the first mover have?",
        options: {
            a: "They can react to competitors' strategies",
            b: "They can set benchmarks or disrupt the market",
            c: "They avoid all competition",
            d: "They have perfect information about all players' strategies"
        },
        correctAnswer: "b",
        explanation: "The Stackelberg Model is used to understand how businesses might behave when one company has the advantage of moving first. This first-mover advantage can allow them to disrupt the market or set benchmarks."
    },
    {
        question: "What is the Prisoner's Dilemma an example of?",
        options: {
            a: "A zero-sum game",
            b: "A game where cooperation would benefit both players, but self-interest leads to a worse outcome",
            c: "A game with perfect information",
            d: "A sequential game"
        },
        correctAnswer: "b",
        explanation: "The Prisoner's Dilemma demonstrates how two rational individuals might not cooperate even when cooperation would lead to better outcomes for both."
    },
    {
        question: "In the Cournot Model, what do firms compete on?",
        options: {
            a: "Price",
            b: "Quality",
            c: "Quantity of output",
            d: "Marketing budget"
        },
        correctAnswer: "c",
        explanation: "In the Cournot Model, firms compete by simultaneously choosing quantities to produce, and the market price is determined by total quantity."
    },
    {
        question: "What is a zero-sum game?",
        options: {
            a: "A game where all players lose",
            b: "A game where one player's gain equals another player's loss",
            c: "A game where everyone wins equally",
            d: "A game with no winners"
        },
        correctAnswer: "b",
        explanation: "A zero-sum game is one in which one player's gain is exactly balanced by another player's loss, so the total payoff sums to zero."
    },
    {
        question: "In the Bertrand Model, firms compete primarily on:",
        options: {
            a: "Quantity",
            b: "Price",
            c: "Location",
            d: "Advertising"
        },
        correctAnswer: "b",
        explanation: "In the Bertrand Model, firms compete by simultaneously setting prices, and customers buy from the firm with the lowest price."
    },
    {
        question: "What characterizes a pure strategy in game theory?",
        options: {
            a: "A probabilistic choice among actions",
            b: "A deterministic plan of action",
            c: "Always cooperating with opponents",
            d: "Random decision making"
        },
        correctAnswer: "b",
        explanation: "A pure strategy is a deterministic plan that specifies which action to take in every possible situation."
    },
    {
        question: "What is the key feature of a sequential game?",
        options: {
            a: "Players move simultaneously",
            b: "Players move one after another and can observe previous moves",
            c: "All players have the same information",
            d: "There is no Nash Equilibrium"
        },
        correctAnswer: "b",
        explanation: "In sequential games, players make decisions one after another, and later players can observe the actions of earlier players before making their decisions."
    },
    {
        question: "What does a mixed strategy involve?",
        options: {
            a: "Always choosing the same action",
            b: "Randomly choosing among available actions according to specific probabilities",
            c: "Cooperating half the time",
            d: "Copying the opponent's previous move"
        },
        correctAnswer: "b",
        explanation: "A mixed strategy involves probabilistically choosing among available pure strategies according to specific probabilities."
    }
];

// Quiz data for Demand Forecasting (Expanded to 10 questions)
const demandForecastingQuizData = [
    {
        question: "Which of the following is NOT a component of time series analysis?",
        options: {
            a: "Level",
            b: "Trend",
            c: "Variability",
            d: "Seasonality"
        },
        correctAnswer: "c",
        explanation: "Time series analysis involves decomposing historical data into components: Level (average), Trend (upward or downward), Seasonality (cyclical pattern), and Noise (random variation)."
    },
    {
        question: "In Simple Exponential Smoothing (SES), what does a larger alpha value mean?",
        options: {
            a: "The model focuses more on recent observations",
            b: "The model focuses more on historical observations",
            c: "The forecast will be more accurate",
            d: "The forecast will have less seasonality"
        },
        correctAnswer: "a",
        explanation: "In Exponential Smoothing (SES), larger alpha values mean the model focuses more on recent observations, while smaller values mean more history is considered."
    },
    {
        question: "Which forecast error measurement cannot be used if historical data contains zeros?",
        options: {
            a: "Mean Absolute Error (MAE)",
            b: "Mean Squared Error (MSE)",
            c: "Mean Absolute Percentage Error (MAPE)",
            d: "All of the above can be used with zeros"
        },
        correctAnswer: "c",
        explanation: "A key remark about MAPE is that if historical data contains zeros (i.e., no demand for some days), the MAPE cannot be used because it involves division by the actual value."
    },
    {
        question: "What is the Naive forecasting method?",
        options: {
            a: "Using complex statistical models",
            b: "Using the most recent observation as the forecast for the next period",
            c: "Averaging all historical data",
            d: "Using expert judgment"
        },
        correctAnswer: "b",
        explanation: "The Naive method is the simplest forecasting method where the forecast for the next period equals the actual value from the most recent period."
    },
    {
        question: "In a Simple Moving Average (SMA), what happens when you increase the number of periods (n)?",
        options: {
            a: "The forecast becomes more responsive to recent changes",
            b: "The forecast becomes smoother and less responsive to recent changes",
            c: "The forecast accuracy always improves",
            d: "The forecast becomes identical to the naive method"
        },
        correctAnswer: "b",
        explanation: "Increasing the number of periods in SMA makes the forecast smoother and less responsive to recent fluctuations, as it averages over more historical data."
    },
    {
        question: "What does 'seasonality' in time series refer to?",
        options: {
            a: "Random variations in data",
            b: "Long-term upward or downward movement",
            c: "Regular patterns that repeat at fixed intervals",
            d: "Unexpected spikes in demand"
        },
        correctAnswer: "c",
        explanation: "Seasonality refers to regular patterns in data that repeat at fixed intervals, such as increased sales during holidays or seasonal products."
    },
    {
        question: "What is the key advantage of Weighted Moving Average (WMA) over Simple Moving Average?",
        options: {
            a: "It's simpler to calculate",
            b: "It allows different weights to be assigned to different periods",
            c: "It always produces more accurate forecasts",
            d: "It requires less historical data"
        },
        correctAnswer: "b",
        explanation: "WMA allows you to assign different weights to different time periods, typically giving more weight to recent observations."
    },
    {
        question: "What does a 'trend' component represent in time series analysis?",
        options: {
            a: "Random fluctuations",
            b: "Seasonal patterns",
            c: "Long-term upward or downward movement in data",
            d: "Short-term spikes"
        },
        correctAnswer: "c",
        explanation: "Trend represents the long-term upward or downward movement in the time series data over an extended period."
    },
    {
        question: "Why is Mean Squared Error (MSE) more sensitive to large errors than MAE?",
        options: {
            a: "Because it uses absolute values",
            b: "Because it squares the errors, amplifying large deviations",
            c: "Because it divides by the actual value",
            d: "Because it uses percentages"
        },
        correctAnswer: "b",
        explanation: "MSE squares the errors before averaging them, which means larger errors are weighted more heavily, making MSE more sensitive to outliers."
    },
    {
        question: "In forecasting, what does the 'level' component represent?",
        options: {
            a: "The seasonal pattern",
            b: "The average value around which the series fluctuates",
            c: "The trend direction",
            d: "The forecast error"
        },
        correctAnswer: "b",
        explanation: "The level represents the average value or baseline around which the time series fluctuates, excluding trend and seasonality."
    }
];

// Quiz data for Service Operations (Expanded to 10 questions)
const serviceOperationsQuizData = [
    {
        question: "In a queuing system, what does λ (lambda) represent?",
        options: {
            a: "Mean service rate",
            b: "Mean arrival rate",
            c: "Average time spent in queue",
            d: "Number of servers"
        },
        correctAnswer: "b",
        explanation: "In queuing theory, λ (lambda) represents the mean arrival rate (expected capacity demand per time unit)."
    },
    {
        question: "How is the Service Utilization Factor (ρ) calculated in queuing theory?",
        options: {
            a: "ρ = λ × μ",
            b: "ρ = λ / μ",
            c: "ρ = μ / λ",
            d: "ρ = λ + μ"
        },
        correctAnswer: "b",
        explanation: "The Service Utilization Factor (ρ) is calculated as: ρ = λ / μ, where λ is the arrival rate and μ is the service rate."
    },
    {
        question: "Which of the following is NOT a component of a queuing system?",
        options: {
            a: "Customer population",
            b: "Service system",
            c: "Waiting line (queue)",
            d: "Marketing strategy"
        },
        correctAnswer: "d",
        explanation: "Key components of a queuing system include the customer population (source), the service system (number of lines, servers/channels, phases), interarrival and service times, and the priority rule (queue discipline)."
    },
    {
        question: "What does 'W' represent in Little's Law (L = λW)?",
        options: {
            a: "The number of servers",
            b: "The average time a customer spends in the system",
            c: "The service rate",
            d: "The waiting cost"
        },
        correctAnswer: "b",
        explanation: "In Little's Law, W represents the average time a customer spends in the entire system (waiting plus being served)."
    },
    {
        question: "What condition must be met for a queuing system to be stable?",
        options: {
            a: "λ > μ",
            b: "λ = μ",
            c: "λ < μ",
            d: "λ ≥ 2μ"
        },
        correctAnswer: "c",
        explanation: "For a stable queuing system, the arrival rate (λ) must be less than the service rate (μ). If λ ≥ μ, the queue will grow indefinitely."
    },
    {
        question: "What does 'Lq' represent in queuing theory?",
        options: {
            a: "Total number in the system",
            b: "Average number of customers in the queue (waiting)",
            c: "Average number being served",
            d: "Service rate"
        },
        correctAnswer: "b",
        explanation: "Lq represents the average number of customers waiting in the queue, not including those being served."
    },
    {
        question: "In an M/M/1 queue, what does the first 'M' stand for?",
        options: {
            a: "Multiple servers",
            b: "Markovian (exponential) arrival process",
            c: "Maximum capacity",
            d: "Mean service time"
        },
        correctAnswer: "b",
        explanation: "In M/M/1 notation, the first M stands for Markovian (exponential distribution) arrival process, the second M for Markovian service times, and 1 for single server."
    },
    {
        question: "What is FIFO in queuing systems?",
        options: {
            a: "Fast In, Fast Out",
            b: "First In, First Out",
            c: "Final Input, Final Output",
            d: "Fixed Interval, Fixed Order"
        },
        correctAnswer: "b",
        explanation: "FIFO (First In, First Out) is a queue discipline where customers are served in the order they arrive."
    },
    {
        question: "What does 'Wq' measure in queuing theory?",
        options: {
            a: "Total time in system",
            b: "Average waiting time in queue (not including service time)",
            c: "Service time",
            d: "Arrival rate"
        },
        correctAnswer: "b",
        explanation: "Wq represents the average time a customer spends waiting in the queue before being served, excluding the actual service time."
    },
    {
        question: "If utilization (ρ) is 0.8, what does this mean?",
        options: {
            a: "The server is idle 80% of the time",
            b: "The server is busy 80% of the time",
            c: "80% of customers are waiting",
            d: "The queue length is 0.8"
        },
        correctAnswer: "b",
        explanation: "Utilization (ρ) of 0.8 or 80% means the server is busy serving customers 80% of the time and idle 20% of the time."
    }
];

// Quiz data for Process Design (Expanded to 10 questions)
const processDesignQuizData = [
    {
        question: "Which process type is characterized by high variety and low volume?",
        options: {
            a: "Mass Process",
            b: "Continuous Process",
            c: "Project Process",
            d: "Batch Process"
        },
        correctAnswer: "c",
        explanation: "Project Process is characterized by high variety and low volume (highly customized, one-off products/services)."
    },
    {
        question: "In which layout do resources remain stationary while the product moves?",
        options: {
            a: "Fixed-position layout",
            b: "Functional layout",
            c: "Cell layout",
            d: "Product layout"
        },
        correctAnswer: "d",
        explanation: "In a Product layout (Line layout), resources are laid out based on the sequence of production, and the product moves along a line of stationary resources."
    },
    {
        question: "Which layout is designed based on the convenience and function of transforming resources?",
        options: {
            a: "Fixed-position layout",
            b: "Functional layout (Process layout)",
            c: "Cell layout",
            d: "Product layout"
        },
        correctAnswer: "b",
        explanation: "Functional layout (Process layout) is designed based on the convenience and function of transforming resources. Resources are grouped based on function or process (e.g., machining department, assembly department)."
    },
    {
        question: "What does CODP stand for?",
        options: {
            a: "Customer Order Decoupling Point",
            b: "Cost of Delivery Process",
            c: "Continuous Output Design Pattern",
            d: "Centralized Order Distribution Point"
        },
        correctAnswer: "a",
        explanation: "CODP stands for Customer Order Decoupling Point, which separates the part of the process oriented toward customers from the part oriented toward suppliers."
    },
    {
        question: "Which process type is best suited for high volume, low variety production?",
        options: {
            a: "Project Process",
            b: "Jobbing Process",
            c: "Mass Process",
            d: "Batch Process"
        },
        correctAnswer: "c",
        explanation: "Mass Process is characterized by high volume and low variety, producing standardized products in large quantities."
    },
    {
        question: "In a fixed-position layout, what remains stationary?",
        options: {
            a: "The workers",
            b: "The equipment",
            c: "The product being made",
            d: "The materials"
        },
        correctAnswer: "c",
        explanation: "In a fixed-position layout, the product remains in one place and resources (workers, equipment, materials) move to it. This is common in construction or ship building."
    },
    {
        question: "Which of the following is an advantage of a functional (process) layout?",
        options: {
            a: "High efficiency for standardized products",
            b: "Flexibility to handle variety of products",
            c: "Minimal material handling",
            d: "Fast throughput time"
        },
        correctAnswer: "b",
        explanation: "Functional layouts are flexible and can handle a variety of products because resources are grouped by function and products can follow different paths."
    },
    {
        question: "What is a cell layout?",
        options: {
            a: "Resources arranged by function",
            b: "Resources arranged in a sequence for a family of similar products",
            c: "Product stays in one location",
            d: "Random arrangement of resources"
        },
        correctAnswer: "b",
        explanation: "Cell layout arranges resources in a sequence to produce a family of similar products, combining benefits of product and process layouts."
    },
    {
        question: "Which strategy means products are made to stock before customer orders?",
        options: {
            a: "Make-to-Order (MTO)",
            b: "Engineer-to-Order (ETO)",
            c: "Make-to-Stock (MTS)",
            d: "Assemble-to-Order (ATO)"
        },
        correctAnswer: "c",
        explanation: "Make-to-Stock (MTS) means products are manufactured and stocked before customer orders are received, based on demand forecasts."
    },
    {
        question: "What is the primary disadvantage of a product (line) layout?",
        options: {
            a: "High variety handling",
            b: "Low efficiency",
            c: "Lack of flexibility for product changes",
            d: "Complex material handling"
        },
        correctAnswer: "c",
        explanation: "Product layouts are inflexible and struggle to accommodate product variety or changes because they are designed for specific products in sequence."
    }
];

// Quiz data for Process Flow Analysis (Expanded to 10 questions)
const processFlowQuizData = [
    {
        question: "What is a bottleneck in process flow analysis?",
        options: {
            a: "The step with the highest capacity",
            b: "The step with the lowest capacity that limits overall process capacity",
            c: "The first step in the process",
            d: "The step with the highest processing time"
        },
        correctAnswer: "b",
        explanation: "A bottleneck is the step in a process with the lowest capacity, which limits the overall capacity of the entire process."
    },
    {
        question: "How is takt time calculated?",
        options: {
            a: "Total processing time / Number of units",
            b: "Available production time / Customer demand",
            c: "Customer demand / Available production time",
            d: "Number of workstations / Processing time"
        },
        correctAnswer: "b",
        explanation: "Takt time is calculated as: Takt Time = Available Production Time / Customer Demand. It represents the rate at which products need to be completed to meet customer demand."
    },
    {
        question: "What does Little's Law state?",
        options: {
            a: "L = λ × W",
            b: "L = W / λ",
            c: "W = L × λ",
            d: "λ = L / W"
        },
        correctAnswer: "a",
        explanation: "Little's Law states that L = λ × W, where L is the average number of items in the system, λ is the average arrival rate, and W is the average time spent in the system."
    },
    {
        question: "If a station has a processing time of 5 minutes and 2 workers, what is its capacity per hour?",
        options: {
            a: "10 units/hour",
            b: "12 units/hour",
            c: "24 units/hour",
            d: "30 units/hour"
        },
        correctAnswer: "c",
        explanation: "Capacity = (60 minutes × Number of workers) / Processing time = (60 × 2) / 5 = 24 units/hour"
    },
    {
        question: "What is throughput time?",
        options: {
            a: "The time a unit spends at each station",
            b: "The total time required for a unit to move through the entire process",
            c: "The maximum output rate of the process",
            d: "The time between customer orders"
        },
        correctAnswer: "b",
        explanation: "Throughput time is the total time required for a unit to move through the entire process, from start to finish."
    },
    {
        question: "What is the purpose of line balancing?",
        options: {
            a: "To maximize inventory levels",
            b: "To distribute workload evenly across workstations and minimize idle time",
            c: "To increase processing time",
            d: "To create bottlenecks"
        },
        correctAnswer: "b",
        explanation: "Line balancing aims to distribute workload evenly across workstations to minimize idle time and maximize process efficiency."
    },
    {
        question: "If a process has stations with capacities of 20, 15, 25, and 18 units/hour, what is the process capacity?",
        options: {
            a: "20 units/hour",
            b: "15 units/hour",
            c: "25 units/hour",
            d: "78 units/hour"
        },
        correctAnswer: "b",
        explanation: "Process capacity is limited by the bottleneck - the station with the lowest capacity. In this case, it's 15 units/hour."
    },
    {
        question: "What does cycle time refer to in process flow analysis?",
        options: {
            a: "The total time for one complete cycle through the process",
            b: "The time between completion of successive units",
            c: "The time to complete all orders",
            d: "The setup time for equipment"
        },
        correctAnswer: "b",
        explanation: "Cycle time is the time interval between the completion of successive units coming off the production line."
    },
    {
        question: "How can you improve a bottleneck operation?",
        options: {
            a: "Reduce capacity at other stations",
            b: "Add more workers or machines, improve efficiency, or offload work",
            c: "Increase processing time",
            d: "Reduce the number of workers"
        },
        correctAnswer: "b",
        explanation: "Bottlenecks can be improved by adding resources (workers/machines), improving efficiency through better methods, or offloading some work to other stations."
    },
    {
        question: "What is utilization in process flow analysis?",
        options: {
            a: "The total output of the process",
            b: "The percentage of time a resource is actively working",
            c: "The number of defects produced",
            d: "The inventory level"
        },
        correctAnswer: "b",
        explanation: "Utilization is the percentage of time that a resource (worker, machine, station) is actively being used for productive work."
    }
];

// Quiz data for Inventory Management (Expanded to 10 questions)
const inventoryManagementQuizData = [
    {
        question: "What does EOQ stand for?",
        options: {
            a: "Economic Order Quantity",
            b: "Effective Order Quality",
            c: "Efficient Ordering Queue",
            d: "Economic Optimization Quota"
        },
        correctAnswer: "a",
        explanation: "EOQ stands for Economic Order Quantity, which is the optimal order quantity that minimizes total inventory costs."
    },
    {
        question: "In the EOQ model, what are the two main costs being balanced?",
        options: {
            a: "Production and transportation costs",
            b: "Ordering and holding costs",
            c: "Labor and material costs",
            d: "Storage and obsolescence costs"
        },
        correctAnswer: "b",
        explanation: "The EOQ model balances ordering costs (cost to place and receive orders) with holding costs (cost to store inventory)."
    },
    {
        question: "What is the reorder point (ROP)?",
        options: {
            a: "The maximum inventory level",
            b: "The inventory level at which a new order should be placed",
            c: "The economic order quantity",
            d: "The average inventory level"
        },
        correctAnswer: "b",
        explanation: "The reorder point is the inventory level at which a new order should be placed to replenish stock before it runs out."
    },
    {
        question: "In ABC analysis, which category of items typically represents about 20% of items but 80% of inventory value?",
        options: {
            a: "A items",
            b: "B items",
            c: "C items",
            d: "All items equally"
        },
        correctAnswer: "a",
        explanation: "In ABC analysis, A items typically represent about 20% of inventory items but account for approximately 80% of the total inventory value, following the Pareto principle."
    },
    {
        question: "What is safety stock?",
        options: {
            a: "The maximum inventory that can be stored",
            b: "Extra inventory held to protect against stockouts due to demand or supply variability",
            c: "The economic order quantity",
            d: "The inventory ordered each time"
        },
        correctAnswer: "b",
        explanation: "Safety stock is extra inventory held as a buffer to protect against stockouts caused by variability in demand or supply."
    },
    {
        question: "In a continuous review (r, Q) system, what does 'Q' represent?",
        options: {
            a: "The reorder point",
            b: "The review period",
            c: "The fixed order quantity",
            d: "The quality standard"
        },
        correctAnswer: "c",
        explanation: "In a continuous review system, Q represents the fixed order quantity that is ordered each time the inventory level falls to the reorder point (r)."
    },
    {
        question: "What is the primary assumption of the basic EOQ model?",
        options: {
            a: "Demand varies significantly",
            b: "Demand is constant and known",
            c: "Lead time is variable",
            d: "Stockouts are acceptable"
        },
        correctAnswer: "b",
        explanation: "The basic EOQ model assumes demand is constant and known, lead time is zero or constant, and no stockouts are allowed."
    },
    {
        question: "How is average inventory calculated in the EOQ model?",
        options: {
            a: "EOQ",
            b: "EOQ / 2",
            c: "EOQ × 2",
            d: "ROP / 2"
        },
        correctAnswer: "b",
        explanation: "Average inventory in the EOQ model is calculated as Q/2 (or EOQ/2), representing the average between maximum inventory (Q) and zero."
    },
    {
        question: "What does 'C' category represent in ABC inventory classification?",
        options: {
            a: "High value items requiring tight control",
            b: "Medium value items",
            c: "Low value items with many SKUs but low total value",
            d: "Critical items"
        },
        correctAnswer: "c",
        explanation: "C items are low-value items that typically represent about 50% of SKUs but only 5% of total inventory value, requiring less rigorous control."
    },
    {
        question: "In a periodic review (R, S) system, what does 'S' represent?",
        options: {
            a: "Safety stock level",
            b: "Order-up-to level (target inventory)",
            c: "Service level",
            d: "Stockout cost"
        },
        correctAnswer: "b",
        explanation: "In a periodic review system, S represents the order-up-to level or target inventory level to which inventory is replenished at each review."
    }
];

// Quiz data for Project Management (Expanded to 10 questions)
const projectManagementQuizData = [
    {
        question: "What is the critical path in project management?",
        options: {
            a: "The shortest sequence of activities",
            b: "The most expensive sequence of activities",
            c: "The sequence of activities with zero slack that determines minimum project duration",
            d: "The first set of activities to be completed"
        },
        correctAnswer: "c",
        explanation: "The critical path is the sequence of activities with zero slack that determines the minimum project duration. Any delay in critical path activities will delay the entire project."
    },
    {
        question: "How is slack (float) calculated for an activity?",
        options: {
            a: "ES - EF",
            b: "LS - ES or LF - EF",
            c: "Duration + ES",
            d: "LF × ES"
        },
        correctAnswer: "b",
        explanation: "Slack (float) is calculated as: S = LS - ES or S = LF - EF. It represents the amount of time an activity can be delayed without delaying the project."
    },
    {
        question: "In the Critical Path Method (CPM), what does ES stand for?",
        options: {
            a: "Extra Slack",
            b: "Early Start",
            c: "Estimated Schedule",
            d: "Ending Status"
        },
        correctAnswer: "b",
        explanation: "ES stands for Early Start, which is the earliest time an activity can begin based on the completion of its predecessors."
    },
    {
        question: "If Activity A has a duration of 5 days and its ES is 10, what is its EF?",
        options: {
            a: "5 days",
            b: "10 days",
            c: "15 days",
            d: "50 days"
        },
        correctAnswer: "c",
        explanation: "Early Finish (EF) = Early Start (ES) + Duration = 10 + 5 = 15 days"
    },
    {
        question: "What does PERT stand for?",
        options: {
            a: "Project Evaluation and Review Technique",
            b: "Program Efficiency and Resource Tracking",
            c: "Process Estimation and Resource Timeline",
            d: "Project Execution and Reporting Tool"
        },
        correctAnswer: "a",
        explanation: "PERT stands for Project Evaluation and Review Technique, a method used to analyze the time required to complete project tasks, especially when task durations are uncertain."
    },
    {
        question: "Which network diagram type represents activities as nodes and dependencies as arrows?",
        options: {
            a: "Activity-on-Arrow (AOA)",
            b: "Activity-on-Node (AON)",
            c: "Critical Path Diagram",
            d: "Gantt Chart"
        },
        correctAnswer: "b",
        explanation: "Activity-on-Node (AON) diagrams represent activities as nodes (boxes), with arrows showing the dependencies between activities."
    },
    {
        question: "What is project crashing?",
        options: {
            a: "When a project fails",
            b: "Reducing project duration by adding resources to critical activities",
            c: "Canceling the project",
            d: "Extending the project timeline"
        },
        correctAnswer: "b",
        explanation: "Project crashing is the process of shortening project duration by adding resources to critical path activities, typically at additional cost."
    },
    {
        question: "In PERT, how is the expected time (te) calculated?",
        options: {
            a: "te = (optimistic + pessimistic) / 2",
            b: "te = (optimistic + 4 × most likely + pessimistic) / 6",
            c: "te = most likely time",
            d: "te = pessimistic time"
        },
        correctAnswer: "b",
        explanation: "In PERT, expected time is calculated as: te = (optimistic + 4 × most likely + pessimistic) / 6, which is a weighted average."
    },
    {
        question: "What is the Late Finish (LF) time?",
        options: {
            a: "The earliest time an activity can finish",
            b: "The latest time an activity can finish without delaying the project",
            c: "The actual finish time",
            d: "The average finish time"
        },
        correctAnswer: "b",
        explanation: "Late Finish (LF) is the latest time an activity can be completed without delaying the overall project completion."
    },
    {
        question: "If an activity has ES = 5, EF = 10, LS = 8, and LF = 13, what is its slack?",
        options: {
            a: "0 days",
            b: "3 days",
            c: "5 days",
            d: "8 days"
        },
        correctAnswer: "b",
        explanation: "Slack = LS - ES = 8 - 5 = 3 days (or LF - EF = 13 - 10 = 3 days). This activity can be delayed by 3 days without delaying the project."
    }
];

// Helper function to shuffle an array (for randomizing quiz questions)
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}
