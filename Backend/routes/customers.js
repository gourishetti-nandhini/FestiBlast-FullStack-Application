const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');

const router = express.Router();

// POST /api/customers/register
router.post('/register', async (req, res) => {
  const { fullName, email, phone, address, password } = req.body;

  // Validate that all fields are present
  if (!fullName || !email || !phone || !address || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    // Check if email already exists
    const checkEmailQuery = 'SELECT * FROM customers WHERE email = ?';
    db.query(checkEmailQuery, [email], async (err, results) => {
      if (err) {
        console.error("Database error checking email:", err);
        return res.status(500).json({ message: "Error registering customer" });
      }

      if (results.length > 0) {
        return res.status(409).json({ message: "Email already exists" });
      }

      try {
        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insert into database
        const insertQuery = `
          INSERT INTO customers (full_name, email, phone, address, password)
          VALUES (?, ?, ?, ?, ?)
        `;

        db.query(insertQuery, [fullName, email, phone, address, hashedPassword], (err, insertResult) => {
          if (err) {
            console.error("Database error inserting customer:", err);
            return res.status(500).json({ message: "Error registering customer" });
          }

          return res.status(201).json({
            message: "Customer Registered Successfully"
          });
        });
      } catch (hashError) {
        console.error("Error hashing password:", hashError);
        return res.status(500).json({ message: "Error registering customer" });
      }
    });
  } catch (err) {
    console.error("Server error during registration:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/customers/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const query = 'SELECT * FROM customers WHERE email = ?';
    db.query(query, [email], async (err, results) => {
      if (err) {
        console.error("Database error during login:", err);
        return res.status(500).json({ message: "Internal server error" });
      }

      if (results.length === 0) {
        return res.status(401).json({ message: "Invalid Email or Password" });
      }

      const customer = results[0];
      const isMatch = await bcrypt.compare(password, customer.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid Email or Password" });
      }

      // Successful login
      return res.status(200).json({
        message: "Login successful",
        customer: {
          customer_id: customer.customer_id,
          fullName: customer.full_name,
          email: customer.email,
          phone: customer.phone,
          address: customer.address
        }
      });
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/customers
router.get('/', (req, res) => {
  const query = 'SELECT customer_id, full_name, email, phone, address, created_at FROM customers ORDER BY created_at DESC';
  
  db.query(query, (err, results) => {
    if (err) {
      console.error("Database error fetching customers:", err);
      return res.status(500).json({ message: "Error fetching customers" });
    }

    return res.status(200).json(results);
  });
});

// GET /api/customers/:id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const query = 'SELECT customer_id, full_name, email, phone, address, created_at FROM customers WHERE customer_id = ?';

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("Database error fetching single customer:", err);
      return res.status(500).json({ message: "Error fetching customer" });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Customer not found" });
    }

    return res.status(200).json(results[0]);
  });
});

// PUT /api/customers/:id
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { fullName, email, phone, address, password } = req.body;

  if (!fullName || !email || !phone || !address) {
    return res.status(400).json({ message: "Full name, email, phone and address are required" });
  }

  try {
    let updateQuery = 'UPDATE customers SET full_name = ?, email = ?, phone = ?, address = ?';
    const params = [fullName, email, phone, address];

    if (password) {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      updateQuery += ', password = ?';
      params.push(hashedPassword);
    }

    updateQuery += ' WHERE customer_id = ?';
    params.push(id);

    db.query(updateQuery, params, (err, result) => {
      if (err) {
        console.error("Database error during customer update:", err);
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ message: "Email already exists" });
        }
        return res.status(500).json({ message: "Error updating customer" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Customer not found" });
      }

      return res.status(200).json({
        message: "Customer updated successfully"
      });
    });
  } catch (error) {
    console.error("Server error during update:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
