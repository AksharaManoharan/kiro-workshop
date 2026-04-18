const express = require('express');
const router = express.Router();
const { prepare } = require('../db');

// GET cart items with product details
router.get('/', (req, res) => {
  const items = prepare(`
    SELECT ci.id, ci.quantity, p.id as product_id, p.name, p.price, p.emoji
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
  `).all();
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  res.json({ items, total: parseFloat(total.toFixed(2)) });
});

// POST add item to cart
router.post('/', (req, res) => {
  const { product_id, quantity = 1 } = req.body;
  if (!product_id) return res.status(400).json({ error: 'product_id is required' });

  const product = prepare('SELECT id FROM products WHERE id = ?').get(product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const existing = prepare('SELECT * FROM cart_items WHERE product_id = ?').get(product_id);
  if (existing) {
    prepare('UPDATE cart_items SET quantity = quantity + ? WHERE product_id = ?')
      .run(quantity, product_id);
  } else {
    prepare('INSERT INTO cart_items (product_id, quantity) VALUES (?, ?)').run(product_id, quantity);
  }
  res.json({ message: 'Item added to cart' });
});

// PUT update quantity
router.put('/:id', (req, res) => {
  const { quantity } = req.body;
  if (!quantity || quantity < 1) return res.status(400).json({ error: 'Invalid quantity' });

  const result = prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Cart item not found' });
  res.json({ message: 'Quantity updated' });
});

// DELETE remove item
router.delete('/:id', (req, res) => {
  const result = prepare('DELETE FROM cart_items WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Cart item not found' });
  res.json({ message: 'Item removed' });
});

// DELETE clear entire cart
router.delete('/', (req, res) => {
  prepare('DELETE FROM cart_items').run();
  res.json({ message: 'Cart cleared' });
});

module.exports = router;
