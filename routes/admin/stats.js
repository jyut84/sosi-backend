
const express = require('express');
const db = require('../../db');
const ensureAdmin = require('../../middleware/auth');
const router = express.Router();

router.get('/stats', ensureAdmin, async (req,res)=>{
  try{
    const [[today]] = await db.execute("SELECT COALESCE(SUM(total),0) AS today_sales FROM orders WHERE DATE(created_at)=CURDATE()");
    const [[pending]] = await db.execute("SELECT COUNT(*) AS c FROM orders WHERE status='PENDING'");
    const [[low]] = await db.execute("SELECT COUNT(*) AS c FROM product_variants WHERE stock_qty<=5");
    res.json({ success:true, data: { today_sales: Number(today.today_sales), pending: pending.c, low_stock: low.c } });
  }catch(e){
    res.status(500).json({ success:false });
  }
});

module.exports = router;
