const express=require('express')
const db=require("../db")

const router=express.Router()

router.get("/", (req, res) => {

    const query = `
    SELECT
        o.order_id,
        c.full_name,
        c.full_name AS customer_name,
        p.product_name,
        oi.quantity,
        o.total_amount,
        o.payment_status,
        o.order_status,
        o.order_date
    FROM orders o
    JOIN customers c
        ON o.customer_id = c.customer_id
    JOIN order_items oi
        ON o.order_id = oi.order_id
    JOIN products p
        ON oi.product_id = p.product_id
    ORDER BY o.order_id;
    `;

    db.query(query, (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Error Fetching Orders"
            });
        }

        res.status(200).json(result);

    });

});

router.get("/:id", (req, res) => {

    const { id } = req.params;

    const query = `
    SELECT
        o.order_id,
        o.order_date,
        o.total_amount,
        o.payment_status,
        o.order_status,
        o.payment_method,
        c.full_name AS customer_name,
        c.email AS customer_email,
        oi.product_id,
        oi.quantity,
        oi.price,
        p.product_name,
        p.image_url
    FROM orders o
    JOIN customers c ON o.customer_id = c.customer_id
    LEFT JOIN order_items oi ON o.order_id = oi.order_id
    LEFT JOIN products p ON oi.product_id = p.product_id
    WHERE o.order_id = ?;
    `;

    db.query(query, [id], (err, result) => {

        if (err) {
            console.error("Error fetching order details:", err);
            return res.status(500).json({
                message: "Error Fetching Order"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Order Not Found"
            });
        }

        const orderInfo = {
            order_id: result[0].order_id,
            invoiceNumber: `INV-${result[0].order_id}`,
            order_date: result[0].order_date,
            total_amount: Number(result[0].total_amount),
            payment_status: result[0].payment_status,
            order_status: result[0].order_status,
            payment_method: result[0].payment_method,
            customer_name: result[0].customer_name,
            customer_email: result[0].customer_email,
            items: []
        };

        result.forEach(row => {
            if (row.product_id) {
                orderInfo.items.push({
                    product_id: row.product_id,
                    product_name: row.product_name,
                    quantity: row.quantity,
                    price: Number(row.price),
                    image_url: row.image_url
                });
            }
        });

        res.status(200).json(orderInfo);

    });

});


router.put("/:id", (req, res) => {

    const { id } = req.params;

    const {
        customerId,
        productId,
        quantity,
        totalAmount,
        paymentStatus,
        orderStatus,
        status
    } = req.body;

    const oStatus = orderStatus || status;

    const updateFields = [];
    const updateValues = [];

    if (customerId !== undefined) {
        updateFields.push("customer_id = ?");
        updateValues.push(customerId);
    }
    if (totalAmount !== undefined) {
        updateFields.push("total_amount = ?");
        updateValues.push(totalAmount);
    }
    if (paymentStatus !== undefined) {
        updateFields.push("payment_status = ?");
        updateValues.push(paymentStatus);
    }
    if (oStatus !== undefined) {
        updateFields.push("order_status = ?");
        updateValues.push(oStatus);
    }

    const itemFields = [];
    const itemValues = [];

    if (productId !== undefined) {
        itemFields.push("product_id = ?");
        itemValues.push(productId);
    }
    if (quantity !== undefined) {
        itemFields.push("quantity = ?");
        itemValues.push(quantity);
    }

    const updateOrder = (callback) => {
        if (updateFields.length === 0) {
            return callback(null, { affectedRows: 1 });
        }
        const query = `UPDATE orders SET ${updateFields.join(", ")} WHERE order_id = ?`;
        db.query(query, [...updateValues, id], callback);
    };

    const updateOrderItem = (callback) => {
        if (itemFields.length === 0) {
            return callback(null, { affectedRows: 1 });
        }
        const query = `UPDATE order_items SET ${itemFields.join(", ")} WHERE order_id = ?`;
        db.query(query, [...itemValues, id], callback);
    };

    updateOrder((err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Error Updating Order"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Order Not Found"
            });
        }

        updateOrderItem((err2, result2) => {
            if (err2) {
                console.log(err2);
                return res.status(500).json({
                    message: "Error Updating Order Items"
                });
            }

            res.status(200).json({
                message: "Order Updated Successfully"
            });
        });
    });
});

// POST /api/orders/pos (Complete a POS Sale with transaction and stock update)
router.post("/pos", (req, res) => {
    const { customerId, items, totalAmount, paymentMethod } = req.body;

    if (!customerId || !items || !items.length || !totalAmount) {
        return res.status(400).json({ message: "Invalid request data" });
    }

    db.beginTransaction(async (err) => {
        if (err) {
            console.error("Transaction initiation failed:", err);
            return res.status(500).json({ message: "Failed to initiate transaction" });
        }

        try {
            // Step 1: Validate stock for all items
            const productIds = items.map(item => item.productId);
            
            // Query products with row locking
            const stockQuery = "SELECT product_id, stock, product_name FROM products WHERE product_id IN (?) FOR UPDATE";
            db.query(stockQuery, [productIds], (err, dbProducts) => {
                if (err) {
                    return db.rollback(() => {
                        console.error("Error fetching/locking products:", err);
                        res.status(500).json({ message: "Database error validating stock" });
                    });
                }

                // Create a mapping of products
                const productMap = {};
                dbProducts.forEach(p => {
                    productMap[p.product_id] = p;
                });

                // Validate stock levels
                for (const item of items) {
                    const prod = productMap[item.productId];
                    if (!prod) {
                        return db.rollback(() => {
                            res.status(404).json({ message: `Product ID ${item.productId} not found` });
                        });
                    }
                    if (prod.stock < item.quantity) {
                        return db.rollback(() => {
                            res.status(400).json({ message: `Insufficient Stock for product '${prod.product_name}'` });
                        });
                    }
                }

                // Step 2: Insert order into orders table
                const insertOrderQuery = `
                    INSERT INTO orders (customer_id, total_amount, payment_status, order_status, payment_method)
                    VALUES (?, ?, 'Paid', 'Delivered', ?)
                `;
                db.query(insertOrderQuery, [customerId, totalAmount, paymentMethod], (err, orderResult) => {
                    if (err) {
                        return db.rollback(() => {
                            console.error("Error inserting order:", err);
                            res.status(500).json({ message: "Database error creating order" });
                        });
                    }

                    const orderId = orderResult.insertId;
                    let processedCount = 0;
                    const totalItems = items.length;
                    let hasError = false;

                    // Step 3: Insert order items and deduct stock
                    items.forEach(item => {
                        const insertItemQuery = `
                            INSERT INTO order_items (order_id, product_id, quantity, price)
                            VALUES (?, ?, ?, ?)
                        `;
                        db.query(insertItemQuery, [orderId, item.productId, item.quantity, item.price], (err) => {
                            if (err && !hasError) {
                                hasError = true;
                                return db.rollback(() => {
                                    console.error("Error inserting order item:", err);
                                    res.status(500).json({ message: "Database error creating order items" });
                                });
                            }

                            const updateStockQuery = `
                                UPDATE products 
                                SET stock = stock - ?,
                                    status = CASE 
                                        WHEN stock - ? = 0 THEN 'Out of Stock' 
                                        WHEN stock - ? <= 10 THEN 'Low Stock' 
                                        ELSE 'In Stock' 
                                    END
                                WHERE product_id = ?
                            `;
                            db.query(updateStockQuery, [item.quantity, item.quantity, item.quantity, item.productId], (err) => {
                                if (err && !hasError) {
                                    hasError = true;
                                    return db.rollback(() => {
                                        console.error("Error updating stock:", err);
                                        res.status(500).json({ message: "Database error updating stock" });
                                    });
                                }

                                processedCount++;
                                if (processedCount === totalItems && !hasError) {
                                    db.commit((err) => {
                                        if (err) {
                                            return db.rollback(() => {
                                                console.error("Error committing transaction:", err);
                                                res.status(500).json({ message: "Failed to complete transaction" });
                                            });
                                        }

                                        res.status(201).json({
                                            message: "Sale Completed Successfully",
                                            orderId: orderId,
                                            invoiceNumber: `INV-${orderId}`,
                                            date: new Date().toISOString()
                                        });
                                    });
                                }
                            });
                        });
                    });
                });
            });

        } catch (transactionError) {
            db.rollback(() => {
                console.error("POS transaction exception:", transactionError);
                res.status(500).json({ message: "Internal server error during transaction" });
            });
        }
    });
});

module.exports = router;