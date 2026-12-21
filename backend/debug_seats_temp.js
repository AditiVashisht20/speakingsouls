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
  console.log('Connected to Database.');

  const sql = `
    SELECT e.*, 
      (SELECT COUNT(*) FROM reservations r WHERE r.event_name = e.event_name AND r.event_city = e.city AND DATE(r.event_date) = DATE(e.event_date) AND r.ticket_type = 'performer') AS booked_performer_seats,
      (SELECT COUNT(*) FROM reservations r WHERE r.event_name = e.event_name AND r.event_city = e.city AND DATE(r.event_date) = DATE(e.event_date) AND r.ticket_type = 'audience') AS booked_audience_seats
    FROM events e
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching events:', err.message);
    } else {
      console.log('Events in DB:', results);
    }
    db.end();
  });
});
