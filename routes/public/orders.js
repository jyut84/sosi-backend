
const express = require('express');
const db = require('../../db');
const router = express.Router();

router.get('/:code', async (req,res)=>{
  try{
    const [[o]] = await db.execute('SELECT id, order_code, status, total FROM orders WHERE order_code=?',[req.params.code]);
    if (!o) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, data:o });
  }catch(e){
    res.status(500).json({ success:false, message:'Server error' });
  }
});

module.exports = router;
