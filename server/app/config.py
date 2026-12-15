
import os
from pathlib import Path
from dotenv import load_dotenv

# Locate the server directory
BASE_DIR = Path(__file__).resolve().parent.parent

# Load the environment file
load_dotenv(BASE_DIR / ".env")


class Settings:

    def __init__(self):
        self.APP_NAME = os.getenv(
            "APP_NAME", "Seekora"
        )

        self.APP_VERSION = os.getenv(
            "APP_VERSION", "1.0.0"
        )

        self.DEBUG = os.getenv(
            "DEBUG", "False"
        ).lower() == "true"

        self.DATABASE_URL = os.getenv("DATABASE_URL")

        if not self.DATABASE_URL:
            raise ValueError(
                "DATABASE_URL is missing in .env"
            )


settings = Settings()
