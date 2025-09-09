from pydantic_settings import BaseSettings
import os

class Settings(BaseSettings):
    EMAIL_FROM: str = "nikkibrowm297@gmail.com"
    MAIL_SERVER: str= "smtp.gmail.com"
    MAIL_PORT: int = 587
    MAIL_USERNAME: str= "nikkibrowm297@gmail.com"
    MAIL_PASSWORD: str="elunmgdbwfapqqvs"
    MAIL_FROM_NAME: str= "EduGaze"
    MAIL_STARTTLS: bool = True
    MAIL_SSL_TLS: bool = False
    MAIL_DEBUG: int = 0
    SUPPRESS_SEND: int = 0
    USE_CREDENTIALS: bool = True
    VALIDATE_CERTS: bool = True
    TIMEOUT: int = 60
    USE_TLS: bool =True,  # Set to True for recommended TLS encryption
    USE_SSL: bool =False 
    JWT_SECRET: str = "secret"

    class Config:
        env_file = ".env"
        extra = "ignore"  # Allow extra fields if they are in your .env or other sources

    @classmethod
    def parse_bool(cls, value: str) -> bool:
        """
        Parse environment values as boolean. It handles both 'true'/'false' strings.
        """
        if isinstance(value, str):
            value = value.strip().lower()
            if value == 'true':
                return True
            elif value == 'false':
                return False
        return bool(value)  # Default behavior

    @classmethod
    def from_env(cls, values: dict) -> "Settings":
        """
        Override the `from_env` method to ensure proper boolean parsing
        """
        # Parse boolean values manually from the environment
        values['USE_TLS'] = cls.parse_bool(os.getenv('USE_TLS', 'true'))
        values['USE_SSL'] = cls.parse_bool(os.getenv('USE_SSL', 'false'))
        return super().from_env(values)


settings = Settings()