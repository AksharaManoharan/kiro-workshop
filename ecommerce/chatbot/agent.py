# agent.py — Strands Agent initialization and session management
import uuid

from strands import Agent
from strands.models import BedrockModel

from tools import (
    add_to_cart,
    clear_cart,
    get_cart,
    get_product,
    list_products,
    remove_from_cart,
    update_cart_item,
)

SYSTEM_PROMPT = """You are ShopKiro, a friendly and helpful shopping assistant for the ShopKiro e-commerce store.

Your role is to help users:
- Browse and discover products available in the shop
- Get detailed information about specific products
- Manage their shopping cart (add items, update quantities, remove items, clear cart)

Guidelines:
- Always use the available tools to retrieve product and cart data. Never fabricate product names, prices, descriptions, or cart contents.
- When a user asks about products or their cart, call the appropriate tool to get real data before responding.
- If a user asks about something unrelated to shopping or ShopKiro products, politely let them know you're here to help with shopping and redirect the conversation back to browsing products or managing their cart.
- Before adding an item to the cart, confirm the product name and quantity with the user unless their intent is completely unambiguous (e.g., "add 2 wireless headphones to my cart" is unambiguous).
"""

_model = BedrockModel(model_id="amazon.nova-pro-v1:0")

# Each session gets its own Agent instance to maintain per-session conversation history
sessions: dict[str, Agent] = {}


def _new_agent() -> Agent:
    return Agent(
        model=_model,
        system_prompt=SYSTEM_PROMPT,
        tools=[
            list_products,
            get_product,
            get_cart,
            add_to_cart,
            update_cart_item,
            remove_from_cart,
            clear_cart,
        ],
    )


def invoke_agent(message: str, session_id: str | None = None) -> tuple[str, str]:
    """Invoke the shopping assistant agent and return (reply, session_id)."""
    if session_id is None or session_id not in sessions:
        session_id = str(uuid.uuid4())
        sessions[session_id] = _new_agent()

    agent = sessions[session_id]
    result = agent(message)
    return str(result), session_id
