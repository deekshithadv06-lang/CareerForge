// ==========================================
// careerforge - Career Assistant
// File: js/chatbot.js
// ==========================================

const chatbotMessages = document.getElementById("chatbotMessages");
const chatbotForm = document.getElementById("chatbotForm");
const chatbotInput = document.getElementById("chatbotInput");
const sendMessageBtn = document.getElementById("sendMessageBtn");
const suggestionButtons = document.querySelectorAll(".suggestion-btn");

// ------------------------------------------
// Utility: Escape HTML
// ------------------------------------------

function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// ------------------------------------------
// Add message to chat
// ------------------------------------------

function addMessage(message, sender = "bot") {
    if (!chatbotMessages) return;

    const messageWrapper = document.createElement("div");
    messageWrapper.className = `chat-message ${sender}-message`;

    const icon = sender === "bot" ? "🤖" : "👤";

    messageWrapper.innerHTML = `
        <div class="message-icon">${icon}</div>
        <div class="message-content">
            <p>${message}</p>
        </div>
    `;

    chatbotMessages.appendChild(messageWrapper);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

// ------------------------------------------
// Typing indicator
// ------------------------------------------

function showTypingIndicator() {
    if (!chatbotMessages) return;

    const existing = document.getElementById("typingIndicator");

    if (existing) return;

    const typing = document.createElement("div");
    typing.className = "chat-message bot-message";
    typing.id = "typingIndicator";

    typing.innerHTML = `
        <div class="message-icon">🤖</div>
        <div class="message-content typing-content">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;

    chatbotMessages.appendChild(typing);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

// ------------------------------------------
// Remove typing indicator
// ------------------------------------------

function hideTypingIndicator() {
    const typing = document.getElementById("typingIndicator");

    if (typing) {
        typing.remove();
    }
}

// ------------------------------------------
// Send message to backend AI
// ------------------------------------------

async function getAIResponse(userMessage) {
    try {
        const response = await fetch("/.netlify/functions/career-assistant", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: userMessage
            })
        });

        if (!response.ok) {
            throw new Error("AI service unavailable");
        }

        const data = await response.json();

        if (data.reply) {
            return data.reply;
        }

        throw new Error("Invalid AI response");

    } catch (error) {
        console.error("Career Assistant Error:", error);

        return generateFallbackResponse(userMessage);
    }
}

// ------------------------------------------
// Temporary fallback responses
// ------------------------------------------

function generateFallbackResponse(message) {
    const text = message.toLowerCase().trim();

    if (
        text.includes("resume") ||
        text.includes("cv")
    ) {
        return `
            <strong>Resume Tip:</strong><br>
            Keep your resume clear and focused on your skills, education,
            projects, internships and achievements. For a fresher, highlighting
            relevant technical skills and projects is especially useful.
        `;
    }

    if (
        text.includes("interview") ||
        text.includes("prepare")
    ) {
        return `
            <strong>Interview Preparation:</strong><br>
            Start with the company and job role, then prepare technical,
            aptitude and HR questions. You can also use careerforge's
            <strong>AI Interview Preparation</strong> and
            <strong>Mock Interview</strong> modules.
        `;
    }

    if (
        text.includes("skill") ||
        text.includes("learn")
    ) {
        return `
            <strong>Skill Development:</strong><br>
            Choose skills based on your target job role. For example,
            software roles may require programming, SQL, Git and problem-solving,
            while analyst roles may require Excel, SQL, Python and data analysis.
        `;
    }

    if (
        text.includes("job") ||
        text.includes("vacancy") ||
        text.includes("career")
    ) {
        return `
            <strong>Job Search:</strong><br>
            Use careerforge's <strong>Find Jobs</strong> section to search for
            available opportunities based on your skills, preferred location
            and job type.
        `;
    }

    if (
        text.includes("bca") ||
        text.includes("fresher")
    ) {
        return `
            As a BCA student or fresher, you can explore roles such as
            Software Developer, Web Developer, QA Tester, Technical Support,
            Data Analyst, Business Analyst and other entry-level technology roles.
        `;
    }

    return `
        I can help you with <strong>jobs, skills, resumes, interviews,
        career planning and technical preparation</strong>.
        Try asking me something specific, such as:
        "What skills should I learn for a data analyst job?"
    `;
}

// ------------------------------------------
// Handle user message
// ------------------------------------------

async function handleUserMessage(message) {
    const cleanMessage = message.trim();

    if (!cleanMessage) return;

    addMessage(escapeHTML(cleanMessage), "user");

    if (chatbotInput) {
        chatbotInput.value = "";
    }

    if (sendMessageBtn) {
        sendMessageBtn.disabled = true;
    }

    showTypingIndicator();

    try {
        const reply = await getAIResponse(cleanMessage);

        hideTypingIndicator();

        addMessage(reply, "bot");

    } catch (error) {
        hideTypingIndicator();

        addMessage(
            "Sorry, I couldn't process your question right now. Please try again.",
            "bot"
        );

        console.error(error);

    } finally {
        if (sendMessageBtn) {
            sendMessageBtn.disabled = false;
        }

        if (chatbotInput) {
            chatbotInput.focus();
        }
    }
}

// ------------------------------------------
// Form submit
// ------------------------------------------

if (chatbotForm) {
    chatbotForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!chatbotInput) return;

        handleUserMessage(chatbotInput.value);
    });
}

// ------------------------------------------
// Suggested questions
// ------------------------------------------

suggestionButtons.forEach(function (button) {
    button.addEventListener("click", function () {

        const question =
            button.dataset.question ||
            button.textContent.trim();

        if (!question) return;

        if (chatbotInput) {
            chatbotInput.value = question;
            chatbotInput.focus();
        }

        handleUserMessage(question);
    });
});

// ------------------------------------------
// Enter key support
// ------------------------------------------

if (chatbotInput) {
    chatbotInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();

            if (chatbotForm) {
                chatbotForm.requestSubmit();
            }
        }
    });
}

// ------------------------------------------
// Initial assistant message
// ------------------------------------------

if (chatbotMessages && chatbotMessages.children.length === 0) {

    addMessage(
        `
        Hello! 👋 I'm <strong>careerforge Career Assistant</strong>.<br><br>
        I can help you with jobs, skills, resumes, interviews,
        career planning and technical preparation.
        `
    );
}