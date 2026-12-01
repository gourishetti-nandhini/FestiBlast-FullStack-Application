const express = require('express');
const db = require('../db');
const router = express.Router();

// GET /api/stats - Fetch aggregated analytics for the Dashboard
router.get('/', (req, res) => {
  const queries = {
    totalProducts: 'SELECT COUNT(*) AS count FROM products',
    totalCustomers: 'SELECT COUNT(*) AS count FROM customers',
    totalOrders: 'SELECT COUNT(*) AS count FROM orders',
    todaysRevenue: "SELECT COALESCE(SUM(total_amount), 0) AS revenue FROM orders WHERE DATE(order_date) = CURDATE() AND order_status != 'Cancelled'",
    monthlyRevenue: "SELECT COALESCE(SUM(total_amount), 0) AS revenue FROM orders WHERE MONTH(order_date) = MONTH(CURDATE()) AND YEAR(order_date) = YEAR(CURDATE()) AND order_status != 'Cancelled'",
    lowStockCount: 'SELECT COUNT(*) AS count FROM products WHERE stock <= 10',
    recentSales: `
      SELECT 
        o.order_id, 
        c.full_name AS customer, 
        o.total_amount AS amount, 
        o.order_status AS status, 
        o.order_date AS date 
      FROM orders o
      JOIN customers c ON o.customer_id = c.customer_id
      ORDER BY o.order_id DESC
      LIMIT 5
    `
  };

  const results = {};
  let completed = 0;
  const keys = Object.keys(queries);
  const totalQueries = keys.length;
  let hasError = false;

  keys.forEach(key => {
    db.query(queries[key], (err, rows) => {
      if (err && !hasError) {
        hasError = true;
        console.error(`Database error fetching ${key}:`, err);
        return res.status(500).json({ message: `Database error fetching dashboard analytics: ${key}` });
      }

      if (!hasError) {
        if (key === 'recentSales') {
          results[key] = rows.map(row => {
            const dateObj = new Date(row.date);
            const formattedDate = dateObj.toISOString().split('T')[0];
            return {
              id: `ORD-${row.order_id}`,
              customer: row.customer,
              amount: parseFloat(row.amount),
              status: row.status,
              date: formattedDate
            };
          });
        } else if (key === 'todaysRevenue' || key === 'monthlyRevenue') {
          results[key] = parseFloat(rows[0].revenue || 0);
        } else {
          results[key] = parseInt(rows[0].count || 0);
        }

        completed++;
        if (completed === totalQueries) {
          res.status(200).json(results);
        }
      }
    });
  });
});

module.exports = router;
