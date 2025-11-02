
module.exports = function ensureAdmin(req, res, next){
  if (!req.session || !req.session.admin){
    return res.status(401).json({ success:false, message:'Authentication required' });
  }
  next();
}
