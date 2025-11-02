
const express = require('express');
const db = require('../../db');
const { buildFilters } = require('../../utils/helpers');
const router = express.Router();

router.get('/', async (req,res)=>{
  try{
    const limit = Number(req.query.limit||20);
    const filters = buildFilters(req.query);
    const where = filters.sql.length ? ('WHERE '+filters.sql.join(' AND ')) : '';
    const order = req.query.sort==='popular' ? 'ORDER BY p.created_at DESC' : 'ORDER BY p.created_at DESC';
    const [rows] = await db.execute(
      `SELECT p.id, p.title, p.slug, p.description, p.base_price, p.type
       FROM products p
       LEFT JOIN categories c ON c.id=p.category_id
       ${where} ${order} LIMIT ?`, [...filters.params, limit]
    );
    // Attach one image each
    for (const r of rows){
      const [imgs] = await db.execute('SELECT image_url FROM product_images WHERE product_id=? ORDER BY sort_order LIMIT 1',[r.id]);
      r.images = imgs;
    }
    res.json({ success:true, data: rows });
  }catch(e){
    res.status(500).json({ success:false, message:'Server error' });
  }
});

router.get('/:slug', async (req,res)=>{
  try{
    const [rows] = await db.execute('SELECT * FROM products WHERE slug=?',[req.params.slug]);
    if (!rows.length) return res.status(404).json({success:false, message:'Not found'});
    const product = rows[0];
    const [imgs] = await db.execute('SELECT id, image_url, sort_order FROM product_images WHERE product_id=? ORDER BY sort_order',[product.id]);
    const [vars] = await db.execute('SELECT id, length_cm, length_label, color_name, price, stock_qty FROM product_variants WHERE product_id=? ORDER BY id',[product.id]);
    res.json({ success:true, data: { ...product, images: imgs, variants: vars } });
  }catch(e){
    res.status(500).json({ success:false, message:'Server error' });
  }
});

module.exports = router;
