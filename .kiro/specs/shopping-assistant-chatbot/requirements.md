# Requirements Document

## Introduction

The Shopping Assistant Chatbot is an independent Python microservice for the ShopKiro e-commerce app. It exposes an HTTP API consumed by a frontend popup chat UI, uses the Strands Agents SDK with Amazon Bedrock Nova Pro as the LLM, and integrates with the existing Node.js backend (port 4000) to browse products, view product details, and manage the shopping cart on behalf of the user through natural language conversation.

## Glossary

- **Chatbot_Service**: The Python HTTP service running on port 8000 that hosts the shopping assistant.
- **Agent**: The Strands Agents SDK agent instance backed by Amazon Bedrock Nova Pro.
- **Backend_API**: The existing Node.js/Express service running on port 4000 that manages products and cart.
- **Tool**: A callable function registered with the Agent that wraps a Backend_API endpoint.
- **Session**: A single continuous conversation between a user and the Agent, identified by a session ID.
- **Frontend**: The React 18 + Vite application running on port 3000 that renders the chat popup UI.
- **Nova_Pro**: The `amazon.nova-pro-v1:0` model on Amazon Bedrock used as the Agent's LLM.
- **AWS_Credentials**: Environment variables (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`) used to authenticate with AWS services.
- **Bearer_Token**: The `AWS_BEARER_TOKEN_BEDROCK` environment variable used as an alternative authentication method for Amazon Bedrock.

---

## Requirements

### Requirement 1: Service Initialization and Configuration

**User Story:** As a developer, I want the Chatbot_Service to start up with validated configuration, so that misconfigured deployments fail fast with clear error messages.

#### Acceptance Criteria

1. THE Chatbot_Service SHALL read AWS authentication from environment variables at startup, supporting either `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY` (with optional `AWS_SESSION_TOKEN`) or `AWS_BEARER_TOKEN_BEDROCK` as the authentication method.
2. IF neither `AWS_ACCESS_KEY_ID` nor `AWS_BEARER_TOKEN_BEDROCK` is set at startup, THEN THE Chatbot_Service SHALL exit with a non-zero status code and a descriptive error message.
3. THE Chatbot_Service SHALL read the Backend_API base URL from the `BACKEND_API_URL` environment variable, defaulting to `http://localhost:4000` when the variable is not set.
4. THE Chatbot_Service SHALL read the HTTP listen port from the `CHATBOT_PORT` environment variable, defaulting to `8000` when the variable is not set.
5. THE Chatbot_Service SHALL initialize the Agent using Nova_Pro as the model before accepting any HTTP requests.

---

### Requirement 2: HTTP API — Chat Endpoint

**User Story:** As a frontend developer, I want a single chat endpoint that accepts a user message and returns the assistant's reply, so that the popup UI can drive a conversation without managing agent internals.

#### Acceptance Criteria

1. THE Chatbot_Service SHALL expose a `POST /chat` endpoint that accepts a JSON body containing a `message` string field and an optional `session_id` string field.
2. WHEN a `POST /chat` request is received with a valid `message`, THE Chatbot_Service SHALL invoke the Agent with the message and return a JSON response containing `reply` (string) and `session_id` (string) fields.
3. IF the `message` field is absent or empty in a `POST /chat` request, THEN THE Chatbot_Service SHALL return HTTP 400 with a JSON body containing an `error` field describing the validation failure.
4. WHEN a `session_id` is provided in the request, THE Chatbot_Service SHALL continue the existing conversation context for that session.
5. WHEN no `session_id` is provided, THE Chatbot_Service SHALL create a new session and return the generated `session_id` in the response.
6. IF the Agent invocation raises an exception, THEN THE Chatbot_Service SHALL return HTTP 500 with a JSON body containing an `error` field and SHALL log the full exception details.

---

### Requirement 3: HTTP API — Health Check Endpoint

**User Story:** As a developer, I want a health check endpoint, so that I can verify the service is running and the Backend_API is reachable.

#### Acceptance Criteria

1. THE Chatbot_Service SHALL expose a `GET /health` endpoint that returns HTTP 200 with a JSON body containing a `status` field.
2. WHEN the Backend_API is reachable, THE Chatbot_Service SHALL include `"backend": "ok"` in the health check response.
3. IF the Backend_API is unreachable, THEN THE Chatbot_Service SHALL include `"backend": "unreachable"` in the health check response and SHALL still return HTTP 200.

---

### Requirement 4: CORS Support

**User Story:** As a frontend developer, I want the Chatbot_Service to allow cross-origin requests from the React frontend, so that the popup UI can call the chatbot API from the browser.

#### Acceptance Criteria

1. THE Chatbot_Service SHALL include CORS response headers that permit requests from `http://localhost:3000`.
2. THE Chatbot_Service SHALL handle HTTP `OPTIONS` preflight requests for the `/chat` endpoint and return the appropriate CORS headers with HTTP 200.

---

### Requirement 5: Product Browsing Tool

**User Story:** As a shopper, I want the assistant to answer questions about available products, so that I can discover what ShopKiro sells without leaving the chat.

#### Acceptance Criteria

1. THE Agent SHALL have access to a Tool named `list_products` that calls `GET /api/products` on the Backend_API and returns the list of products including id, name, description, price, emoji, and category.
2. THE Agent SHALL have access to a Tool named `get_product` that accepts a `product_id` integer, calls `GET /api/products/{product_id}` on the Backend_API, and returns the product details including its reviews.
3. WHEN the Backend_API returns HTTP 404 for a `get_product` call, THE Tool SHALL return an error message indicating the product was not found.
4. IF the Backend_API is unreachable during a Tool call, THEN THE Tool SHALL return a descriptive error string so the Agent can inform the user.

---

### Requirement 6: Cart Management Tools

**User Story:** As a shopper, I want the assistant to add items to my cart, update quantities, and remove items through conversation, so that I can shop hands-free via chat.

#### Acceptance Criteria

1. THE Agent SHALL have access to a Tool named `get_cart` that calls `GET /api/cart` on the Backend_API and returns the current cart items and total price.
2. THE Agent SHALL have access to a Tool named `add_to_cart` that accepts `product_id` (integer) and `quantity` (integer, default 1), calls `POST /api/cart` on the Backend_API, and returns a confirmation message.
3. THE Agent SHALL have access to a Tool named `update_cart_item` that accepts `cart_item_id` (integer) and `quantity` (integer), calls `PUT /api/cart/{cart_item_id}` on the Backend_API, and returns a confirmation message.
4. THE Agent SHALL have access to a Tool named `remove_from_cart` that accepts `cart_item_id` (integer), calls `DELETE /api/cart/{cart_item_id}` on the Backend_API, and returns a confirmation message.
5. THE Agent SHALL have access to a Tool named `clear_cart` that calls `DELETE /api/cart` on the Backend_API and returns a confirmation message.
6. WHEN a Tool call to the Backend_API returns an error status, THE Tool SHALL return the error message from the Backend_API response so the Agent can relay it to the user.

---

### Requirement 7: Agent System Prompt and Behavior

**User Story:** As a shopper, I want the assistant to behave as a helpful, focused shopping guide, so that conversations stay relevant to ShopKiro products and my cart.

#### Acceptance Criteria

1. THE Agent SHALL be initialized with a system prompt that identifies it as the ShopKiro shopping assistant and instructs it to help users browse products and manage their cart.
2. THE Agent SHALL use the available Tools to answer product and cart questions rather than fabricating product data.
3. WHEN a user asks about a topic unrelated to shopping or ShopKiro products, THE Agent SHALL politely redirect the conversation back to shopping assistance.
4. WHEN adding an item to the cart, THE Agent SHALL confirm the product name and quantity with the user before calling the `add_to_cart` Tool, unless the user's intent is unambiguous.

---

### Requirement 8: Dependency and Project Setup

**User Story:** As a developer, I want a self-contained Python project in `ecommerce/chatbot/`, so that I can install dependencies and run the service with minimal setup.

#### Acceptance Criteria

1. THE Chatbot_Service SHALL be located in the `ecommerce/chatbot/` directory and SHALL include a `requirements.txt` listing all Python dependencies.
2. THE Chatbot_Service SHALL include a `README.md` with instructions for installing dependencies and starting the service.
3. THE Chatbot_Service SHALL be startable with a single command: `python main.py` from the `ecommerce/chatbot/` directory.
4. THE Chatbot_Service SHALL use `strands-agents` and `strands-agents-tools` as the primary agent framework packages.
5. THE Chatbot_Service SHALL use `boto3` for AWS credential handling when using `AWS_Credentials` authentication.
