const express=require('express')
const path=require('path')

const app=express()

require("dotenv").config();


const cors=require('cors')

app.use(cors())

app.use(express.json())
app.use('/images', express.static(path.join(__dirname, 'images')))

const db=require('./db')

const PORT = process.env.PORT || 5000;


const productRoutes = require("./routes/products");

app.use("/api/products", productRoutes);


const orderRoutes=require("./routes/orders")

app.use("/api/orders",orderRoutes);


const customerRoutes = require("./routes/customers");

app.use("/api/customers", customerRoutes);


const statsRoutes = require("./routes/stats");

app.use("/api/stats", statsRoutes);


app.listen(PORT,()=>{
    console.log("Server is Running on port 5000")
})

app.get("/",(req,res)=>{
    res.send("FestiBlast Server is Running")
})


