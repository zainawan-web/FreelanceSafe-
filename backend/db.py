
import mysql.connector
import os
from pathlib import Path
from dotenv import load_dotenv

# Find the .env file in the main FreelanceSafe folder
BASE_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BASE_DIR / ".env"

load_dotenv(ENV_FILE)


def get_db_connection():
    connection = mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME", "freelancesafe_db")
    )

    return connection


if __name__ == "__main__":
    try:
        connection = get_db_connection()
        print("FreelanceSafe connected to MySQL successfully!")
        connection.close()

    except mysql.connector.Error as error:
        print("MySQL connection failed:", error)
