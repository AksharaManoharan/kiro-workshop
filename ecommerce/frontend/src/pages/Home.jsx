import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts } from '../api';

export default function Home() {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => { getProducts().then(setProducts); }, []);

  return (
    <div className="container">
      <h1 className="page-title">All Products</h1>
      <div className="product-grid">
        {products.map(p => (
          <div key={p.id} className="product-card" onClick={() => navigate(`/product/${p.id}`)}>
            <span className="emoji">{p.emoji}</span>
            <h3>{p.name}</h3>
            <p className="category">{p.category}</p>
            <p className="price">${p.price.toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
