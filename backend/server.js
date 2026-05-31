const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend')));


// Routes
// POST /api/warranty - Add a new warranty
app.post('/api/warranty', async (req, res) => {
  try {
    const {
      product_name,
      model,
      serial_number,
      purchase_date,
      warranty_period,
      customer_name,
      email,
      phone
    } = req.body;

    // Basic validation
    if (!product_name || !model || !serial_number || !purchase_date || !warranty_period || !customer_name || !email || !phone) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // 1. Insert or get Customer
    let customerId;
    const [existingCustomer] = await db.execute('SELECT id FROM customers WHERE email = ?', [email]);
    if (existingCustomer.length > 0) {
      customerId = existingCustomer[0].id;
    } else {
      const [newCustomer] = await db.execute(
        'INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)',
        [customer_name, email, phone]
      );
      customerId = newCustomer.insertId;
    }

    // 2. Insert or get Product
    let productId;
    const [existingProduct] = await db.execute('SELECT id FROM products WHERE product_name = ? AND model = ?', [product_name, model]);
    if (existingProduct.length > 0) {
      productId = existingProduct[0].id;
    } else {
      const [newProduct] = await db.execute(
        'INSERT INTO products (product_name, model) VALUES (?, ?)',
        [product_name, model]
      );
      productId = newProduct.insertId;
    }

    // 3. Insert Warranty
    const query = `
      INSERT INTO warranties (customer_id, product_id, serial_number, purchase_date, warranty_period)
      VALUES (?, ?, ?, ?, ?)
    `;
    const values = [customerId, productId, serial_number, purchase_date, warranty_period];

    const [result] = await db.execute(query, values);

    res.status(201).json({
      message: 'Warranty saved successfully',
      warrantyId: result.insertId
    });
  } catch (error) {
    console.error('Error saving warranty:', error);
    res.status(500).json({ error: 'Failed to save warranty details' });
  }
});

// GET /api/warranty - Get all warranties
app.get('/api/warranty', async (req, res) => {
  try {
    const query = `
      SELECT 
        w.id, 
        p.product_name, 
        p.model, 
        w.serial_number, 
        w.purchase_date, 
        w.warranty_period, 
        c.name AS customer_name, 
        c.email, 
        c.phone, 
        w.created_at
      FROM warranties w
      JOIN customers c ON w.customer_id = c.id
      JOIN products p ON w.product_id = p.id
      ORDER BY w.created_at DESC
    `;
    const [rows] = await db.execute(query);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching warranties:', error);
    res.status(500).json({ error: 'Failed to fetch warranties' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
