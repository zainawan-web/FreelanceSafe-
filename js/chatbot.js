
document.addEventListener("DOMContentLoaded", function () {

    const chatForm = document.getElementById("chatForm");
    const userMessage = document.getElementById("userMessage");
    const chatMessages = document.getElementById("chatMessages");

    // Display messages
    function addMessage(message, sender) {

        const messageDiv = document.createElement("div");

        messageDiv.classList.add(
            sender === "user" ? "user-message" : "bot-message"
        );

        messageDiv.textContent = message;

        chatMessages.appendChild(messageDiv);

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Send question to Python Flask backend
    async function sendMessage(question) {

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/chatbot",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        question: question
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.answer || "Something went wrong.");
            }

            addMessage(result.answer, "bot");

        } catch (error) {

            console.error("Chatbot Error:", error);

            addMessage(
                "Sorry! I cannot connect to the server. Please try again.",
                "bot"
            );

        }
    }

    // Handle user message
    chatForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const question = userMessage.value.trim();

        if (question === "") {
            return;
        }

        addMessage(question, "user");

        userMessage.value = "";

        sendMessage(question);

        userMessage.focus();

    });

});
