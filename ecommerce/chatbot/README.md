# ShopKiro Shopping Assistant Chatbot

A Python microservice that provides an AI-powered shopping assistant using the Strands Agents SDK with Amazon Bedrock Nova Pro.

## Prerequisites

- Python 3.11+
- AWS credentials with Bedrock access

## Install

```bash
cd ecommerce/chatbot
pip install -r requirements.txt
```

## Configuration

Set the following environment variables before running:

| Variable | Required | Default | Description |
|---|---|---|---|
| `AWS_ACCESS_KEY_ID` | Yes* | — | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | Yes* | — | AWS secret key |
| `AWS_SESSION_TOKEN` | No | — | AWS session token (for temporary credentials) |
| `AWS_BEARER_TOKEN_BEDROCK` | Yes* | — | Alternative: Bedrock bearer token |
| `BACKEND_API_URL` | No | `http://localhost:4000` | Node.js backend URL |
| `CHATBOT_PORT` | No | `8000` | Port to listen on |

*Either `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY` **or** `AWS_BEARER_TOKEN_BEDROCK` must be set.

## Run

```bash
python main.py
```

The service starts on port 8000 by default. Make sure the Node.js backend is running on port 4000 first.

## API

### `POST /chat`

Send a message to the shopping assistant.

```json
// Request
{ "message": "What headphones do you have?", "session_id": "optional-uuid" }

// Response 200
{ "reply": "We have...", "session_id": "uuid" }

// Response 400
{ "error": "message field is required" }
```

### `GET /health`

Check service and backend health.

```json
{ "status": "ok", "backend": "ok" }
```

## Run Tests

```bash
pytest tests/
```
