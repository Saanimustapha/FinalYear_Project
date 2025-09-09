import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://root:foWac1KrbZBf3SYN@cluster0.irq1c.mongodb.net/")
DB_NAME = os.getenv("DB_NAME", "edugaze")
JWT_SECRET = os.getenv("JWT_SECRET", "secret")
EMAIL_FROM = os.getenv("EMAIL_FROM", "nikkibrowm297@gmail.com")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD", "elunmgdbwfapqqvs")
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
