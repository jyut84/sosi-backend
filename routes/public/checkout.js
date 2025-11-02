
const express = require('express');
const db = require('../../db');
const { customAlphabet } = require('nanoid');
const router = express.Router();
const nanoid = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

router.post('/', async (req,res)=>{
  const { cartId, customer, payment_method } = req.body;
  if (!cartId) return res.status(400).json({ success:false, message:'Cart missing' });
  try{
    const [[cart]] = await db.execute('SELECT id FROM carts WHERE code=?',[cartId]);
    if (!cart) return res.status(400).json({ success:false, message:'Cart not found' });

    const [items] = await db.execute(
      `SELECT ci.variant_id, ci.qty, ci.unit_price_snapshot,
              (ci.qty*ci.unit_price_snapshot) AS line_total
       FROM cart_items ci WHERE ci.cart_id=?`, [cart.id]
    );
    if (!items.length) return res.status(400).json({ success:false, message:'Cart empty' });
    const subtotal = items.reduce((s,i)=>s+Number(i.line_total),0);
    const shipping_fee = 0;
    const total = subtotal + shipping_fee;
    const code = nanoid();

    const [o] = await db.execute(
      `INSERT INTO orders (order_code, customer_name, phone, city, address, payment_method, status, subtotal, shipping_fee, total, created_at)
       VALUES (?,?,?,?,?,?, 'PENDING', ?, ?, ?, NOW())`,
      [code, customer.name, customer.phone, customer.city, customer.address, payment_method, subtotal, shipping_fee, total]
    );
    const orderId = o.insertId;

    for (const it of items){
      await db.execute(
        `INSERT INTO order_items (order_id, variant_id, qty, unit_price_snapshot, line_total)
         VALUES (?,?,?,?,?)`, [orderId, it.variant_id, it.qty, it.unit_price_snapshot, it.line_total]
      );
    }
    res.json({ success:true, order_code: code });
  }catch(e){
    res.status(500).json({ success:false, message:'Server error' });
  }
});

module.exports = router;
