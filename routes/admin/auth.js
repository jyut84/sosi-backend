
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../../db');
const router = express.Router();

router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  try{
    const [[u]] = await db.execute('SELECT id, email, password_hash FROM users WHERE email=? AND role="admin"',[email]);
    if (!u) return res.status(401).json({ success:false, message:'Invalid credentials' });
    const ok = await bcrypt.compare(password, u.password_hash);
    if (!ok) return res.status(401).json({ success:false, message:'Invalid credentials' });
    req.session.admin = { id: u.id, email: u.email };
    res.json({ success:true });
  }catch(e){
    res.status(500).json({ success:false, message:'Server error' });
  }
});

module.exports = router;
