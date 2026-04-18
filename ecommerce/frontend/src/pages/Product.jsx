import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct, addToCart } from '../api';
import Toast from '../components/Toast';

function Stars({ rating }) {
  return <span className="stars">{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span>;
}

export default function Product() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState('');

  useEffect(() => { getProduct(id).then(setProduct); }, [id]);

  const handleAdd = async () => {
    await addToCart(product.id, qty);
    window.dispatchEvent(new Event('cart-updated'));
    setToast(`${product.name} added to cart!`);
  };

  if (!product) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <Link to="/" className="back-link">← Back to products</Link>
      <div className="product-detail">
        <div className="emoji-box">{product.emoji}</div>
        <div className="info">
          <p style={{ color: '#888', fontSize: '0.85rem' }}>{product.category}</p>
          <h1>{product.name}</h1>
          <p className="price">${product.price.toFixed(2)}</p>
          <p className="description">{product.description}</p>

          <div className="qty-control">
            <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
            <span>{qty}</span>
            <button onClick={() => setQty(q => q + 1)}>+</button>
          </div>

          <button className="btn btn-primary" onClick={handleAdd}>
            🛒 Add to Cart
          </button>
        </div>
      </div>

      <div className="reviews">
        <h2>Customer Reviews ({product.reviews?.length || 0})</h2>
        {product.reviews?.length === 0 && <p style={{ color: '#888' }}>No reviews yet.</p>}
        {product.reviews?.map(r => (
          <div key={r.id} className="review-card">
            <div className="meta">
              <span className="author">{r.author}</span>
              <Stars rating={r.rating} />
            </div>
            <p>{r.comment}</p>
          </div>
        ))}
      </div>

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  );
}
