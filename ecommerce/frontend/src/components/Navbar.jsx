import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCart } from '../api';

export default function Navbar() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const refresh = () => getCart().then(data => setCount(data.items?.length || 0));
    refresh();
    window.addEventListener('cart-updated', refresh);
    return () => window.removeEventListener('cart-updated', refresh);
  }, []);

  return (
    <header className="navbar">
      <Link to="/" className="logo">🛍️ ShopKiro</Link>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/cart">
          Cart {count > 0 && <span className="cart-badge">{count}</span>}
        </Link>
      </nav>
    </header>
  );
}
