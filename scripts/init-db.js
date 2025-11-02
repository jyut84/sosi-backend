const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async ()=>{
  try{
    const host = process.env.DB_HOST || 'localhost';
    const user = process.env.DB_USER || 'root';
    const password = process.env.DB_PASS || '';
    console.log('Connecting to MySQL', { host, user });

    const conn = await mysql.createConnection({ host, user, password, multipleStatements: true });

    const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    const seedPath = path.join(__dirname, '..', '..', 'database', 'seed.sql');

    const schema = fs.readFileSync(schemaPath, 'utf8');
    const seed = fs.readFileSync(seedPath, 'utf8');

    console.log('Running schema.sql ...');
    await conn.query(schema);
    console.log('schema applied');

    console.log('Running seed.sql ...');
    await conn.query(seed);
    console.log('seed applied');

    // Verify
    const [rows] = await conn.query("SELECT COUNT(*) AS c FROM users");
    console.log('users count:', rows[0].c);

    await conn.end();
    process.exit(0);
  }catch(err){
    console.error('ERROR', err.message || err);
    process.exit(2);
  }
})();
