
import os
import mysql.connector
from pathlib import Path
from dotenv import load_dotenv

# Load local .env file when running on your computer
BASE_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BASE_DIR / ".env"

load_dotenv(ENV_FILE)


def get_db_connection():

    connection = mysql.connector.connect(
        host=os.getenv("DB_HOST") or os.getenv("MYSQLHOST", "localhost"),

        user=os.getenv("DB_USER") or os.getenv("MYSQLUSER", "root"),

        password=os.getenv("DB_PASSWORD") or os.getenv("MYSQLPASSWORD", ""),

        database=os.getenv("DB_NAME") or os.getenv("MYSQLDATABASE", "freelancesafe_db"),

        port=int(os.getenv("DB_PORT") or os.getenv("MYSQLPORT", "3306"))
    )

    return connection


if __name__ == "__main__":
    try:
        connection = get_db_connection()
        print("FreelanceSafe connected to MySQL successfully!")
        connection.close()

    except mysql.connector.Error as error:
        print("MySQL connection failed:", error)
