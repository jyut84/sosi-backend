
const express = require('express');
const db = require('../../db');
const { customAlphabet } = require('nanoid');
const router = express.Router();
const nanoid = customAlphabet('123456789ABCDEFGHJKLMNPQRSTUVWXYZ', 10);

// Get cart
router.get('/', async (req,res)=>{
  try{
    const { cartId } = req.query;
    if (!cartId) return res.json({ success:true, data: { items:[], subtotal:0 } });
    const [[cart]] = await db.execute('SELECT id FROM carts WHERE code=?',[cartId]);
    if (!cart) return res.json({ success:true, data: { items:[], subtotal:0 } });
    const [items] = await db.execute(
      `SELECT ci.qty, ci.unit_price_snapshot, (ci.qty*ci.unit_price_snapshot) AS line_total,
              pv.length_label, pv.color_name, p.title,
              CONCAT(COALESCE(pv.length_label, CONCAT(pv.length_cm,'cm')), ' - ', pv.color_name) AS variant_label
       FROM cart_items ci
       JOIN product_variants pv ON pv.id=ci.variant_id
       JOIN products p ON p.id=pv.product_id
       WHERE ci.cart_id=?`, [cart.id]
    );
    const subtotal = items.reduce((s,i)=>s+Number(i.line_total),0);
    res.json({ success:true, data:{ items, subtotal } });
  }catch(e){
    res.status(500).json({ success:false, message:'Server error' });
  }
});

// Add/Update item
router.put('/items', async (req,res)=>{
  try{
    const { cartId, item } = req.body;
    let code = cartId;
    let cartRowId = null;
    if (!code){
      code = nanoid();
      const [r] = await db.execute('INSERT INTO carts (code, created_at) VALUES (?, NOW())',[code]);
      cartRowId = r.insertId;
    }else{
      const [[c]] = await db.execute('SELECT id FROM carts WHERE code=?',[code]);
      if (!c){
        const [r] = await db.execute('INSERT INTO carts (code, created_at) VALUES (?, NOW())',[code]);
        cartRowId = r.insertId;
      }else cartRowId = c.id;
    }

    const [[v]] = await db.execute('SELECT pv.id, COALESCE(pv.price, p.base_price) AS price FROM product_variants pv JOIN products p ON p.id=pv.product_id WHERE pv.id=?',[item.variantId]);
    if (!v) return res.status(400).json({ success:false, message:'Invalid variant' });

    const [[existing]] = await db.execute('SELECT id, qty FROM cart_items WHERE cart_id=? AND variant_id=?',[cartRowId, v.id]);
    if (existing){
      await db.execute('UPDATE cart_items SET qty=? WHERE id=?',[Number(item.qty), existing.id]);
    }else{
      await db.execute('INSERT INTO cart_items (cart_id, variant_id, qty, unit_price_snapshot) VALUES (?,?,?,?)',[cartRowId, v.id, Number(item.qty), v.price]);
    }
    res.json({ success:true, cartId: code });
  }catch(e){
    res.status(500).json({ success:false, message:'Server error' });
  }
});

module.exports = router;
