
/* CareerForge Animated Floating Robot Assistant */

(() => {
    if (document.getElementById("cf-robot-widget")) return;

    const styles = document.createElement("style");

    styles.textContent = `
        #cf-robot-widget {
            position: fixed;
            right: 24px;
            bottom: 24px;
            z-index: 99999;
            font-family: Arial, sans-serif;
        }

        /* Floating robot button */
        #cf-robot-button {
            position: relative;
            width: 100px;
            height: 116px;
            border: none;
            border-radius: 20px;
            background: transparent;
            box-shadow: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            transition: transform 0.25s ease;
            animation: cf-robot-float 2.5s ease-in-out infinite;
        }

        #cf-robot-button:hover {
            transform: translateY(-5px) scale(1.04);
        }

        #cf-robot-button svg {
            width: 100%;
            height: 100%;
            overflow: visible;
        }

        /* Gentle floating movement */
        @keyframes cf-robot-float {
            0%, 100% {
                transform: translateY(0);
            }
            50% {
                transform: translateY(-8px);
            }
        }

        /* Moving arms */
        .cf-robot-arm-left {
            transform-box: fill-box;
            transform-origin: right center;
            animation: cf-wave-left 1.8s ease-in-out infinite;
        }

        .cf-robot-arm-right {
            transform-box: fill-box;
            transform-origin: left center;
            animation: cf-wave-right 2s ease-in-out infinite;
        }

        @keyframes cf-wave-left {
            0%, 100% { transform: rotate(0deg); }
            50% { transform: rotate(-13deg); }
        }

        @keyframes cf-wave-right {
            0%, 100% { transform: rotate(0deg); }
            50% { transform: rotate(12deg); }
        }

        /* Blinking robot eyes */
        .cf-robot-eye {
            transform-box: fill-box;
            transform-origin: center;
            animation: cf-eye-blink 4s infinite;
        }

        @keyframes cf-eye-blink {
            0%, 44%, 48%, 100% {
                transform: scaleY(1);
            }
            46% {
                transform: scaleY(0.12);
            }
        }

        /* Chat bubble on robot */
        .cf-robot-bubble {
            animation: cf-bubble-pop 2.5s ease-in-out infinite;
            transform-origin: center;
        }

        @keyframes cf-bubble-pop {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-3px); }
        }

        /* Chat window */
        #cf-chat-window {
            position: absolute;
            right: 0;
            bottom: 126px;
            width: min(350px, calc(100vw - 32px));
            height: 440px;
            max-height: calc(100vh - 150px);
            background: white;
            border: 1px solid #dbe5f5;
            border-radius: 18px;
            box-shadow: 0 12px 40px #17255430;
            display: none;
            overflow: hidden;
            flex-direction: column;
        }

        #cf-chat-window.cf-open {
            display: flex;
            animation: cf-chat-appear 0.2s ease-out;
        }

        @keyframes cf-chat-appear {
            from {
                opacity: 0;
                transform: translateY(8px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .cf-chat-header {
            padding: 16px;
            background: #2563eb;
            color: white;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .cf-chat-title {
            font-size: 16px;
            font-weight: 700;
        }

        .cf-chat-subtitle {
            font-size: 11px;
            margin-top: 4px;
            opacity: 0.9;
        }

        #cf-chat-close {
            background: transparent;
            border: 0;
            color: white;
            font-size: 25px;
            cursor: pointer;
        }

        #cf-chat-messages {
            flex: 1;
            padding: 14px;
            overflow-y: auto;
            background: #f7f9fd;
        }

        .cf-message {
            max-width: 88%;
            padding: 10px 12px;
            margin-bottom: 10px;
            border-radius: 12px;
            font-size: 13px;
            line-height: 1.5;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .cf-bot-message {
            background: white;
            border: 1px solid #e4eaf5;
            color: #26334a;
            border-bottom-left-radius: 4px;
        }

        .cf-user-message {
            background: #2563eb;
            color: white;
            margin-left: auto;
            border-bottom-right-radius: 4px;
        }

        .cf-chat-form {
            display: flex;
            gap: 8px;
            padding: 12px;
            border-top: 1px solid #e5eaf3;
            background: white;
        }

        #cf-chat-input {
            flex: 1;
            min-width: 0;
            padding: 11px;
            border: 1px solid #cfd8e8;
            border-radius: 9px;
            outline: none;
            font-size: 13px;
        }

        #cf-chat-input:focus {
            border-color: #2563eb;
        }

        #cf-chat-send {
            border: 0;
            border-radius: 9px;
            padding: 0 14px;
            background: #2563eb;
            color: white;
            font-weight: 700;
            cursor: pointer;
        }

        #cf-chat-send:disabled {
            opacity: 0.6;
            cursor: wait;
        }

        @media (max-width: 480px) {
            #cf-robot-widget {
                right: 10px;
                bottom: 12px;
            }

            #cf-robot-button {
                width: 82px;
                height: 100px;
            }

            #cf-chat-window {
                position: fixed;
                right: 12px;
                bottom: 112px;
                width: calc(100vw - 24px);
                height: min(440px, calc(100vh - 135px));
            }
        }

        @media (prefers-reduced-motion: reduce) {
            #cf-robot-button,
            .cf-robot-arm-left,
            .cf-robot-arm-right,
            .cf-robot-eye,
            .cf-robot-bubble {
                animation: none;
            }
        }
    `;

    document.head.appendChild(styles);

    /* Animated robot illustration */
    const robotIcon = `
        <svg viewBox="0 0 110 125"
             xmlns="http://www.w3.org/2000/svg"
             role="img"
             aria-label="Animated CareerForge robot assistant">

            <defs>
                <linearGradient id="cf-robot-body" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#ffffff"/>
                    <stop offset="100%" stop-color="#dbeafe"/>
                </linearGradient>

                <linearGradient id="cf-robot-blue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#60a5fa"/>
                    <stop offset="100%" stop-color="#2563eb"/>
                </linearGradient>

                <filter id="cf-robot-shadow" x="-30%" y="-30%" width="160%" height="170%">
                    <feDropShadow dx="0" dy="3" stdDeviation="3"
                                  flood-color="#2563eb" flood-opacity="0.2"/>
                </filter>
            </defs>

            <!-- Antenna -->
            <path d="M53 25 L53 16"
                  stroke="#60a5fa" stroke-width="3"
                  stroke-linecap="round"/>

            <circle cx="53" cy="12" r="4"
                    fill="#60a5fa">
                <animate attributeName="opacity"
                         values="1;0.55;1"
                         dur="2s"
                         repeatCount="indefinite"/>
            </circle>

            <!-- Left waving arm -->
            <g class="cf-robot-arm-left">
                <path d="M26 64 L15 55 L10 48"
                      stroke="#cbd5e1" stroke-width="8"
                      stroke-linecap="round" stroke-linejoin="round"
                      fill="none"/>

                <path d="M26 64 L15 55 L10 48"
                      stroke="#ffffff" stroke-width="5"
                      stroke-linecap="round" stroke-linejoin="round"
                      fill="none"/>

                <circle cx="9" cy="46" r="5" fill="#f1f5f9"/>
                <path d="M7 43 L4 39 M11 42 L12 38"
                      stroke="#cbd5e1" stroke-width="2"
                      stroke-linecap="round"/>
            </g>

            <!-- Right arm -->
            <g class="cf-robot-arm-right">
                <path d="M80 63 L91 56 L94 47"
                      stroke="#cbd5e1" stroke-width="8"
                      stroke-linecap="round" stroke-linejoin="round"
                      fill="none"/>

                <path d="M80 63 L91 56 L94 47"
                      stroke="#ffffff" stroke-width="5"
                      stroke-linecap="round" stroke-linejoin="round"
                      fill="none"/>

                <circle cx="95" cy="45" r="5" fill="#f1f5f9"/>
            </g>

            <!-- Feet -->
            <ellipse cx="43" cy="109" rx="11" ry="5"
                     fill="#60a5fa"/>

            <ellipse cx="65" cy="109" rx="11" ry="5"
                     fill="#60a5fa"/>

            <!-- Robot body -->
            <g filter="url(#cf-robot-shadow)">
                <rect x="26" y="57" width="54" height="49" rx="18"
                      fill="url(#cf-robot-body)"
                      stroke="#dbeafe" stroke-width="1.5"/>

                <rect x="35" y="76" width="36" height="21" rx="8"
                      fill="url(#cf-robot-blue)"/>

                <circle cx="43" cy="85" r="2.5" fill="#ffffff"/>
                <circle cx="51" cy="85" r="2.5" fill="#ffffff"/>
                <circle cx="59" cy="85" r="2.5" fill="#ffffff"/>

                <!-- Robot neck -->
                <rect x="46" y="50" width="14" height="12" rx="5"
                      fill="#dbeafe"/>
            </g>

            <!-- Robot head -->
            <g filter="url(#cf-robot-shadow)">
                <rect x="20" y="23" width="67" height="43" rx="17"
                      fill="url(#cf-robot-body)"
                      stroke="#cbd5e1" stroke-width="1.5"/>

                <rect x="27" y="29" width="53" height="29" rx="12"
                      fill="#172554"/>

                <!-- Animated eyes -->
                <ellipse class="cf-robot-eye"
                         cx="42" cy="42" rx="5" ry="7"
                         fill="#67e8f9"/>

                <ellipse class="cf-robot-eye"
                         cx="64" cy="42" rx="5" ry="7"
                         fill="#67e8f9"/>

                <circle cx="40" cy="39" r="1.5" fill="#ffffff"/>
                <circle cx="62" cy="39" r="1.5" fill="#ffffff"/>

                <!-- Smile -->
                <path d="M46 51 Q53 56 60 51"
                      stroke="#93c5fd" stroke-width="2"
                      stroke-linecap="round" fill="none"/>
            </g>

            <!-- Floating chat bubble -->
            <g class="cf-robot-bubble">
                <path d="M65 4
                         Q65 0 70 0
                         L101 0
                         Q107 0 107 6
                         L107 24
                         Q107 30 101 30
                         L85 30
                         L77 36
                         L78 30
                         L70 30
                         Q65 30 65 24 Z"
                      fill="#ffffff"
                      stroke="#dbeafe"
                      stroke-width="1.5"/>

                <circle cx="78" cy="15" r="2.5" fill="#2563eb"/>
                <circle cx="87" cy="15" r="2.5" fill="#2563eb"/>
                <circle cx="96" cy="15" r="2.5" fill="#2563eb"/>
            </g>
        </svg>
    `;

    const widget = document.createElement("div");
    widget.id = "cf-robot-widget";

    widget.innerHTML = `
        <section id="cf-chat-window"
                 role="dialog"
                 aria-label="CareerForge Career Assistant"
                 aria-modal="false">

            <header class="cf-chat-header">
                <div>
                    <div class="cf-chat-title">
                        CareerForge Assistant
                    </div>
                    <div class="cf-chat-subtitle">
                        Career guidance and interview practice
                    </div>
                </div>

                <button id="cf-chat-close"
                        type="button"
                        aria-label="Close chat">
                    &times;
                </button>
            </header>

            <div id="cf-chat-messages" aria-live="polite"></div>

            <form class="cf-chat-form" id="cf-chat-form">
                <input id="cf-chat-input"
                       type="text"
                       placeholder="Ask a career question..."
                       aria-label="Your message"
                       maxlength="500"
                       required>

                <button id="cf-chat-send" type="submit">
                    Send
                </button>
            </form>
        </section>

        <button id="cf-robot-button"
                type="button"
                aria-label="Open CareerForge Assistant"
                aria-expanded="false">
            ${robotIcon}
        </button>
    `;

    document.body.appendChild(widget);

    const chatWindow = document.getElementById("cf-chat-window");
    const robotButton = document.getElementById("cf-robot-button");
    const closeButton = document.getElementById("cf-chat-close");
    const messages = document.getElementById("cf-chat-messages");
    const chatForm = document.getElementById("cf-chat-form");
    const chatInput = document.getElementById("cf-chat-input");
    const sendButton = document.getElementById("cf-chat-send");

    function addMessage(text, sender) {
        const message = document.createElement("div");

        message.className = "cf-message " +
            (sender === "user"
                ? "cf-user-message"
                : "cf-bot-message");

        message.textContent = text;
        messages.appendChild(message);
        messages.scrollTop = messages.scrollHeight;
    }

    function openChat() {
        chatWindow.classList.add("cf-open");
        robotButton.setAttribute("aria-expanded", "true");

        if (!messages.hasChildNodes()) {
            addMessage(
                "Hi! 👋 I'm the CareerForge Assistant. I can help with resumes, job searches, skills and interview preparation. What would you like help with?",
                "bot"
            );
        }

        chatInput.focus();
    }

    function closeChat() {
        chatWindow.classList.remove("cf-open");
        robotButton.setAttribute("aria-expanded", "false");
        robotButton.focus();
    }

    function getReply(message) {
        const text = message.toLowerCase();

        if (/hello|hi\b|hey/.test(text)) {
            return "Hi! 😊 What would you like help with today: jobs, resumes, skills or interviews?";
        }

        if (/resume|cv/.test(text)) {
            return "For a strong resume, include your education, technical skills, projects, internships and contact details. Keep it clear and relevant to the job.";
        }

        if (/interview|mock/.test(text)) {
            return "Practise introducing yourself, explaining your project, answering role-related questions and describing how you solve problems. Try to answer with a short example.";
        }

        if (/job|vacanc|internship/.test(text)) {
            return "Open Find Jobs in CareerForge. Check the role, required skills, location and application deadline before applying. Never pay a recruiter to get a job.";
        }

        if (/skill|learn|course/.test(text)) {
            return "Start with the skills listed in your target job description. Practise them through a small project and add that project to your resume.";
        }

        if (/project/.test(text)) {
            return "For your project, be ready to explain the problem, the technologies used, the main features, how the data flows and what you personally developed.";
        }

        if (/thank/.test(text)) {
            return "You're welcome! 😊 Keep practising, one step at a time.";
        }

        return "I can help with resume tips, job searching, internships, skills and interview practice. Ask me about one of these topics. These are starter responses, not live AI-generated answers.";
    }

    robotButton.addEventListener("click", () => {
        if (chatWindow.classList.contains("cf-open")) {
            closeChat();
        } else {
            openChat();
        }
    });

    closeButton.addEventListener("click", closeChat);

    chatForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const text = chatInput.value.trim();

        if (!text) return;

        addMessage(text, "user");
        chatInput.value = "";
        sendButton.disabled = true;

        window.setTimeout(() => {
            addMessage(getReply(text), "bot");
            sendButton.disabled = false;
            chatInput.focus();
        }, 350);
    });
})();
