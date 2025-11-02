
const express = require('express');
const db = require('../../db');
const router = express.Router();

router.get('/', async (req,res)=>{
  try{
    const [rows] = await db.execute('SELECT id, name, slug FROM categories WHERE is_active=1 ORDER BY name');
    res.json({ success:true, data: rows });
  }catch(e){
    res.status(500).json({ success:false, message:'Server error' });
  }
});

module.exports = router;
