
/* =====================================================
   FREELANCESAFE - JAVASCRIPT
   Python + MySQL Backend Integration
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // 1. HELPER FUNCTION

    function showMessage(element, message, success = false) {
        if (!element) return;

        element.textContent = message;
        element.style.color = success ? "#16834a" : "#d33b3b";
    }


    // 2. REGISTRATION FORM - CONNECTED TO PYTHON + MYSQL

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {

        registerForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const name = document.getElementById("registerName").value.trim();
            const email = document.getElementById("registerEmail").value.trim();
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;
            const userType = document.getElementById("userType").value;
            const agreeTerms = document.getElementById("agreeTerms").checked;
            const status = document.getElementById("registerStatus");

            // Frontend validation

            if (name.length < 3) {
                showMessage(status, "Please enter a name with at least 3 characters.");
                return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showMessage(status, "Please enter a valid email address.");
                return;
            }

            if (password.length < 8) {
                showMessage(status, "Password must contain at least 8 characters.");
                return;
            }

            if (password !== confirmPassword) {
                showMessage(status, "Passwords do not match.");
                return;
            }

            if (userType === "") {
                showMessage(status, "Please select your account type.");
                return;
            }

            if (!agreeTerms) {
                showMessage(status, "Please agree to the Terms and Conditions.");
                return;
            }

            // Send registration information to Python backend

            const submitButton = registerForm.querySelector('button[type="submit"]');

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Creating Account...";
            }

            showMessage(status, "Creating your account. Please wait...", true);

            try {

                const response = await fetch("http://127.0.0.1:5000/api/register", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        full_name: name,
                        email: email,
                        password: password,
                        user_type: userType
                    })
                });

                const result = await response.json();

                if (response.ok && result.success) {

                    showMessage(status, result.message, true);

                    registerForm.reset();

                } else {

                    showMessage(
                        status,
                        result.message || "Registration failed. Please try again."
                    );

                }

            } catch (error) {

                console.error("Registration error:", error);

                showMessage(
                    status,
                    "Cannot connect to the server. Make sure your Python backend is running."
                );

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "Create Account";
                }

            }

        });

    }


const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const status = document.getElementById("loginStatus");

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage(status, "Please enter a valid email address.");
            return;
        }

        if (password.length < 8) {
            showMessage(status, "Password must contain at least 8 characters.");
            return;
        }

        try {
            showMessage(status, "Checking your account...", true);

            const response = await fetch("http://127.0.0.1:5000/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                showMessage(status, result.message, true);

                localStorage.setItem(
                    "freelancesafeUser",
                    JSON.stringify(result.user)
                );

               setTimeout(function () {

    if (result.user.user_type === "freelancer") {

        window.location.href = "freelancer-dashboard.html";

    } else if (result.user.user_type === "client") {

        window.location.href = "client-dashboard.html";

    } else {

        window.location.href = "../index.html";

    }

}, 1500);
            } else {
                showMessage(
                    status,
                    result.message || "Login failed."
                );
            }

        } catch (error) {
            console.error("Login error:", error);

            showMessage(
                status,
                "Cannot connect to the server. Please start your Python backend."
            );
        }
    });
}



    // 4. SHOW / HIDE PASSWORD

    const passwordFields = [
        "loginPassword",
        "registerPassword",
        "confirmPassword"
    ];

    passwordFields.forEach(function (fieldId) {

        const field = document.getElementById(fieldId);

        if (!field) return;

        const toggle = document.createElement("button");

        toggle.type = "button";
        toggle.textContent = "Show password";
        toggle.style.marginTop = "8px";
        toggle.style.padding = "5px 0";
        toggle.style.border = "none";
        toggle.style.background = "transparent";
        toggle.style.color = "#ad8945";
        toggle.style.fontWeight = "bold";

        field.insertAdjacentElement("afterend", toggle);

        toggle.addEventListener("click", function () {

            if (field.type === "password") {
                field.type = "text";
                toggle.textContent = "Hide password";
            } else {
                field.type = "password";
                toggle.textContent = "Show password";
            }

        });

    });


    // 5. CONTACT FORM - NOT CONNECTED YET

    
    
const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("contactName").value.trim();
        const email = document.getElementById("contactEmail").value.trim();
        const subject = document.getElementById("contactSubject").value.trim();
        const message = document.getElementById("contactMessage").value.trim();
        const status = document.getElementById("contactStatus");

        if (name.length < 3) {
            showMessage(status, "Please enter your full name.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage(status, "Please enter a valid email address.");
            return;
        }

        if (subject.length < 3) {
            showMessage(status, "Please enter a valid subject.");
            return;
        }

        if (message.length < 10) {
            showMessage(status, "Your message must contain at least 10 characters.");
            return;
        }

        const submitButton = contactForm.querySelector('button[type="submit"]');

        try {
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Sending...";
            }

            showMessage(status, "Sending your message...", true);

            const response = await fetch("http://127.0.0.1:5000/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    full_name: name,
                    email: email,
                    subject: subject,
                    message: message
                })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                showMessage(status, result.message, true);
                contactForm.reset();
            } else {
                showMessage(status, result.message || "Message could not be sent.");
            }

        } catch (error) {
            console.error("Contact form error:", error);

            showMessage(
                status,
                "Cannot connect to the server. Please start your Python backend."
            );

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Send Message";
            }
        }
    });
}


    // 6. FORGOT PASSWORD

    const forgotPassword = document.getElementById("forgotPassword");

    if (forgotPassword) {

        forgotPassword.addEventListener("click", function (event) {

            event.preventDefault();

            alert("Password recovery will be available after backend integration.");

        });

    }


    // 7. MOBILE NAVIGATION

    const navbar = document.querySelector(".navbar");
    const navContainer = document.querySelector(".nav-container");

    if (navbar && navContainer) {

        const menuButton = document.createElement("button");

        menuButton.type = "button";
        menuButton.className = "mobile-menu-button";
        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-label", "Toggle navigation");
        menuButton.setAttribute("aria-expanded", "false");

        const logo = navContainer.querySelector(".logo");

        if (logo) {
            logo.insertAdjacentElement("afterend", menuButton);
        } else {
            navContainer.prepend(menuButton);
        }

        menuButton.addEventListener("click", function () {

            navbar.classList.toggle("menu-open");

            const isOpen = navbar.classList.contains("menu-open");

            menuButton.textContent = isOpen ? "✕" : "☰";
            menuButton.setAttribute("aria-expanded", String(isOpen));

        });

    }

});
