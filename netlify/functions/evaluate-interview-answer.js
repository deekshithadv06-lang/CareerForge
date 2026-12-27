// ==========================================
// careerforge - Interview Answer Evaluation
// File: netlify/functions/evaluate-interview-answer.js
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
        const question = String(body.question || "").trim();
        const answer = String(body.answer || "").trim();

        if (!company || !jobRole || !question || !answer) {
            return {
                statusCode: 400,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    error:
                        "Company, job role, question and answer are required."
                })
            };
        }

        /*
         * AI PROVIDER CONNECTION
         * ----------------------
         * The actual AI evaluation service will be connected
         * after the AI provider is configured.
         *
         * The AI will evaluate:
         * - Relevance
         * - Technical accuracy
         * - Clarity
         * - Completeness
         * - Communication
         */

        const prompt = `
You are an AI interview evaluator for careerforge.

Company: ${company}
Job Role: ${jobRole}

Interview Question:
${question}

Candidate Answer:
${answer}

Evaluate the candidate's answer.

Give:
1. Score from 0 to 10
2. What was done well
3. What could be improved
4. A short improvement suggestion

Keep the feedback useful for a student or fresher.
`;

        // Temporary evaluation until the AI provider is connected.
        const score = calculateTemporaryScore(answer);

        const feedback =
            score >= 8
                ? "Good answer. Your response is reasonably clear and detailed. Add specific examples where possible."
                : score >= 6
                    ? "Good attempt. Improve the structure of your answer and include more specific details or examples."
                    : score >= 4
                        ? "Your answer has some useful information, but it needs more detail, clarity and relevance to the question."
                        : "Try to give a more complete answer with a clear explanation, relevant details and an example.";

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                success: true,
                connected: false,
                score,
                feedback,
                prompt
            })
        };

    } catch (error) {

        console.error(
            "careerforge Interview Evaluation Error:",
            error
        );

        return {
            statusCode: 500,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                error:
                    "Server error while evaluating the interview answer."
            })
        };
    }
};


// ------------------------------------------
// Temporary scoring
// ------------------------------------------

function calculateTemporaryScore(answer) {

    const words = answer
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    const wordCount = words.length;

    if (wordCount < 5) {
        return 3;
    }

    if (wordCount < 15) {
        return 5;
    }

    if (wordCount < 30) {
        return 7;
    }

    if (wordCount < 50) {
        return 8;
    }

    return 9;
}