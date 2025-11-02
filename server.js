
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const app = express();

// Configure allowed frontend origin. In development this defaults to a common
// static-server origin (http://localhost:5500). In production set FRONTEND_ORIGIN
// to the exact origin of your frontend (no wildcard) so cookies + CORS work safely.
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5500';
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'sosi-secret',
  resave: false,
  saveUninitialized: false,
  // For cross-origin cookies to work in modern browsers:
  // - when in production (served over HTTPS) we use sameSite='none' and secure=true
  // - in development we prefer sameSite='lax' to avoid extra strictness
  cookie: {
    maxAge: 24*60*60*1000,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production'
  }
}));

// If behind a proxy (e.g., when deploying to Heroku or similar), enable trust proxy
// so express-session can set secure cookies correctly when using HTTPS termination.
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Static for uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Public routes
app.use('/api/categories', require('./routes/public/categories'));
app.use('/api/products', require('./routes/public/products'));
app.use('/api/cart', require('./routes/public/cart'));
app.use('/api/checkout', require('./routes/public/checkout'));
app.use('/api/orders', require('./routes/public/orders'));

// Admin routes
app.use('/api/admin', require('./routes/admin/auth'));
app.use('/api/admin/products', require('./routes/admin/products'));
app.use('/api/admin/orders', require('./routes/admin/orders'));
app.use('/api/admin', require('./routes/admin/stats'));

// Serve frontend locally (optional convenience)
app.use('/sosi-hair-store/frontend', express.static(path.join(__dirname, '../frontend')));

const PORT = process.env.PORT || 3008;
app.listen(PORT, () => console.log('Sosi Hair Store API running on port', PORT));
