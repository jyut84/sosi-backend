const db = require('../db');
(async () => {
  try {
    const original = '$2a$10$3QX4xM3rXxWb4wDmzM2wGuc6n5V8v1r3o0Qqk8i1qQnS1a4H9Q2kG';
    await db.execute('UPDATE users SET password_hash=? WHERE email=?', [original, 'admin@sosi.com']);
    console.log('restored original admin password hash');
    const [rows] = await db.execute('SELECT id,email,password_hash FROM users WHERE email=?', ['admin@sosi.com']);
    console.log(rows);
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(2);
  }
})();
