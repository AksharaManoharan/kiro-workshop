import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getCart, updateCartItem, removeCartItem, clearCart } from '../api';
import Toast from '../components/Toast';

export default function Cart() {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [toast, setToast] = useState('');

  const refresh = useCallback(() => getCart().then(setCart), []);

  useEffect(() => { refresh(); }, [refresh]);

  const handleQtyChange = async (item, value) => {
    const qty = parseInt(value);
    if (!qty || qty < 1) return;
    await updateCartItem(item.id, qty);
    window.dispatchEvent(new Event('cart-updated'));
    refresh();
  };

  const handleRemove = async (item) => {
    await removeCartItem(item.id);
    window.dispatchEvent(new Event('cart-updated'));
    setToast(`${item.name} removed`);
    refresh();
  };

  const handleClear = async () => {
    await clearCart();
    window.dispatchEvent(new Event('cart-updated'));
    setToast('Cart cleared');
    refresh();
  };

  if (cart.items.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="icon">🛒</div>
          <p>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Shopping Cart</h1>

      <table className="cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Name</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Subtotal</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {cart.items.map(item => (
            <tr key={item.id}>
              <td><span className="emoji">{item.emoji}</span></td>
              <td>
                <Link to={`/product/${item.product_id}`} style={{ color: '#1a1a2e', fontWeight: 600 }}>
                  {item.name}
                </Link>
              </td>
              <td>${item.price.toFixed(2)}</td>
              <td>
                <input
                  type="number"
                  className="qty-input"
                  defaultValue={item.quantity}
                  min="1"
                  onBlur={e => handleQtyChange(item, e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleQtyChange(item, e.target.value)}
                />
              </td>
              <td>${(item.price * item.quantity).toFixed(2)}</td>
              <td>
                <button className="btn btn-danger btn-sm" onClick={() => handleRemove(item)}>
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-summary">
        <p className="total">Total: <span>${cart.total.toFixed(2)}</span></p>
        <div className="cart-actions">
          <button className="btn btn-outline" onClick={handleClear}>Clear Cart</button>
          <button className="btn btn-primary">Checkout</button>
        </div>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  );
}
