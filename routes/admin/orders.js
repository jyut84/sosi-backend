
const express = require('express');
const db = require('../../db');
const ensureAdmin = require('../../middleware/auth');
const router = express.Router();

router.use(ensureAdmin);

router.get('/', async (req,res)=>{
  try{
    const [rows] = await db.execute('SELECT id, order_code, customer_name, phone, status, total FROM orders ORDER BY id DESC LIMIT 100');
    res.json({ success:true, data: rows });
  }catch(e){
    res.status(500).json({ success:false });
  }
});

router.put('/:id/status', async (req,res)=>{
  try{
    await db.execute('UPDATE orders SET status=? WHERE id=?',[req.body.status, req.params.id]);
    res.json({ success:true });
  }catch(e){
    res.status(500).json({ success:false });
  }
});

module.exports = router;
