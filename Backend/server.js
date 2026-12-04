
const express = require("express");
const path = require("path");
const cors = require("cors");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

console.log("Database configuration:", {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    passwordLoaded: Boolean(process.env.DB_PASSWORD),
    passwordLength: process.env.DB_PASSWORD?.length
});

const app = express();

app.use(cors());
app.use(express.json());

app.use("/images", express.static(path.join(__dirname, "images")));

const db = require("./db");

const productRoutes = require("./routes/products");
const orderRoutes = require("./routes/orders");
const customerRoutes = require("./routes/customers");
const statsRoutes = require("./routes/stats");

app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/stats", statsRoutes);

app.get("/", (req, res) => {
    res.send("FestiBlast Server is Running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`FestiBlast Server is running on port ${PORT}`);
});
