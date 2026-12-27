// ==========================================
// careerforge - AI Interview Preparation
// File: netlify/functions/interview-prep.js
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
        const jobDescription = String(body.jobDescription || "").trim();

        if (!company || !jobRole || !skills) {
            return {
                statusCode: 400,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    error: "Company, job role and skills are required."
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
         * Never place an AI API key in interview.js
         * or any other frontend JavaScript file.
         */

        const prompt = `
You are an interview preparation assistant for careerforge.

Create a personalized interview preparation plan for:

Company: ${company}
Job Role: ${jobRole}
Skills: ${skills}
Job Description: ${jobDescription || "Not provided"}

Generate preparation content covering:

1. Company-specific questions
2. Technical questions
3. Aptitude questions
4. HR questions
5. Questions based on the candidate's skills
6. Questions based on the job description
7. Important topics to revise
8. Interview tips

Generate at least 15 useful interview questions.
Questions should be relevant to the selected company and job role.
`;

        /*
         * This response is intentionally temporary.
         * The secure AI API call will replace this section.
         */

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                success: true,
                connected: false,
                message:
                    "Interview preparation request received. AI service connection is pending.",
                request: {
                    company,
                    jobRole,
                    skills,
                    jobDescription
                },
                prompt
            })
        };

    } catch (error) {

        console.error(
            "careerforge Interview Preparation Error:",
            error
        );

        return {
            statusCode: 500,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                error: "Server error while preparing the interview."
            })
        };
    }
};