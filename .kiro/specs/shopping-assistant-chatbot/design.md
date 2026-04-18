# Design Document: Shopping Assistant Chatbot

## Overview

The Shopping Assistant Chatbot is an independent Python microservice (`ecommerce/chatbot/`) that exposes an HTTP API consumed by a React popup chat UI embedded in the existing ShopKiro frontend. It uses the Strands Agents SDK with Amazon Bedrock Nova Pro (`amazon.nova-pro-v1:0`) as the LLM, and integrates with the existing Node.js backend (port 4000) via seven registered tools that cover product browsing and cart management.

The service is stateless at the HTTP layer — conversation history is managed per-session in memory using a dictionary keyed by `session_id`. The frontend generates or reuses a `session_id` (UUID) to maintain conversation continuity across requests.

### Key Design Decisions

- **Strands Agents SDK** is used as the agent framework rather than building raw Bedrock calls, because it provides built-in tool dispatch, conversation history management, and a clean `@tool` decorator pattern.
- **In-memory session store** (Python dict) is sufficient for a single-user dev app; no persistence layer is needed.
- **FastAPI** is chosen as the HTTP framework for its async support, automatic request validation via Pydantic, and built-in OpenAPI docs — a better fit than Flask for an async agent workload.
- **`httpx`** is used for Backend_API calls from tools because it supports both sync and async modes and is the idiomatic choice alongside FastAPI.
- **CORS** is handled by FastAPI's `CORSMiddleware`, mirroring how the Node.js backend uses the `cors` package.

---

## Architecture

```mermaid
graph TD
    Browser["Browser\n(React 18 + Vite, :3000)"]
    ChatbotService["Chatbot Service\n(Python/FastAPI, :8000)"]
    BackendAPI["Backend API\n(Node.js/Express, :4000)"]
    Bedrock["Amazon Bedrock\nNova Pro"]
    SQLite["SQLite DB\n(shop.db)"]

    Browser -- "POST /chat\nGET /health" --> ChatbotService
    ChatbotService -- "Agent.invoke()" --> Bedrock
    ChatbotService -- "Tool HTTP calls\n(httpx)" --> BackendAPI
    BackendAPI --> SQLite
```

### Request Flow

```mermaid
sequenceDiagram
    participant FE as Frontend (React)
    participant CS as Chatbot Service
    participant Agent as Strands Agent
    participant BE as Backend API
    participant LLM as Bedrock Nova Pro

    FE->>CS: POST /chat {message, session_id?}
    CS->>CS: Validate request, resolve session
    CS->>Agent: agent.invoke(message, session_id)
    Agent->>LLM: Send message + history + tools
    LLM-->>Agent: Tool call request (e.g. list_products)
    Agent->>BE: GET /api/products
    BE-->>Agent: [{id, name, price, ...}]
    Agent->>LLM: Tool result
    LLM-->>Agent: Final text reply
    Agent-->>CS: reply string
    CS-->>FE: {reply, session_id}
```

---

## Components and Interfaces

### 1. `main.py` — FastAPI Application Entry Point

Responsibilities:
- Reads and validates environment variables at startup
- Initializes the Strands Agent with system prompt and tools
- Registers HTTP routes (`POST /chat`, `GET /health`)
- Configures CORS middleware
- Starts Uvicorn server

### 2. `agent.py` — Agent Initialization

Responsibilities:
- Creates the Strands `Agent` instance with Nova Pro model ID
- Registers all seven tools
- Provides the system prompt string
- Exposes `invoke_agent(message, session_id)` function that manages the session store

### 3. `tools.py` — Tool Definitions

Seven tools implemented as Python functions decorated with `@tool` from the Strands SDK:

| Tool | HTTP Call | Parameters |
|---|---|---|
| `list_products` | `GET /api/products` | none |
| `get_product` | `GET /api/products/{product_id}` | `product_id: int` |
| `get_cart` | `GET /api/cart` | none |
| `add_to_cart` | `POST /api/cart` | `product_id: int, quantity: int = 1` |
| `update_cart_item` | `PUT /api/cart/{cart_item_id}` | `cart_item_id: int, quantity: int` |
| `remove_from_cart` | `DELETE /api/cart/{cart_item_id}` | `cart_item_id: int` |
| `clear_cart` | `DELETE /api/cart` | none |

Each tool:
- Uses a module-level `httpx.Client` pointed at `BACKEND_API_URL`
- Returns a plain string (success message or error description) so the Agent can relay it naturally
- Catches `httpx.RequestError` and returns a descriptive error string rather than raising

### 4. `config.py` — Configuration

Reads environment variables and exposes a `Settings` dataclass:

```python
@dataclass
class Settings:
    backend_api_url: str   # BACKEND_API_URL, default "http://localhost:4000"
    chatbot_port: int      # CHATBOT_PORT, default 8000
    aws_access_key_id: str | None
    aws_secret_access_key: str | None
    aws_session_token: str | None
    aws_bearer_token_bedrock: str | None
```

Validation: raises `SystemExit` with a descriptive message if neither `AWS_ACCESS_KEY_ID` nor `AWS_BEARER_TOKEN_BEDROCK` is present.

### 5. Frontend Chat Component

A new `ChatWidget` React component added to the existing frontend:

- Floating button (bottom-right) toggles a chat popup panel
- Stores `sessionId` in component state (generated client-side as a UUID on first message)
- Calls `POST http://localhost:8000/chat` directly (not proxied through `/api` since it's a separate service)
- Dispatches `cart-updated` custom event after any assistant reply that likely modified the cart, so `Navbar` refreshes the cart count

**Files added/modified:**
- `ecommerce/frontend/src/components/ChatWidget.jsx` (new)
- `ecommerce/frontend/src/App.jsx` (add `<ChatWidget />` alongside `<Navbar />`)

---

## Data Models

### POST /chat — Request

```json
{
  "message": "What headphones do you have?",
  "session_id": "a1b2c3d4-..."   // optional
}
```

### POST /chat — Response (200)

```json
{
  "reply": "We have the Wireless Headphones for $79.99...",
  "session_id": "a1b2c3d4-..."
}
```

### POST /chat — Error Response (400 / 500)

```json
{
  "error": "message field is required"
}
```

### GET /health — Response (200)

```json
{
  "status": "ok",
  "backend": "ok"
}
```

### Session Store (in-memory)

```python
# Dict[session_id: str, conversation_history: list]
sessions: dict[str, list] = {}
```

The Strands Agent accepts a `session_id` parameter; the service passes it through so the SDK manages history internally per session.

### Tool Return Types

All tools return `str`. Examples:

- `list_products` → JSON-serialized list of product dicts
- `get_product` → JSON-serialized product dict with reviews, or `"Product not found"` on 404
- `add_to_cart` → `"Added 2x Wireless Headphones to cart"` or backend error message
- Backend unreachable → `"Error: could not reach the shop backend. Please try again later."`

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Config values reflect environment variables or defaults

*For any* combination of environment variable values (including absent), the `Settings` object produced by `load_config()` should have `backend_api_url` equal to the provided `BACKEND_API_URL` value or `"http://localhost:4000"` when absent, and `chatbot_port` equal to the provided `CHATBOT_PORT` value or `8000` when absent.

**Validates: Requirements 1.3, 1.4**

### Property 2: Valid chat requests always return reply and session_id

*For any* non-empty message string (with or without a session_id), a `POST /chat` request should return HTTP 200 with a JSON body containing both a non-empty `reply` string and a non-empty `session_id` string.

**Validates: Requirements 2.2, 2.5**

### Property 3: Empty or absent message always returns HTTP 400 with error field

*For any* request to `POST /chat` where the `message` field is absent, null, or composed entirely of whitespace, the response should be HTTP 400 with a JSON body containing a non-empty `error` field.

**Validates: Requirements 2.3**

### Property 4: Read tools return non-empty string representation of backend data

*For any* response payload returned by the Backend_API for `list_products` or `get_cart`, the corresponding tool should return a non-empty string that contains the data from the backend response (e.g., product names, prices, cart totals).

**Validates: Requirements 5.1, 6.1**

### Property 5: get_product returns product data or not-found message

*For any* `product_id`, calling `get_product` should return either a non-empty string containing the product details (when the backend returns 200) or a string containing a "not found" indicator (when the backend returns 404). The tool must never raise an exception.

**Validates: Requirements 5.2, 5.3**

### Property 6: Tools never raise — backend errors become error strings

*For any* tool call where the Backend_API returns an HTTP error status or is unreachable (connection refused, timeout), the tool should return a non-empty error string rather than raising an exception.

**Validates: Requirements 5.4, 6.6**

### Property 7: Cart mutation tools return confirmation string on success

*For any* valid inputs to `add_to_cart`, `update_cart_item`, `remove_from_cart`, or `clear_cart`, when the Backend_API returns a success response, the tool should return a non-empty confirmation string.

**Validates: Requirements 6.2, 6.3, 6.4, 6.5**

---

## Error Handling

### Startup Errors

| Condition | Behavior |
|---|---|
| Neither `AWS_ACCESS_KEY_ID` nor `AWS_BEARER_TOKEN_BEDROCK` set | `SystemExit(1)` with descriptive message printed to stderr |
| `CHATBOT_PORT` is not a valid integer | `SystemExit(1)` with descriptive message |

### Request Errors

| Condition | HTTP Status | Response Body |
|---|---|---|
| `message` absent or empty/whitespace | 400 | `{"error": "message field is required"}` |
| Agent raises any exception | 500 | `{"error": "<exception message>"}` + full traceback logged |

### Tool Errors

All tools follow a consistent error-handling pattern:

```python
try:
    response = client.get(f"{BACKEND_API_URL}/api/products")
    response.raise_for_status()
    return response.text
except httpx.HTTPStatusError as e:
    return f"Error {e.response.status_code}: {e.response.json().get('error', 'Unknown error')}"
except httpx.RequestError:
    return "Error: could not reach the shop backend. Please try again later."
```

Tools never propagate exceptions to the Agent — they always return a string. This ensures the Agent can relay the error to the user in natural language.

### Health Check

The `/health` endpoint catches all exceptions from the backend probe and returns `"backend": "unreachable"` rather than propagating errors. It always returns HTTP 200.

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. Unit tests cover specific examples, integration points, and error conditions. Property-based tests verify universal correctness across all valid inputs.

### Unit Tests (`ecommerce/chatbot/tests/`)

- `test_config.py` — startup validation: missing credentials raises SystemExit, defaults are applied
- `test_api.py` — HTTP endpoint examples: valid chat request shape, 400 on empty message, 500 on agent error, health check with mocked backend reachable/unreachable, CORS headers on OPTIONS preflight
- `test_tools.py` — tool error handling examples: 404 returns not-found string, connection error returns error string, backend error status returns error string

### Property-Based Tests (`ecommerce/chatbot/tests/test_properties.py`)

Property-based testing library: **Hypothesis** (Python)

Each property test runs a minimum of 100 iterations (Hypothesis default `max_examples=100`).

Tag format in test comments: `# Feature: shopping-assistant-chatbot, Property N: <property_text>`

| Test Function | Design Property | Strategy |
|---|---|---|
| `test_config_reflects_env_vars` | Property 1 | Generate random URL strings and port integers; verify Settings fields match |
| `test_valid_chat_returns_reply_and_session_id` | Property 2 | Generate random non-empty strings as messages; mock agent; verify response shape |
| `test_empty_message_returns_400` | Property 3 | Generate whitespace-only and empty strings; verify 400 + error field |
| `test_read_tools_return_string` | Property 4 | Generate random product/cart lists; mock httpx; verify non-empty string returned |
| `test_get_product_never_raises` | Property 5 | Generate random product_id integers; mock 200 and 404 responses; verify string returned |
| `test_tools_never_raise_on_backend_error` | Property 6 | Generate random HTTP error codes and connection errors; verify string returned, no exception |
| `test_cart_mutation_tools_return_confirmation` | Property 7 | Generate valid inputs for each mutation tool; mock success response; verify non-empty string |

**Property Test Configuration:**

```python
from hypothesis import given, settings, strategies as st

@settings(max_examples=100)
@given(st.text(min_size=1).filter(lambda s: s.strip()))
def test_valid_chat_returns_reply_and_session_id(message):
    # Feature: shopping-assistant-chatbot, Property 2: valid chat requests always return reply and session_id
    ...
```

### Test Dependencies

```
pytest
pytest-asyncio
httpx[test]   # TestClient for FastAPI
hypothesis
respx         # httpx mock library for tool tests
```
