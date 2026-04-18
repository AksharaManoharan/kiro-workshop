# main.py — FastAPI application entry point
import logging
import traceback

from dotenv import load_dotenv
load_dotenv()  # loads .env from the current directory before config is read

import httpx
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from agent import invoke_agent
from config import load_config

logger = logging.getLogger(__name__)

settings = load_config()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)


class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None


@app.post("/chat")
async def chat(request: ChatRequest):
    if not request.message or not request.message.strip():
        return JSONResponse(status_code=400, content={"error": "message field is required"})

    try:
        reply, session_id = invoke_agent(request.message, request.session_id)
        return {"reply": reply, "session_id": session_id}
    except Exception as e:
        logger.error("Agent error:\n%s", traceback.format_exc())
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.get("/health")
async def health():
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            await client.get(f"{settings.backend_api_url}/api/products")
        backend_status = "ok"
    except Exception:
        backend_status = "unreachable"

    return {"status": "ok", "backend": backend_status}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=settings.chatbot_port)
