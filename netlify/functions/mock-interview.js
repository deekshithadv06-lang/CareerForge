// ==========================================
// careerforge - Mock Interview Backend
// File: netlify/functions/mock-interview.js
// ==========================================

exports.handler = async function (event) {

    if (event.httpMethod !== "POST") {
        return {
            statusCode: 405,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                error: "Method not allowed"
            })
        };
    }

    try {
        const body = JSON.parse(event.body || "{}");

        const company = String(body.company || "").trim();
        const jobRole = String(body.jobRole || "").trim();
        const skills = String(body.skills || "").trim();
        const round = String(body.round || "mixed").trim();

        const requestedCount = Number(body.questionCount || 10);

        const questionCount = Math.min(
            Math.max(requestedCount, 10),
            20
        );

        if (!company || !jobRole || !skills) {
            return {
                statusCode: 400,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    error:
                        "Company, job role and skills are required."
                })
            };
        }

        /*
         * AI PROVIDER CONNECTION
         * ----------------------
         * The actual AI API will generate fresh questions
         * based on company, role, skills and interview round.
         *
         * The API key will be stored securely in Netlify
         * environment variables and never exposed to users.
         */

        const prompt = `
You are the careerforge AI Mock Interviewer.

Create a fresh mock interview for:

Company: ${company}
Job Role: ${jobRole}
Candidate Skills: ${skills}
Interview Round: ${round}
Number of Questions: ${questionCount}

Requirements:
- Questions must be relevant to the selected company.
- Questions must match the selected job role.
- Include the candidate's listed skills.
- Do not repeat generic questions unnecessarily.
- Make every new attempt capable of generating different questions.
- Questions should test real interview readiness.
- Include technical, aptitude, HR or mixed questions according
  to the selected round.
- Return exactly ${questionCount} questions.
`;

        /*
         * Temporary question set.
         * The real AI generation will replace this section
         * after the AI provider is connected.
         */

        const fallbackQuestions = [
            `Tell me about yourself and why you are interested in the ${jobRole} role at ${company}.`,
            `What skills do you have that are relevant to the ${jobRole} position?`,
            `Explain a project where you used ${skills}.`,
            `What do you know about ${company}?`,
            `Describe a technical problem you solved.`,
            `How do you learn a new technology?`,
            `How would you handle a difficult task under a deadline?`,
            `Describe a situation where you worked as part of a team.`,
            `What is your biggest professional strength?`,
            `What is one skill you are currently improving?`,
            `How would you explain a technical concept to a non-technical person?`,
            `How do you check your work for errors?`,
            `What would you do if you did not know the answer to an interview question?`,
            `Why should ${company} consider you for this role?`,
            `Where do you see yourself developing professionally?`,
            `How do you prioritize multiple tasks?`,
            `Tell me about a mistake you made and what you learned from it.`,
            `What would you do if your first solution to a problem failed?`,
            `How do you handle feedback from a team member or manager?`,
            `Do you have any questions for the interviewer?`
        ];

        const shuffledQuestions = [...fallbackQuestions]
            .sort(() => Math.random() - 0.5)
            .slice(0, questionCount);

        const questions = shuffledQuestions.map(function (question) {
            return {
                question
            };
        });

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                success: true,
                connected: false,
                company,
                jobRole,
                round,
                questionCount: questions.length,
                questions,
                prompt
            })
        };

    } catch (error) {

        console.error(
            "careerforge Mock Interview Error:",
            error
        );

        return {
            statusCode: 500,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                error:
                    "Server error while creating the mock interview."
            })
        };
    }
};