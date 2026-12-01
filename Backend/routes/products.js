const express=require('express')

const db=require('../db')


const router=express.Router()

router.get("/",(req,res)=>{
    const query=`SELECT * from products`;
    db.query(query,(err,result)=>{
        if(err){
            console.log(err);
            return res.status(500).json({
                message:"Error Fetching Products"
            });
        }
        res.status(200).json(result);
    })
})


router.get("/:id", (req, res) => {
    const { id } = req.params;
    const query = "SELECT * FROM products WHERE product_id = ?";
    db.query(query, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Error Fetching Single Product"
            });
        }
        if (result.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }
        res.status(200).json(result);
    });

});

router.post("/", (req, res) => {

    const {
        productName,
        description,
        categoryId,
        price,
        stock,
        imageUrl,
        status,
        supplier
    } = req.body;

    const query = `
        INSERT INTO products
        (product_name, description, category_id, price, stock, image_url, status, supplier)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        query,
        [
            productName,
            description,
            categoryId,
            price,
            stock,
            imageUrl,
            status,
            supplier || 'Standard'
        ],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    message: "Error Adding Product"
                });
            }

            res.status(201).json({
                message: "Product Added Successfully",
                productId: result.insertId
            });

        }
    );

});


router.put("/:id",(req,res)=>{
        const {
            productName,
            description,
            categoryId,
            price,
            stock,
            imageUrl,
            status,
            supplier
        } = req.body;
        const {id}=req.params;
        const query=`UPDATE products SET 
        product_name = ?,
        description=? ,
        category_id=?,
        price=?,
        stock=?,
        image_url=?,
        status=?,
        supplier=?
        where product_id=?
        `
        db.query(query,[
               productName,
                description,
                categoryId,
                price,
                stock,
                imageUrl,
                status,
                supplier || 'Standard',
                id
        ],(err,result)=>{
            if (err) {
                    console.log(err);
                    return res.status(500).json({
                        message: "Error Updating Product"
                    });
                }
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Product Not Found"
                });
            }
                res.status(200).json({
                    message: "Product Updated Successfully",
                });  
            })
    })


router.delete("/:id", (req, res) => {
    const { id } = req.params;
    const query = "DELETE FROM products WHERE product_id = ?";

    db.query(query, [id], (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Error Deleting Product"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product Not Found"
            });
        }

        res.status(200).json({
            message: "Product Deleted Successfully"
        });

    });

});    

module.exports = router;




