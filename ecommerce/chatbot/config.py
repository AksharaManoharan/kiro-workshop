# config.py — Configuration loading and validation
import os
import sys
from dataclasses import dataclass


@dataclass
class Settings:
    backend_api_url: str
    chatbot_port: int
    aws_access_key_id: str | None
    aws_secret_access_key: str | None
    aws_session_token: str | None
    aws_bearer_token_bedrock: str | None


def load_config() -> Settings:
    backend_api_url = os.environ.get("BACKEND_API_URL", "http://localhost:4000")

    chatbot_port_raw = os.environ.get("CHATBOT_PORT", "8000")
    try:
        chatbot_port = int(chatbot_port_raw)
    except ValueError:
        print(
            f"Error: CHATBOT_PORT must be a valid integer, got '{chatbot_port_raw}'",
            file=sys.stderr,
        )
        sys.exit(1)

    aws_access_key_id = os.environ.get("AWS_ACCESS_KEY_ID") or None
    aws_secret_access_key = os.environ.get("AWS_SECRET_ACCESS_KEY") or None
    aws_session_token = os.environ.get("AWS_SESSION_TOKEN") or None
    aws_bearer_token_bedrock = os.environ.get("AWS_BEARER_TOKEN_BEDROCK") or None

    if aws_access_key_id is None and aws_bearer_token_bedrock is None:
        print(
            "Error: AWS credentials are required. Set either AWS_ACCESS_KEY_ID "
            "(with optional AWS_SECRET_ACCESS_KEY and AWS_SESSION_TOKEN) or "
            "AWS_BEARER_TOKEN_BEDROCK.",
            file=sys.stderr,
        )
        sys.exit(1)

    return Settings(
        backend_api_url=backend_api_url,
        chatbot_port=chatbot_port,
        aws_access_key_id=aws_access_key_id,
        aws_secret_access_key=aws_secret_access_key,
        aws_session_token=aws_session_token,
        aws_bearer_token_bedrock=aws_bearer_token_bedrock,
    )
