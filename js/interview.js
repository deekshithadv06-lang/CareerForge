/* =====================================================
   CAREERFORGE - INTERVIEW PREPARATION
   Practice questions, answers and refresh functionality
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("interviewPrepForm");
    const companyInput = document.getElementById("companyName");
    const roleInput = document.getElementById("jobRole");
    const skillsInput = document.getElementById("candidateSkills");
    const descriptionInput = document.getElementById("jobDescription");
    const resultContainer = document.getElementById("preparationResult");
    const statusContainer = document.getElementById("interviewStatus");
    const generateButton = document.getElementById("generatePrepBtn");
    const refreshButton = document.getElementById("refreshQuestionsBtn");

    if (!form || !resultContainer) {
        console.error("Interview preparation elements were not found.");
        return;
    }

    let previousSet = "";

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        generateQuestions(false);
    });

    refreshButton.addEventListener("click", () => {
        generateQuestions(true);
    });

    function generateQuestions(isRefresh) {
        const company = companyInput.value.trim();
        const role = roleInput.value.trim();
        const skills = skillsInput.value.trim();
        const description = descriptionInput.value.trim();

        const selectedTypes = Array.from(
            form.querySelectorAll('input[name="prepType"]:checked')
        ).map((item) => item.value);

        if (!company || !role || !skills || !description) {
            showStatus("Please complete all four fields first.", true);
            return;
        }

        if (selectedTypes.length === 0) {
            showStatus("Please select at least one preparation area.", true);
            return;
        }

        setLoading(true, isRefresh);
        showStatus(
            isRefresh ? "Refreshing questions..." : "Preparing your questions...",
            false
        );

        try {
            let data;
            let currentSet;
            let attempts = 0;

            do {
                data = buildQuestions(company, role, skills, description, selectedTypes);
                currentSet = JSON.stringify(data);
                attempts++;
            } while (currentSet === previousSet && attempts < 15);

            previousSet = currentSet;
            displayQuestions(data, selectedTypes, company, role);

            showStatus(
                isRefresh
                    ? "Questions refreshed! Your form details are unchanged."
                    : "Your practice questions and answers are ready.",
                false
            );
        } catch (error) {
            console.error("Question generation error:", error);
            showStatus("Unable to generate questions. Please try again.", true);
        } finally {
            setLoading(false, isRefresh);
        }
    }

    function setLoading(loading, isRefresh) {
        generateButton.disabled = loading;
        refreshButton.disabled = loading;

        generateButton.textContent = loading && !isRefresh
            ? "Preparing Questions..."
            : "Generate Interview Preparation";

        refreshButton.textContent = loading && isRefresh
            ? "Refreshing Questions..."
            : "↻ Refresh for New Questions";
    }

    function showStatus(message, isError) {
        if (!statusContainer) return;
        statusContainer.textContent = message;
        statusContainer.style.color = isError ? "#b42318" : "#176b3a";
    }

    function shuffle(items) {
        const result = [...items];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }

        return result;
    }

    function choose(items, count) {
        return shuffle(items).slice(0, Math.min(count, items.length));
    }

    function buildQuestions(company, role, skills, description, types) {
        const skillList = skills.split(",").map(s => s.trim()).filter(Boolean);
        const skillText = skillList.join(", ");
        const firstSkill = skillList[0] || "your main skill";
        const context = (skills + " " + description).toLowerCase();

        const result = {
            technical: [],
            aptitude: [],
            hr: [],
            company: []
        };

        // ---------------- TECHNICAL QUESTIONS ----------------

        if (types.includes("technical")) {
            const technical = [
                {
                    question: `What skills are important for a ${role}?`,
                    answer: `A ${role} needs relevant technical knowledge, problem-solving skills and attention to detail.`
                },
                {
                    question: `How would you use ${skillText} in this job?`,
                    answer: `I would use ${skillText} to complete job tasks, solve problems and produce accurate results.`
                },
                {
                    question: "What is debugging?",
                    answer: "Debugging means finding and fixing errors in a program."
                },
                {
                    question: "What is an API?",
                    answer: "An API allows two software applications to communicate with each other."
                },
                {
                    question: "What is a database?",
                    answer: "A database is an organized collection of information that can be stored and retrieved."
                },
                {
                    question: "What is testing in software development?",
                    answer: "Testing checks whether software works correctly and helps identify errors."
                },
                {
                    question: "What is version control?",
                    answer: "Version control tracks changes in files. Git is a common version-control tool."
                },
                {
                    question: "What is the difference between data and information?",
                    answer: "Data is raw facts. Information is data organized to be meaningful."
                },
                {
                    question: "What is a variable in programming?",
                    answer: "A variable is a named place used to store a value."
                },
                {
                    question: "What is responsive web design?",
                    answer: "It makes a website adapt to different screen sizes."
                },
                {
                    question: "How would you solve a technical problem?",
                    answer: "I would identify the cause, try a suitable solution, test it and document the result."
                },
                {
                    question: `Explain how you could use ${firstSkill} in a project.`,
                    answer: `I would use ${firstSkill} to complete a relevant task and check that the result is correct.`
                },
                {
                    question: "What is SQL used for?",
                    answer: "SQL is used to retrieve, insert, update and delete data in relational databases."
                },
                {
                    question: "What is a primary key?",
                    answer: "A primary key uniquely identifies each record in a database table."
                },
                {
                    question: "What is a Python function?",
                    answer: "A function is a reusable block of code that performs a particular task."
                },
                {
                    question: "How can you handle missing data?",
                    answer: "I would examine the missing values and then remove or fill them using an appropriate method."
                },
                {
                    question: "What makes a good dashboard?",
                    answer: "A good dashboard presents accurate data with clear charts, labels and important measures."
                },
                {
                    question: "How would you test your completed work?",
                    answer: "I would test normal and unusual cases and compare the results with the expected output."
                }
            ];

            if (/sql|database|query/.test(context)) {
                technical.push(
                    {
                        question: "What is a JOIN in SQL?",
                        answer: "A JOIN combines related records from two or more tables."
                    },
                    {
                        question: "What does GROUP BY do in SQL?",
                        answer: "GROUP BY groups rows that have the same values, often for calculations."
                    }
                );
            }

            if (/python|pandas|programming/.test(context)) {
                technical.push(
                    {
                        question: "What is a Python list?",
                        answer: "A list stores multiple items in one ordered collection."
                    },
                    {
                        question: "What is a Python dictionary?",
                        answer: "A dictionary stores data as key-value pairs."
                    }
                );
            }

            if (/power bi|tableau|dashboard|visualization|visualisation/.test(context)) {
                technical.push(
                    {
                        question: "What is a KPI?",
                        answer: "A KPI is a measure used to track progress towards a goal."
                    },
                    {
                        question: "Which chart is useful for comparing values?",
                        answer: "A bar chart is useful for comparing values across categories."
                    }
                );
            }

            result.technical = choose(technical, 6);
        }

        // ---------------- APTITUDE QUESTIONS ----------------

        if (types.includes("aptitude")) {
            const aptitude = [
                {
                    question: "A product costs ₹800. Its price increases by 15%. Find the new price.",
                    answer: "Increase = 800 × 15 ÷ 100 = ₹120.\nNew price = 800 + 120 = ₹920."
                },
                {
                    question: "The average of five numbers is 24. Find their total.",
                    answer: "Total = Average × Number of values.\nTotal = 24 × 5 = 120."
                },
                {
                    question: "A task is 40% complete in 4 days. At the same rate, how many days are needed for the whole task?",
                    answer: "40% takes 4 days.\n100% takes 4 × 100 ÷ 40 = 10 days."
                },
                {
                    question: "Out of 200 records, 30 are duplicates. Find the duplicate percentage.",
                    answer: "Percentage = (30 ÷ 200) × 100 = 15%."
                },
                {
                    question: "A value increases from 80 to 100. Find the percentage increase.",
                    answer: "Increase = 100 − 80 = 20.\nPercentage = (20 ÷ 80) × 100 = 25%."
                },
                {
                    question: "The ratio is 3:5 and the total is 64. Find both numbers.",
                    answer: "Total parts = 3 + 5 = 8.\nOne part = 64 ÷ 8 = 8.\nNumbers = 3 × 8 = 24 and 5 × 8 = 40."
                },
                {
                    question: "A shirt costs ₹1,200 with a 10% discount. Find its sale price.",
                    answer: "Discount = 1,200 × 10 ÷ 100 = ₹120.\nSale price = 1,200 − 120 = ₹1,080."
                },
                {
                    question: "A person travels 150 km in 3 hours. Find the average speed.",
                    answer: "Speed = Distance ÷ Time.\nSpeed = 150 ÷ 3 = 50 km/h."
                },
                {
                    question: "Find 25% of 360.",
                    answer: "25% of 360 = 360 × 25 ÷ 100 = 90."
                },
                {
                    question: "A worker completes a job in 6 days. What fraction is completed in 2 days?",
                    answer: "Fraction = 2 ÷ 6 = 1/3 of the job."
                },
                {
                    question: "A number is 20% more than 50. Find the number.",
                    answer: "Increase = 50 × 20 ÷ 100 = 10.\nNumber = 50 + 10 = 60."
                },
                {
                    question: "Four numbers have a total of 100. Find their average.",
                    answer: "Average = Total ÷ Number of values.\nAverage = 100 ÷ 4 = 25."
                },
                {
                    question: "A price decreases from ₹500 to ₹400. Find the percentage decrease.",
                    answer: "Decrease = 500 − 400 = ₹100.\nPercentage = (100 ÷ 500) × 100 = 20%."
                },
                {
                    question: "Five pens cost ₹60. How much do eight pens cost at the same rate?",
                    answer: "One pen = 60 ÷ 5 = ₹12.\nEight pens = 12 × 8 = ₹96."
                },
                {
                    question: "A candidate scores 72 marks out of 90. Find the percentage.",
                    answer: "Percentage = (72 ÷ 90) × 100 = 80%."
                },
                {
                    question: "A value of 400 decreases by 10%. Find the new value.",
                    answer: "Decrease = 400 × 10 ÷ 100 = 40.\nNew value = 400 − 40 = 360."
                }
            ];

            result.aptitude = choose(aptitude, 6);
        }

        // ---------------- HR QUESTIONS ----------------

        if (types.includes("hr")) {
            const hr = [
                {
                    question: "Tell me about yourself.",
                    answer: "I am a motivated learner who wants to improve my skills and gain practical experience in my chosen field."
                },
                {
                    question: "What are your strengths?",
                    answer: "My strengths are willingness to learn, patience and completing tasks carefully."
                },
                {
                    question: "What is one weakness you are improving?",
                    answer: "I am improving my confidence by practising regularly and learning from feedback."
                },
                {
                    question: "Why should we hire you?",
                    answer: "I am willing to learn, work responsibly and develop the skills needed for this role."
                },
                {
                    question: "How do you manage deadlines?",
                    answer: "I organize my tasks, prioritize important work and complete them step by step."
                },
                {
                    question: "How do you handle mistakes?",
                    answer: "I accept the mistake, correct it and learn how to avoid it next time."
                },
                {
                    question: "How do you work in a team?",
                    answer: "I listen to others, share ideas, respect different opinions and support the team."
                },
                {
                    question: "What do you do when you do not know an answer?",
                    answer: "I admit that I do not know, research the topic and ask for guidance when necessary."
                },
                {
                    question: "How do you handle feedback?",
                    answer: "I listen carefully, understand the feedback and apply it to improve my work."
                },
                {
                    question: `Why do you want to work as a ${role}?`,
                    answer: `I am interested in this role because it matches my skills and gives me an opportunity to learn and grow.`
                },
                {
                    question: "Where do you see yourself in five years?",
                    answer: "I hope to have stronger professional skills, more experience and greater responsibility."
                },
                {
                    question: "How do you learn a new skill?",
                    answer: "I study the basics, practise with small tasks and apply the skill in a project."
                }
            ];

            result.hr = choose(hr, 6);
        }

        // ---------------- COMPANY QUESTIONS ----------------

        if (types.includes("company")) {
            const companyQuestions = [
                {
                    question: `Why do you want to work at ${company}?`,
                    answer: `I want to apply my skills, learn from experienced people and contribute to ${company}'s team.`
                },
                {
                    question: `What do you know about ${company}?`,
                    answer: `I would explain ${company}'s main products or services, industry and recent achievements after researching the company.`
                },
                {
                    question: `How can your skills help ${company}?`,
                    answer: `I can use ${skillText} to complete relevant tasks, solve problems and support the team's goals.`
                },
                {
                    question: `Why are you suitable for the ${role} position at ${company}?`,
                    answer: `I am developing relevant skills, I am ready to learn and I will work responsibly towards the team's goals.`
                },
                {
                    question: "How would you handle a change in project requirements?",
                    answer: "I would confirm the new requirements, review the deadline, update my plan and inform the team."
                },
                {
                    question: "How would you protect company information?",
                    answer: "I would follow company policies, use approved tools and share confidential information only with authorized people."
                },
                {
                    question: "What would you do if a teammate needed help?",
                    answer: "I would understand the problem, help if possible and coordinate with the team to complete the task."
                },
                {
                    question: "How would you handle an unhappy customer?",
                    answer: "I would listen carefully, understand the issue, offer an appropriate solution and keep the customer informed."
                },
                {
                    question: "How would you respond to a tight deadline?",
                    answer: "I would prioritize essential tasks, make a realistic plan and communicate early if I needed support."
                }
            ];

            result.company = choose(companyQuestions, 5);
        }

        return result;
    }

    // ---------------- DISPLAY QUESTIONS ----------------

    function displayQuestions(data, selectedTypes, company, role) {
        const sections = [
            { key: "technical", type: "technical", title: "Technical Questions" },
            { key: "aptitude", type: "aptitude", title: "Aptitude Questions" },
            { key: "hr", type: "hr", title: "HR Questions" },
            { key: "company", type: "company", title: "Company-Specific Questions" }
        ];

        let html = `
            <div class="result-header">
                <span class="result-label">PRACTICE PREPARATION</span>
                <h2>${escapeHTML(company)} — ${escapeHTML(role)}</h2>
                <p>Short sample answers are provided for practice.</p>
            </div>
        `;

        let total = 0;

        sections.forEach(section => {
            if (!selectedTypes.includes(section.type)) return;

            const questions = data[section.key] || [];
            if (!questions.length) return;

            total += questions.length;

            html += `
                <section class="question-section">
                    <div class="question-section-heading">
                        <h3>${escapeHTML(section.title)}</h3>
                    </div>
                    <div class="question-list">
                        ${questions.map((item, index) => `
                            <article class="question-item">
                                <span class="question-number">${index + 1}</span>
                                <div class="question-content">
                                    <p class="question-text">
                                        <strong>${escapeHTML(item.question)}</strong>
                                    </p>
                                    <p class="question-answer">
                                        <strong>ANS:</strong>
                                        ${escapeHTML(item.answer).replace(/\n/g, "<br>")}
                                    </p>
                                </div>
                            </article>
                        `).join("")}
                    </div>
                </section>
            `;
        });

        resultContainer.innerHTML = html;

        showStatus(
            `${total} practice questions with answers are displayed. These are local practice materials, not live AI responses.`,
            false
        );

        resultContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // ---------------- SAFE HTML OUTPUT ----------------

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }
});