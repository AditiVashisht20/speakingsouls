const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'event_db'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  }

  db.query('SELECT * FROM reservations', (err, results) => {
    if (err) {
      console.error('Error fetching reservations:', err.message);
    } else {
      console.log('Reservations in DB:', results);
    }
    db.end();
  });
});
