# tools.py — Strands tool definitions for product browsing and cart management
import json
import os

import httpx
from strands import tool

BACKEND_API_URL = os.environ.get("BACKEND_API_URL", "http://localhost:4000")

# Module-level httpx client shared across all tools
_client = httpx.Client()


@tool
def list_products() -> str:
    """List all available products in the shop, including id, name, description, price, emoji, and category."""
    try:
        response = _client.get(f"{BACKEND_API_URL}/api/products")
        response.raise_for_status()
        return response.text
    except httpx.HTTPStatusError as e:
        return f"Error {e.response.status_code}: {e.response.json().get('error', 'Unknown error')}"
    except httpx.RequestError:
        return "Error: could not reach the shop backend. Please try again later."


@tool
def get_product(product_id: int) -> str:
    """Get details for a specific product by its ID, including reviews."""
    try:
        response = _client.get(f"{BACKEND_API_URL}/api/products/{product_id}")
        response.raise_for_status()
        return response.text
    except httpx.HTTPStatusError as e:
        if e.response.status_code == 404:
            return "Product not found"
        return f"Error {e.response.status_code}: {e.response.json().get('error', 'Unknown error')}"
    except httpx.RequestError:
        return "Error: could not reach the shop backend. Please try again later."


@tool
def get_cart() -> str:
    """Get the current shopping cart contents, including all items and the total price."""
    try:
        response = _client.get(f"{BACKEND_API_URL}/api/cart")
        response.raise_for_status()
        return response.text
    except httpx.HTTPStatusError as e:
        return f"Error {e.response.status_code}: {e.response.json().get('error', 'Unknown error')}"
    except httpx.RequestError:
        return "Error: could not reach the shop backend. Please try again later."


@tool
def add_to_cart(product_id: int, quantity: int = 1) -> str:
    """Add a product to the shopping cart. Specify the product ID and optional quantity (default 1)."""
    try:
        response = _client.post(
            f"{BACKEND_API_URL}/api/cart",
            json={"product_id": product_id, "quantity": quantity},
        )
        response.raise_for_status()
        data = response.json()
        name = data.get("name", f"product {product_id}")
        return f"Added {quantity}x {name} to cart"
    except httpx.HTTPStatusError as e:
        return f"Error {e.response.status_code}: {e.response.json().get('error', 'Unknown error')}"
    except httpx.RequestError:
        return "Error: could not reach the shop backend. Please try again later."


@tool
def update_cart_item(cart_item_id: int, quantity: int) -> str:
    """Update the quantity of an item already in the cart using its cart item ID."""
    try:
        response = _client.put(
            f"{BACKEND_API_URL}/api/cart/{cart_item_id}",
            json={"quantity": quantity},
        )
        response.raise_for_status()
        return f"Updated cart item {cart_item_id} to quantity {quantity}"
    except httpx.HTTPStatusError as e:
        return f"Error {e.response.status_code}: {e.response.json().get('error', 'Unknown error')}"
    except httpx.RequestError:
        return "Error: could not reach the shop backend. Please try again later."


@tool
def remove_from_cart(cart_item_id: int) -> str:
    """Remove a specific item from the shopping cart using its cart item ID."""
    try:
        response = _client.delete(f"{BACKEND_API_URL}/api/cart/{cart_item_id}")
        response.raise_for_status()
        return f"Removed cart item {cart_item_id} from cart"
    except httpx.HTTPStatusError as e:
        return f"Error {e.response.status_code}: {e.response.json().get('error', 'Unknown error')}"
    except httpx.RequestError:
        return "Error: could not reach the shop backend. Please try again later."


@tool
def clear_cart() -> str:
    """Remove all items from the shopping cart."""
    try:
        response = _client.delete(f"{BACKEND_API_URL}/api/cart")
        response.raise_for_status()
        return "Cart cleared successfully"
    except httpx.HTTPStatusError as e:
        return f"Error {e.response.status_code}: {e.response.json().get('error', 'Unknown error')}"
    except httpx.RequestError:
        return "Error: could not reach the shop backend. Please try again later."
