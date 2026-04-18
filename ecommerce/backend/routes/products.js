const express = require('express');
const router = express.Router();
const { prepare } = require('../db');

// GET all products
router.get('/', (req, res) => {
  const products = prepare('SELECT * FROM products').all();
  res.json(products);
});

// GET single product with reviews
router.get('/:id', (req, res) => {
  const product = prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const reviews = prepare('SELECT * FROM reviews WHERE product_id = ?').all(req.params.id);
  res.json({ ...product, reviews });
});

module.exports = router;
