// ==========================================
// careerforge - Career Assistant Backend
// File: netlify/functions/career-assistant.js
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

        const message = String(body.message || "").trim();

        if (!message) {
            return {
                statusCode: 400,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    error: "Message is required."
                })
            };
        }

        /*
         * AI PROVIDER CONNECTION
         * ----------------------
         * The actual AI API will be connected here after
         * the project's AI provider is configured.
         *
         * IMPORTANT:
         * Never put an AI API key in chatbot.js.
         */

        const prompt = `
You are careerforge Career Assistant.

Help students and freshers with:
- Job searching
- Career planning
- Skills
- Resume and CV guidance
- Interview preparation
- Technical concepts
- Aptitude preparation
- Job roles
- Company preparation
- careerforge website features

User's question:
${message}

Give a clear, useful and student-friendly answer.
Do not invent job vacancies or company information.
`;

        /*
         * Temporary secure response.
         * The actual AI API connection will be added here.
         */

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                success: true,
                connected: false,
                reply:
                    "Your question was received. The AI Career Assistant service is being connected.",
                prompt
            })
        };

    } catch (error) {

        console.error(
            "careerforge Career Assistant Error:",
            error
        );

        return {
            statusCode: 500,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                error: "Server error while processing your question."
            })
        };
    }
};