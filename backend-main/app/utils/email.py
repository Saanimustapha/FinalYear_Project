from fastapi_mail import FastMail, MessageSchema, ConnectionConfig 
from fastapi import HTTPException
from app.services.config import Settings
import random
from app.utils.auth import store_verification_code
from fastapi_mail import MessageSchema, MessageType
import os


settings = Settings()
# FastAPI-Mail Configuration
conf = ConnectionConfig(
    MAIL_USERNAME=settings.MAIL_USERNAME,
    MAIL_PASSWORD=settings.MAIL_PASSWORD,
    MAIL_FROM=settings.EMAIL_FROM,
    MAIL_FROM_NAME=settings.MAIL_FROM_NAME,
    MAIL_SERVER=settings.MAIL_SERVER,
    MAIL_PORT=settings.MAIL_PORT,
    MAIL_STARTTLS=settings.MAIL_STARTTLS,  # Set to True for recommended TLS encryption
    MAIL_SSL_TLS=settings.MAIL_SSL_TLS   # Set to False to avoid SSL usage
)

fm = FastMail(conf)

async def send_email_verification(email: str, token: str):
    subject = "Email Verification"
    # Generate a 6-digit verification code
    verification_code = random.randint(100000, 999999)
    print(f"Verification code for {email}: {verification_code}")

    # Store the verification code for later validation
    await store_verification_code(email, verification_code)

    message = MessageSchema(
    subject=subject,
    recipients=[email],
    body=f"""
    <html>
    <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
        <table width="100%" cellspacing="0" cellpadding="0">
            <tr>
                <td style="text-align: center; padding-bottom: 20px;">
                    <h2 style="color: #2C3E50;">Welcome to EduGaze!</h2>
                </td>
            </tr>
            <tr>
                <td>
                    <div style="background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);">
                        <h3 style="color: #2C3E50;">Your Email Verification Code</h3>
                        <p style="font-size: 16px; color: #34495E;">
                            Dear User,<br><br>
                            Thank you for registering with EduGaze. To complete your registration, please use the following verification code:
                        </p>
                        <div style="background-color: #EAF1F4; padding: 15px; text-align: center; border-radius: 6px; font-size: 18px; font-weight: bold; color: #2980B9;">
                            {verification_code}
                        </div>
                        <p style="font-size: 16px; color: #34495E;">
                            Please enter the verification code on the website to verify your email address. If you did not request this, please ignore this email.
                        </p>
                        <br>
                        <p style="font-size: 14px; color: #7F8C8D;">
                            Best regards,<br>
                            The EduGaze Team
                        </p>
                    </div>
                </td>
            </tr>
            <tr>
                <td style="text-align: center; padding-top: 20px;">
                    <p style="font-size: 12px; color: #BDC3C7;">This is an automated message, please do not reply to this email.</p>
                </td>
            </tr>
        </table>
    </body>
    </html>
    """,
    subtype="html" 
)


    try:
        # Send the email asynchronously
        await fm.send_message(message)
        print("Email sent successfully!")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to send email: {str(e)}")
    

async def send_engagement_report(email: str, file_path: str):
    subject = "EduGaze Engagement Report"

    body = f"""
    <html>
    <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
        <div style="background-color: #ffffff; padding: 20px; border-radius: 8px;">
            <h3 style="color: #2C3E50;">Hello Lecturer,</h3>
            <p style="font-size: 16px; color: #34495E;">
                Please find attached the student engagement summary generated from your recent lecture session.
            </p>
            <p style="font-size: 14px; color: #7F8C8D;">
                Best regards,<br>The EduGaze Team
            </p>
        </div>
    </body>
    </html>
    """

    try:
        # Read the CSV file content
        with open(file_path, "rb") as f:
            file_data = f.read()

        # Prepare message with attachment
        message = MessageSchema(
            subject=subject,
            recipients=[email],
            body=body,
            subtype=MessageType.html,
            attachments=[file_path]
        )

        await fm.send_message(message)
        print(f"Engagement report sent to {email} successfully.")
        
        # Always try to delete the file afterwards
        if os.path.exists(file_path):
            os.remove(file_path)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to send report: {str(e)}")