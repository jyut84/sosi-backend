
const express = require('express');
const db = require('../../db');
const ensureAdmin = require('../../middleware/auth');
const multer = require('multer');
const path = require('path');
const slugify = require('slugify');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb)=> cb(null, path.join(__dirname, '../../uploads')),
  filename: (req, file, cb)=> cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g,'_'))
});
const upload = multer({ storage });

router.use(ensureAdmin);

router.get('/', async (req,res)=>{
  try{
    const [rows] = await db.execute('SELECT id, title, type, base_price FROM products ORDER BY id DESC LIMIT 100');
    res.json({ success:true, data: rows });
  }catch(e){
    res.status(500).json({ success:false });
  }
});

router.post('/', upload.single('image'), async (req,res)=>{
  const { title, type, base_price, description } = req.body;
  const slug = slugify(title, { lower:true, strict:true });
  try{
    const [r] = await db.execute(
      'INSERT INTO products (title, slug, description, base_price, type, is_active, created_at) VALUES (?,?,?,?,?,1,NOW())',
      [title, slug, description||'', Number(base_price||0), type||'human']
    );
    const productId = r.insertId;
    if (req.file){
      const url = '/uploads/' + req.file.filename;
      await db.execute('INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?,?,0)',[productId, url]);
    }
    // Create a default variant
    await db.execute('INSERT INTO product_variants (product_id, length_label, color_name, price, stock_qty) VALUES (?,?,?,?,?)',[productId,'default','natural', null, 10]);
    res.json({ success:true, id: productId });
  }catch(e){
    // Log full error for debugging locally
    console.error('Error creating product:', e && e.stack ? e.stack : e);
    res.status(500).json({ success:false, message:'Server error' });
  }
});

router.put('/:id', async (req,res)=>{
  const { title, type, base_price, description } = req.body;
  try{
    await db.execute('UPDATE products SET title=?, type=?, base_price=?, description=? WHERE id=?',
      [title, type, Number(base_price||0), description||'', req.params.id]);
    res.json({ success:true });
  }catch(e){
    res.status(500).json({ success:false });
  }
});

router.delete('/:id', async (req,res)=>{
  try{
    await db.execute('DELETE FROM products WHERE id=?',[req.params.id]);
    res.json({ success:true });
  }catch(e){
    res.status(500).json({ success:false });
  }
});

module.exports = router;
