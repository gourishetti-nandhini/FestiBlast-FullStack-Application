const express=require('express')
const db=require('../db')

const router=express.Router();

router.get("/",(req,res)=>{
    const query=`SELECT * FROM orders`;
    db.query(query,(err,result)=>{
        if(err){
            console.log(err)
            return res.status(500).json({
                message:"Error Fteching orders"
            })
        }
        return res.status(200).json(result)
    })
})



module.exports=router