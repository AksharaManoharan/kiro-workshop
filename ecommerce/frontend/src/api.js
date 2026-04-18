const BASE = '/api';

export const getProducts = () => fetch(`${BASE}/products`).then(r => r.json());
export const getProduct = (id) => fetch(`${BASE}/products/${id}`).then(r => r.json());
export const getCart = () => fetch(`${BASE}/cart`).then(r => r.json());
export const addToCart = (product_id, quantity) =>
  fetch(`${BASE}/cart`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ product_id, quantity }) }).then(r => r.json());
export const updateCartItem = (id, quantity) =>
  fetch(`${BASE}/cart/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quantity }) }).then(r => r.json());
export const removeCartItem = (id) =>
  fetch(`${BASE}/cart/${id}`, { method: 'DELETE' }).then(r => r.json());
export const clearCart = () =>
  fetch(`${BASE}/cart`, { method: 'DELETE' }).then(r => r.json());
