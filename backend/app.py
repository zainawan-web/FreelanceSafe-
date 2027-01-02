
import os
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash

from db import get_db_connection


# =====================================
# FLASK CONFIGURATION
# =====================================

app = Flask(__name__)
CORS(app)

BASE_DIR = Path(__file__).resolve().parent.parent


# =====================================
# WEBSITE FRONTEND ROUTES
# =====================================

@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/pages/<path:filename>")
def pages(filename):
    return send_from_directory(BASE_DIR / "pages", filename)


@app.route("/css/<path:filename>")
def css(filename):
    return send_from_directory(BASE_DIR / "css", filename)


@app.route("/js/<path:filename>")
def javascript(filename):
    return send_from_directory(BASE_DIR / "js", filename)


# =====================================
# TEST API
# =====================================

@app.route("/api/test")
def test():
    return jsonify({
        "success": True,
        "message": "FreelanceSafe API is working!"
    })


# =====================================
# USER REGISTRATION API
# =====================================

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    full_name = data.get("full_name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    user_type = data.get("user_type", "")

    if len(full_name) < 3:
        return jsonify({
            "success": False,
            "message": "Name must contain at least 3 characters."
        }), 400

    if not email or "@" not in email:
        return jsonify({
            "success": False,
            "message": "Please enter a valid email."
        }), 400

    if len(password) < 8:
        return jsonify({
            "success": False,
            "message": "Password must contain at least 8 characters."
        }), 400

    if user_type not in ["client", "freelancer"]:
        return jsonify({
            "success": False,
            "message": "Please select a valid account type."
        }), 400

    password_hash = generate_password_hash(password)
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        sql = """
            INSERT INTO users
            (full_name, email, password_hash, user_type)
            VALUES (%s, %s, %s, %s)
        """

        cursor.execute(sql, (
            full_name,
            email,
            password_hash,
            user_type
        ))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Your FreelanceSafe account was created successfully!"
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        print("Registration error:", error)

        return jsonify({
            "success": False,
            "message": "Registration failed. This email may already be registered."
        }), 400

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================
# USER LOGIN API
# =====================================

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "success": False,
            "message": "Please enter your email and password."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (email,)
        )

        user = cursor.fetchone()

        if not user or not check_password_hash(
            user["password_hash"], password
        ):
            return jsonify({
                "success": False,
                "message": "Incorrect email or password."
            }), 401

        return jsonify({
            "success": True,
            "message": "Login successful! Welcome to FreelanceSafe.",
            "user": {
                "id": user["id"],
                "full_name": user["full_name"],
                "email": user["email"],
                "user_type": user["user_type"]
            }
        }), 200

    except Exception as error:
        print("Login error:", error)

        return jsonify({
            "success": False,
            "message": "Unable to log in. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================
# CONTACT FORM API
# =====================================

@app.route("/api/contact", methods=["POST"])
def contact():
    data = request.get_json(silent=True) or {}

    full_name = data.get("full_name", "").strip()
    email = data.get("email", "").strip().lower()
    subject = data.get("subject", "").strip()
    message = data.get("message", "").strip()

    if len(full_name) < 3:
        return jsonify({
            "success": False,
            "message": "Please enter your full name."
        }), 400

    if not email or "@" not in email:
        return jsonify({
            "success": False,
            "message": "Please enter a valid email."
        }), 400

    if len(subject) < 3 or len(message) < 10:
        return jsonify({
            "success": False,
            "message": "Please enter a valid subject and message."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        sql = """
            INSERT INTO contact_messages
            (full_name, email, subject, message)
            VALUES (%s, %s, %s, %s)
        """

        cursor.execute(sql, (
            full_name,
            email,
            subject,
            message
        ))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Your message has been sent successfully!"
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        print("Contact error:", error)

        return jsonify({
            "success": False,
            "message": "Unable to send your message. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================
# FREELANCESAFE FAQ CHATBOT API
# =====================================

@app.route("/api/chatbot", methods=["POST"])
def chatbot():
    data = request.get_json(silent=True) or {}

    question = data.get("question", "").strip().lower()

    if not question:
        return jsonify({
            "success": False,
            "answer": "Please enter your question."
        }), 400

    if "register" in question or "sign up" in question:
        answer = "To register, open the Register page, enter your details, select your account type and submit the form."

    elif "login" in question or "sign in" in question:
        answer = "To log in, open the Login page and enter your registered email and password."

    elif "freelancer" in question:
        answer = "Visit the Find Freelancers page to explore freelancers."

    elif "project" in question:
        answer = "Visit the Projects page to explore available projects."

    elif "payment" in question or "pay" in question:
        answer = "For payment-related assistance, please contact our support team. Do not share your banking passwords in chat."

    elif "contact" in question or "support" in question:
        answer = "Visit our Contact page to send a message to the FreelanceSafe support team."

    elif "hello" in question or "hi" in question:
        answer = "Hello! Welcome to FreelanceSafe. How can I help you?"

    else:
        answer = "Sorry, I don't know that answer yet. Please visit our Contact page for assistance."

    return jsonify({
        "success": True,
        "answer": answer
    })


# =====================================
# RUN APPLICATION
# =====================================

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
