
/* ==========================================
   CAREERFORGE - MOCK INTERVIEW JAVASCRIPT
   Works with pages/mock-interview.html
   ========================================== */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const $ = function (id) {
        return document.getElementById(id);
    };

    // Form and setup
    const form = $("mockSetupForm");
    const companyInput = $("mockCompany");
    const roleInput = $("mockRole");
    const skillsInput = $("mockSkills");
    const countInput = $("questionCount");
    const setupSection = $("mockSetupSection");
    const setupError = $("setupError");

    // Interview section
    const interviewSection = $("mockInterviewSection");
    const interviewTitle = $("mockInterviewTitle");
    const questionProgress = $("questionProgress");
    const progressTrack = $("progressTrack");
    const progressBar = $("progressBar");
    const questionNumber = $("currentQuestionNumber");
    const questionText = $("currentQuestion");
    const answerInput = $("mockAnswer");

    // Buttons
    const submitButton = $("submitAnswerBtn");
    const nextButton = $("nextQuestionBtn");
    const newAttemptButton = $("newAttemptBtn");
    const logoutButton = $("mockLogoutBtn");

    // Feedback
    const feedbackSection = $("answerFeedback");
    const answerScore = $("answerScore");
    const feedbackText = $("feedbackText");
    const improvementTip = $("improvementTip");

    // Results
    const resultSection = $("mockResultSection");
    const overallScore = $("overallScore");
    const performanceMessage = $("performanceMessage");
    const totalQuestionsDisplay = $("totalQuestions");
    const answeredQuestionsDisplay = $("answeredQuestions");
    const averageScoreDisplay = $("averageScore");

    // Current interview state
    let interview = null;
    let questions = [];
    let currentIndex = 0;
    let scores = [];
    let answers = [];

    // Confirm that the essential HTML elements exist.
    const requiredElements = [
        form,
        companyInput,
        roleInput,
        skillsInput,
        countInput,
        setupSection,
        interviewSection,
        questionProgress,
        progressBar,
        questionNumber,
        questionText,
        answerInput,
        submitButton,
        nextButton,
        feedbackSection,
        answerScore,
        feedbackText,
        improvementTip,
        resultSection,
        overallScore,
        performanceMessage,
        totalQuestionsDisplay,
        answeredQuestionsDisplay,
        averageScoreDisplay,
        newAttemptButton
    ];

    if (requiredElements.some(function (element) {
        return !element;
    })) {
        console.error(
            "CareerForge: One or more required HTML IDs are missing. " +
            "Check pages/mock-interview.html."
        );
        return;
    }

    // ==========================================
    // QUESTION BANK
    // ==========================================

    const technicalQuestions = [
        {
            q: "What is a variable in programming?",
            k: ["value", "data", "store", "memory"]
        },
        {
            q: "Explain the difference between a list and a tuple in Python.",
            k: ["mutable", "immutable", "list", "tuple"]
        },
        {
            q: "What is a function and why is it useful?",
            k: ["reusable", "code", "task", "function"]
        },
        {
            q: "What is object-oriented programming?",
            k: ["class", "object", "inheritance", "encapsulation"]
        },
        {
            q: "What is the difference between HTML and CSS?",
            k: ["structure", "style", "design", "webpage"]
        },
        {
            q: "What is JavaScript used for in a website?",
            k: ["interactive", "dynamic", "browser", "function"]
        },
        {
            q: "What is a database?",
            k: ["data", "store", "organize", "information"]
        },
        {
            q: "What is SQL and why is it used?",
            k: ["query", "database", "table", "data"]
        },
        {
            q: "Explain the difference between a primary key and a foreign key.",
            k: ["unique", "record", "relationship", "table"]
        },
        {
            q: "What is an API?",
            k: ["application", "communicate", "data", "systems"]
        },
        {
            q: "What is debugging?",
            k: ["error", "bug", "identify", "fix"]
        },
        {
            q: "What is version control and why is Git useful?",
            k: ["changes", "history", "track", "repository"]
        },
        {
            q: "What is the difference between frontend and backend development?",
            k: ["interface", "server", "client", "logic"]
        },
        {
            q: "What is responsive web design?",
            k: ["mobile", "screen", "device", "layout"]
        },
        {
            q: "What is cloud computing?",
            k: ["internet", "servers", "storage", "services"]
        },
        {
            q: "What is software testing?",
            k: ["test", "expected", "defect", "quality"]
        },
        {
            q: "How would you protect user information in a web application?",
            k: ["security", "password", "access", "privacy"]
        },
        {
            q: "What is Firebase used for in web development?",
            k: ["database", "authentication", "hosting", "backend"]
        },
        {
            q: "How do you find the cause of an error in your code?",
            k: ["debug", "console", "error", "test"]
        },
        {
            q: "How would you use your listed skills in a real project?",
            k: []
        }
    ];

    const aptitudeQuestions = [
        {
            q: "What is 20% of 250?",
            k: ["50"]
        },
        {
            q: "A product costs ₹800 and has a 10% discount. What is the final price?",
            k: ["720"]
        },
        {
            q: "The average of four numbers is 15. What is their total?",
            k: ["60"]
        },
        {
            q: "A person travels 120 km in 3 hours. What is the average speed?",
            k: ["40"]
        },
        {
            q: "A ratio is 2:3 and the total is 25. Find the two numbers.",
            k: ["10", "15"]
        },
        {
            q: "A value increases from 50 to 60. What is the percentage increase?",
            k: ["20"]
        },
        {
            q: "If 5 pens cost ₹50, how much do 8 pens cost?",
            k: ["80"]
        },
        {
            q: "Find the next number: 2, 4, 8, 16, ...",
            k: ["32"]
        },
        {
            q: "What is 15% of 200?",
            k: ["30"]
        },
        {
            q: "A person earns ₹20,000 and saves 25%. How much is saved?",
            k: ["5000"]
        },
        {
            q: "What is the simple interest on ₹1,000 at 10% per year for 2 years?",
            k: ["200"]
        },
        {
            q: "A car travels 180 km in 3 hours. What is its average speed?",
            k: ["60"]
        },
        {
            q: "What is the square of 12?",
            k: ["144"]
        },
        {
            q: "What is the square root of 169?",
            k: ["13"]
        },
        {
            q: "If 12 workers finish a task in 5 days, how many worker-days are needed?",
            k: ["60"]
        },
        {
            q: "A number is divided by 4 and the answer is 9. What is the number?",
            k: ["36"]
        },
        {
            q: "A shirt costs ₹1,200 after a 20% discount. What was its original price?",
            k: ["1500"]
        },
        {
            q: "Find the next number: 5, 10, 15, 20, ...",
            k: ["25"]
        },
        {
            q: "What is the probability of getting heads when tossing a fair coin?",
            k: ["1/2", "50%"]
        },
        {
            q: "A train travels 240 km at 60 km per hour. How long does the journey take?",
            k: ["4 hours", "4 hour"]
        }
    ];

    const hrQuestions = [
        {
            q: "Tell me about yourself.",
            k: ["education", "skills", "goal", "experience"]
        },
        {
            q: "Why do you want to work at this company?",
            k: ["company", "learn", "contribute", "role"]
        },
        {
            q: "What are your greatest strengths?",
            k: ["strength", "skill", "team", "learn"]
        },
        {
            q: "What is one weakness you are working to improve?",
            k: ["improve", "practice", "learn", "develop"]
        },
        {
            q: "How do you handle a deadline?",
            k: ["plan", "priority", "time", "task"]
        },
        {
            q: "How do you handle a mistake?",
            k: ["accept", "correct", "learn", "improve"]
        },
        {
            q: "How do you work in a team?",
            k: ["listen", "communicate", "support", "team"]
        },
        {
            q: "Why should we hire you for this role?",
            k: ["skills", "learn", "contribute", "role"]
        },
        {
            q: "What do you do when you do not know an answer?",
            k: ["research", "ask", "learn", "try"]
        },
        {
            q: "Where would you like to improve professionally?",
            k: ["skills", "learn", "experience", "improve"]
        },
        {
            q: "Describe a challenging situation and how you handled it.",
            k: ["challenge", "solution", "action", "result"]
        },
        {
            q: "How do you manage multiple tasks?",
            k: ["priority", "plan", "organize", "deadline"]
        },
        {
            q: "How do you respond to constructive criticism?",
            k: ["feedback", "improve", "learn", "listen"]
        },
        {
            q: "What motivates you to learn new skills?",
            k: ["growth", "knowledge", "career", "learn"]
        },
        {
            q: "How would you handle a disagreement with a teammate?",
            k: ["listen", "discuss", "respect", "solution"]
        },
        {
            q: "What are your career goals?",
            k: ["goal", "skills", "growth", "career"]
        },
        {
            q: "How do you adapt to changes at work?",
            k: ["adapt", "learn", "flexible", "change"]
        },
        {
            q: "What would you do if you made an important mistake at work?",
            k: ["report", "correct", "responsibility", "learn"]
        },
        {
            q: "How do you stay organized while working?",
            k: ["plan", "list", "schedule", "priority"]
        },
        {
            q: "Why are you interested in this job role?",
            k: ["interest", "skills", "learn", "career"]
        }
    ];

    const companyQuestions = [
        {
            q: "What do you know about the company you selected?",
            k: ["products", "services", "industry", "company"]
        },
        {
            q: "Why have you selected this company for your career?",
            k: ["company", "growth", "learn", "opportunity"]
        },
        {
            q: "How could your skills contribute to this company?",
            k: ["skills", "contribute", "team", "goals"]
        },
        {
            q: "What would you like to learn in this role?",
            k: ["learn", "skills", "experience", "develop"]
        },
        {
            q: "How would you prepare before attending this company's interview?",
            k: ["research", "role", "skills", "practice"]
        }
    ];

    // ==========================================
    // START AN INTERVIEW
    // ==========================================

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        showSetupError("");

        const company = companyInput.value.trim();
        const role = roleInput.value.trim();
        const skills = skillsInput.value.trim();
        const selectedRound = document.querySelector(
            'input[name="mockRound"]:checked'
        );

        const count = Number(countInput.value);

        if (!company || !role || !skills) {
            showSetupError(
                "Please enter the company, job role and your skills."
            );
            return;
        }

        if (![10, 15, 20].includes(count)) {
            showSetupError("Please select 10, 15 or 20 questions.");
            return;
        }

        interview = {
            company: company,
            role: role,
            skills: skills,
            round: selectedRound ? selectedRound.value : "mixed",
            count: count
        };

        startInterview();
    });

    function showSetupError(message) {
        if (!setupError) {
            if (message) alert(message);
            return;
        }

        setupError.textContent = message;
        setupError.hidden = !message;
    }

    function startInterview() {
        currentIndex = 0;
        scores = [];
        answers = [];

        questions = createQuestionSet(interview);

        if (questions.length !== interview.count) {
            showSetupError(
                "Could not prepare the selected number of questions. Please try again."
            );
            return;
        }

        interviewTitle.textContent =
            interview.company + " — " + interview.role + " Mock Interview";

        setupSection.hidden = true;
        interviewSection.hidden = false;
        resultSection.hidden = true;

        displayQuestion();

        interviewSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // ==========================================
    // CREATE QUESTION SET
    // ==========================================

    function createQuestionSet(data) {
        const technical = technicalQuestions.map(function (item) {
            return Object.assign({}, item, { type: "technical" });
        });

        const aptitude = aptitudeQuestions.map(function (item) {
            return Object.assign({}, item, { type: "aptitude" });
        });

        const hr = hrQuestions.map(function (item) {
            return Object.assign({}, item, { type: "hr" });
        });

        const company = companyQuestions.map(function (item) {
            return Object.assign({}, item, { type: "company" });
        });

        let pool;

        if (data.round === "technical") {
            pool = technical.concat(company);
        } else if (data.round === "aptitude") {
            pool = aptitude;
        } else if (data.round === "hr") {
            pool = hr;
        } else {
            pool = technical.concat(aptitude, hr, company);
        }

        // Add personalised questions using the user's selected skills.
        const skillList = data.skills
            .split(",")
            .map(function (skill) {
                return skill.trim();
            })
            .filter(Boolean);

        const personalQuestions = skillList.map(function (skill) {
            return {
                q: "Explain how you would use " + skill +
                    " in the role of " + data.role + ".",
                k: [skill.toLowerCase()],
                type: "technical"
            };
        });

        if (data.round === "technical") {
            pool = pool.concat(personalQuestions);
        } else if (data.round === "mixed") {
            pool = pool.concat(personalQuestions);
        }

        // Make the questions relevant to the selected company and role.
        pool.push({
            q: "Why are you interested in the " + data.role +
                " position at " + data.company + "?",
            k: ["role", "company", "skills", "learn"],
            type: "company"
        });

        // Remove duplicate question text.
        const seen = new Set();

        pool = pool.filter(function (item) {
            const key = item.q.toLowerCase();

            if (seen.has(key)) return false;

            seen.add(key);
            return true;
        });

        // Shuffle questions to vary the order between attempts.
        pool = shuffle(pool);

        // Guarantee the requested count, even for aptitude and HR rounds.
        // Repeated questions are used only if the pool is ever too small.
        const result = [];

        while (result.length < data.count) {
            if (result.length > 0 && result.length % pool.length === 0) {
                pool = shuffle(pool);
            }

            result.push(
                Object.assign(
                    {},
                    pool[result.length % pool.length]
                )
            );
        }

        return result;
    }

    function shuffle(items) {
        const copy = items.slice();

        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            const temp = copy[i];
            copy[i] = copy[j];
            copy[j] = temp;
        }

        return copy;
    }

    // ==========================================
    // DISPLAY QUESTIONS
    // ==========================================

    function displayQuestion() {
        if (currentIndex >= questions.length) {
            finishInterview();
            return;
        }

        const item = questions[currentIndex];

        questionNumber.textContent = String(currentIndex + 1).padStart(2, "0");
        questionText.textContent = item.q;

        questionProgress.textContent =
            "Question " + (currentIndex + 1) + " of " + questions.length;

        const percentage = Math.round(
            (currentIndex / questions.length) * 100
        );

        progressBar.style.width = percentage + "%";

        if (progressTrack) {
            progressTrack.setAttribute("aria-valuenow", percentage);
        }

        answerInput.value = "";
        answerInput.disabled = false;

        feedbackSection.hidden = true;
        submitButton.hidden = false;
        submitButton.disabled = false;
        nextButton.hidden = true;

        answerInput.focus();
    }

    // ==========================================
    // SUBMIT ANSWER AND SHOW FEEDBACK
    // ==========================================

    submitButton.addEventListener("click", function () {
        if (!questions[currentIndex]) return;

        const answer = answerInput.value.trim();

        if (!answer) {
            alert("Please type your answer before submitting.");
            answerInput.focus();
            return;
        }

        const item = questions[currentIndex];
        const result = evaluateAnswer(answer, item);

        answers.push(answer);
        scores.push(result.score);

        answerInput.disabled = true;
        submitButton.hidden = true;

        answerScore.textContent = result.score + "/10";
        feedbackText.textContent = result.feedback;
        improvementTip.textContent = result.tip;

        feedbackSection.hidden = false;
        nextButton.hidden = false;

        const percentage = Math.round(
            ((currentIndex + 1) / questions.length) * 100
        );

        progressBar.style.width = percentage + "%";

        if (progressTrack) {
            progressTrack.setAttribute("aria-valuenow", percentage);
        }

        nextButton.textContent =
            currentIndex === questions.length - 1
                ? "View Final Results →"
                : "Next Question →";

        feedbackSection.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    });

    // ==========================================
    // LOCAL PRACTICE SCORING
    // ==========================================

    function evaluateAnswer(answer, item) {
        const words = answer.split(/\s+/).filter(Boolean);
        const lower = answer.toLowerCase();

        let score = 2;

        if (words.length >= 5) score += 2;
        if (words.length >= 15) score += 2;
        if (words.length >= 30) score += 1;
        if (/[.!?]/.test(answer)) score += 1;

        const keywords = item.k || [];

        const matched = keywords.filter(function (keyword) {
            return keyword && lower.includes(keyword.toLowerCase());
        }).length;

        if (matched >= 1) score += 1;
        if (matched >= 2) score += 1;

        score = Math.min(score, 10);

        let feedback;

        if (words.length < 5) {
            feedback =
                "Your answer is very short. Explain your main point in complete sentences.";
        } else if (score >= 8) {
            feedback =
                "Your answer includes useful detail. Check that it directly addresses the question and includes an example where appropriate.";
        } else if (score >= 5) {
            feedback =
                "Good attempt. Add relevant details and explain your reasoning more clearly.";
        } else {
            feedback =
                "Keep practising. Try organising your answer into a clear explanation with relevant points.";
        }

        if (item.type === "aptitude") {
            feedback +=
                " For aptitude questions, show the calculation or reasoning used to reach your answer.";
        }

        return {
            score: score,
            feedback: feedback,
            tip:
                "Use this structure: explain your main point, give a relevant example, and describe the result. For numerical questions, include your calculation."
        };
    }

    // ==========================================
    // NEXT QUESTION
    // ==========================================

    nextButton.addEventListener("click", function () {
        currentIndex++;
        displayQuestion();
    });

    // ==========================================
    // FINISH INTERVIEW
    // ==========================================

    function finishInterview() {
        interviewSection.hidden = true;
        setupSection.hidden = true;
        resultSection.hidden = false;

        const totalScore = scores.reduce(function (sum, score) {
            return sum + score;
        }, 0);

        const average = scores.length
            ? totalScore / scores.length
            : 0;

        const percentage = Math.round((average / 10) * 100);

        overallScore.textContent = percentage + "%";
        averageScoreDisplay.textContent = average.toFixed(1) + "/10";
        totalQuestionsDisplay.textContent = questions.length;
        answeredQuestionsDisplay.textContent = answers.length;

        if (percentage >= 80) {
            performanceMessage.textContent =
                "Excellent practice result! Keep developing your skills and examples.";
        } else if (percentage >= 60) {
            performanceMessage.textContent =
                "Good progress. Continue practising and make your answers more specific.";
        } else if (percentage >= 40) {
            performanceMessage.textContent =
                "You are making progress. Review important concepts and practise explaining them.";
        } else {
            performanceMessage.textContent =
                "Keep practising. Start with the basics and build confidence one question at a time.";
        }

        saveResult(percentage, average);

        resultSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // ==========================================
    // SAVE RESULTS IN THIS BROWSER
    // ==========================================

    function saveResult(percentage, average) {
        try {
            const history = JSON.parse(
                localStorage.getItem("careerforgeMockResults") || "[]"
            );

            history.push({
                company: interview.company,
                role: interview.role,
                round: interview.round,
                questions: questions.length,
                answered: answers.length,
                percentage: percentage,
                average: Number(average.toFixed(1)),
                completedAt: new Date().toISOString()
            });

            localStorage.setItem(
                "careerforgeMockResults",
                JSON.stringify(history)
            );
        } catch (error) {
            console.warn(
                "CareerForge could not save results in browser storage.",
                error
            );
        }
    }

    // ==========================================
    // START A NEW ATTEMPT
    // ==========================================

    newAttemptButton.addEventListener("click", function () {
        resultSection.hidden = true;
        interviewSection.hidden = true;
        setupSection.hidden = false;

        form.reset();
        showSetupError("");

        questions = [];
        currentIndex = 0;
        scores = [];
        answers = [];
        interview = null;

        setupSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        companyInput.focus();
    });

    // ==========================================
    // BACK TO HOME
    // ==========================================

    if (logoutButton) {
        logoutButton.addEventListener("click", function () {
            window.location.href = "../index.html";
        });
    }

    console.log("CareerForge mock interview loaded successfully.");
});
