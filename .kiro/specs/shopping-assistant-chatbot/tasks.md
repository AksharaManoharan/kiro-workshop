# Implementation Plan: Shopping Assistant Chatbot

## Overview

Build the `ecommerce/chatbot/` Python microservice (FastAPI + Strands Agents SDK) and the React `ChatWidget` frontend component. Tasks proceed from project scaffolding → config → tools → agent → HTTP API → frontend integration.

## Tasks

- [x] 1. Scaffold project structure and dependencies
  - Create `ecommerce/chatbot/` directory with `main.py`, `config.py`, `agent.py`, `tools.py`, and `tests/` package
  - Create `requirements.txt` with: `fastapi`, `uvicorn`, `httpx`, `strands-agents`, `strands-agents-tools`, `boto3`, `pytest`, `pytest-asyncio`, `httpx[test]`, `hypothesis`, `respx`
  - Create `README.md` with install and run instructions (`pip install -r requirements.txt` + `python main.py`)
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 2. Implement configuration loading and validation
  - [x] 2.1 Implement `config.py` with `Settings` dataclass and `load_config()` function
    - Read `BACKEND_API_URL` (default `http://localhost:4000`) and `CHATBOT_PORT` (default `8000`) from env
    - Read `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `AWS_BEARER_TOKEN_BEDROCK` from env
    - Call `SystemExit(1)` with descriptive stderr message if neither `AWS_ACCESS_KEY_ID` nor `AWS_BEARER_TOKEN_BEDROCK` is set
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [ ]* 2.2 Write unit tests for config validation (`tests/test_config.py`)
    - Test missing credentials raises `SystemExit`
    - Test defaults applied when env vars absent
    - Test both auth paths accepted
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [ ]* 2.3 Write property test for config env var reflection
    - **Property 1: Config values reflect environment variables or defaults**
    - **Validates: Requirements 1.3, 1.4**

- [x] 3. Implement tool definitions
  - [x] 3.1 Implement all seven tools in `tools.py` using `@tool` decorator and a module-level `httpx.Client`
    - `list_products`: `GET /api/products` → JSON string of product list
    - `get_product(product_id: int)`: `GET /api/products/{product_id}` → JSON string or `"Product not found"` on 404
    - `get_cart`: `GET /api/cart` → JSON string of cart items and total
    - `add_to_cart(product_id: int, quantity: int = 1)`: `POST /api/cart` → confirmation string
    - `update_cart_item(cart_item_id: int, quantity: int)`: `PUT /api/cart/{cart_item_id}` → confirmation string
    - `remove_from_cart(cart_item_id: int)`: `DELETE /api/cart/{cart_item_id}` → confirmation string
    - `clear_cart`: `DELETE /api/cart` → confirmation string
    - Catch `httpx.HTTPStatusError` and `httpx.RequestError`; always return a string, never raise
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

  - [ ]* 3.2 Write unit tests for tool error handling (`tests/test_tools.py`)
    - Test 404 on `get_product` returns not-found string
    - Test connection error returns descriptive error string
    - Test non-2xx backend status returns error string
    - _Requirements: 5.3, 5.4, 6.6_

  - [ ]* 3.3 Write property test: read tools return non-empty string for any backend payload
    - **Property 4: Read tools return non-empty string representation of backend data**
    - **Validates: Requirements 5.1, 6.1**

  - [ ]* 3.4 Write property test: get_product never raises
    - **Property 5: get_product returns product data or not-found message**
    - **Validates: Requirements 5.2, 5.3**

  - [ ]* 3.5 Write property test: tools never raise on backend error
    - **Property 6: Tools never raise — backend errors become error strings**
    - **Validates: Requirements 5.4, 6.6**

  - [ ]* 3.6 Write property test: cart mutation tools return confirmation string on success
    - **Property 7: Cart mutation tools return confirmation string on success**
    - **Validates: Requirements 6.2, 6.3, 6.4, 6.5**

- [x] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement agent initialization
  - [x] 5.1 Implement `agent.py` with `invoke_agent(message, session_id)` function
    - Create Strands `Agent` with `amazon.nova-pro-v1:0` model and all seven tools registered
    - Write system prompt identifying the assistant as ShopKiro shopping guide, instructing it to use tools for product/cart data and redirect off-topic questions
    - Manage in-memory `sessions: dict[str, list]` keyed by `session_id`; generate a new UUID when `session_id` is absent
    - Return `(reply: str, session_id: str)` tuple
    - _Requirements: 1.5, 7.1, 7.2, 7.3, 7.4_

- [x] 6. Implement FastAPI application and HTTP endpoints
  - [x] 6.1 Implement `main.py` with FastAPI app, CORS middleware, and both routes
    - Call `load_config()` at module level; configure `CORSMiddleware` to allow `http://localhost:3000`
    - `POST /chat`: validate non-empty `message` (return 400 if absent/whitespace), call `invoke_agent`, return `{reply, session_id}`; catch exceptions and return 500 with logged traceback
    - `GET /health`: probe `GET /api/products` on Backend_API with a short timeout; return `{status: "ok", backend: "ok"|"unreachable"}` always HTTP 200
    - Handle `OPTIONS /chat` preflight via CORSMiddleware (automatic with FastAPI)
    - Start Uvicorn on `settings.chatbot_port` when run as `__main__`
    - _Requirements: 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 3.1, 3.2, 3.3, 4.1, 4.2_

  - [ ]* 6.2 Write unit tests for HTTP endpoints (`tests/test_api.py`)
    - Test valid chat request returns 200 with `reply` and `session_id` fields
    - Test empty/absent message returns 400 with `error` field
    - Test agent exception returns 500 with `error` field
    - Test `/health` with mocked backend reachable returns `"backend": "ok"`
    - Test `/health` with mocked backend unreachable returns `"backend": "unreachable"` and still HTTP 200
    - Test CORS headers present on OPTIONS preflight to `/chat`
    - _Requirements: 2.1, 2.2, 2.3, 2.6, 3.1, 3.2, 3.3, 4.1, 4.2_

  - [ ]* 6.3 Write property test: empty/whitespace message always returns 400
    - **Property 3: Empty or absent message always returns HTTP 400 with error field**
    - **Validates: Requirements 2.3**

  - [ ]* 6.4 Write property test: valid chat requests always return reply and session_id
    - **Property 2: Valid chat requests always return reply and session_id**
    - **Validates: Requirements 2.2, 2.5**

- [x] 7. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement frontend ChatWidget component
  - [x] 8.1 Create `ecommerce/frontend/src/components/ChatWidget.jsx`
    - Floating button (bottom-right corner) toggles a chat popup panel open/closed
    - Store `sessionId` in component state; generate a UUID on first message send
    - On send, call `POST http://localhost:8000/chat` with `{message, session_id}` and append `reply` to message list
    - Dispatch `cart-updated` custom event on `window` after each assistant reply (so Navbar refreshes cart count)
    - Show a loading indicator while awaiting the reply
    - _Requirements: (frontend integration per design)_

  - [x] 8.2 Mount `<ChatWidget />` in `ecommerce/frontend/src/App.jsx`
    - Import and render `<ChatWidget />` alongside `<Navbar />` so it appears on every page
    - _Requirements: (frontend integration per design)_

- [x] 9. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests live in `tests/test_properties.py` and use Hypothesis with `max_examples=100`
- Unit tests are split across `tests/test_config.py`, `tests/test_api.py`, and `tests/test_tools.py`
- The chatbot service is started separately from the Node.js backend: `python main.py` from `ecommerce/chatbot/`
- All tools must return strings — never raise — so the agent can relay errors naturally in conversation
