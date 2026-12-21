const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
//const posterPath = req.file.filename; // instead of `/uploads/...`
const app = express();
const port = 5000;
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const nodemailer = require("nodemailer");
require("dotenv").config();
const { sendBookingConfirmation } = require("./mailer");
const { verifyPaymentScreenshot } = require("./paymentCheck");

// Set storage engine
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Folder where images will be storedss
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Rename with timestamp
  },
});

const upload = multer({ storage });

//node -e "require('dotenv').config(); const { sendBookingConfirmation } = require('./mailer'); sendBookingConfirmation({ to: 'aditivashisht20211@gmail.com', user_name: 'Aditi', event_name: 'Music day', event_date: '2026-07-20', event_city: 'Mumbai', phone_number: '09988855250' }).then(console.log).catch(console.error);"


// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123456', // ⚠️ Replace with your MySQL password
  database: 'event_db',           // ⚠️ Ensure this database exists
  dateStrings: true
});


db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Connected to MySQL database!');
  }
});

// Submit Booking Route
app.post('/submit', (req, res) => {
  const { name, email, contact, message } = req.body;

  const query = `
    INSERT INTO bookings (name, email, contact, message)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    query,
    [name, email, contact, message],
    (err, result) => {
      if (err) {
        console.error('❌ Insert error:', err.message);
        res.status(500).send('Failed to save booking');
      } else {
        res.status(200).send('✅ Booking saved successfully!');
      }
    }
  );
});

app.get('/admin', (req, res) => {
  const query = 'SELECT * FROM bookings';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching data:', err);
      res.status(500).send('Server error');
    } else {
      res.json(results);
    }
  });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});

app.post('/api/events', upload.fields([{ name: 'poster', maxCount: 1 }, { name: 'qrCode', maxCount: 1 }]), (req, res) => {
  const { eventName, eventDate, venue, city, ticketPrice, eventTime, endTime, ticketing_url, performerTicketPrice, audienceTicketPrice, performerSeats, audienceSeats } = req.body;
  const posterFile = req.files['poster'] ? req.files['poster'][0] : null;
  const qrCodeFile = req.files['qrCode'] ? req.files['qrCode'][0] : null;
  const posterPath = posterFile ? posterFile.filename : null;
  const qrCodePath = qrCodeFile ? qrCodeFile.filename : null;

  const sql = `INSERT INTO events (event_name, event_date, venue, city, ticket_price, event_time, end_time, poster, ticketing_url, performer_price, audience_price, qr_code, performer_seats, audience_seats) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const values = [eventName, eventDate, venue, city, ticketPrice || null, eventTime, endTime || null, posterPath, ticketing_url, performerTicketPrice || null, audienceTicketPrice || null, qrCodePath || null, performerSeats || null, audienceSeats || null];

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ message: 'Event added successfully' });
  });
});
// Fetch all events
app.get('/api/events', (req, res) => {
  const sql = `
    SELECT e.*, 
      (SELECT COUNT(*) FROM reservations r WHERE r.event_name = e.event_name AND r.event_city = e.city AND DATE(r.event_date) = DATE(e.event_date) AND r.ticket_type = 'performer') AS booked_performer_seats,
      (SELECT COUNT(*) FROM reservations r WHERE r.event_name = e.event_name AND r.event_city = e.city AND DATE(r.event_date) = DATE(e.event_date) AND r.ticket_type = 'audience') AS booked_audience_seats
    FROM events e
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching events:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    // console.log("Raw DB Results:", results)
    //     res.json(results);
    //   });
    // });

    const events = results.map(event => {
      let filename = event.poster;
      if (filename && filename.startsWith("uploads/")) {
        filename = filename.replace("/uploads/", "");
      } else if (filename && filename.startsWith("/uploads/")) {
        filename = filename.replace("/uploads/", "");
      }

      // console.log("After fix poster:", filename);
      return {
        ...event,
        poster: filename ? `http://localhost:${port}/uploads/${filename}` : null
      };
    });

    // console.log("Final Events Sent:", events);
    res.json(events);
  });
});


// Delete event
app.delete('/api/events/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM events WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ message: 'Event deleted successfully' });
  });
});

// Update event
app.put('/api/events/:id', upload.fields([{ name: 'poster', maxCount: 1 }, { name: 'qrCode', maxCount: 1 }]), (req, res) => {
  const { id } = req.params;
  const { eventName, eventDate, venue, city, ticketPrice, eventTime, endTime, ticketing_url, performerTicketPrice, audienceTicketPrice, performerSeats, audienceSeats } = req.body;

  // First fetch existing event details to keep old poster/qr_code if not re-uploaded
  db.query('SELECT poster, qr_code FROM events WHERE id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Event not found' });

    const existingEvent = results[0];
    
    const posterPath = req.files && req.files['poster'] && req.files['poster'][0] 
      ? req.files['poster'][0].filename 
      : existingEvent.poster;

    const qrCodePath = req.files && req.files['qrCode'] && req.files['qrCode'][0] 
      ? req.files['qrCode'][0].filename 
      : existingEvent.qr_code;

    const sql = `UPDATE events 
                 SET event_name = ?, event_date = ?, venue = ?, city = ?, ticket_price = ?, event_time = ?, end_time = ?, poster = ?, ticketing_url = ?, performer_price = ?, audience_price = ?, qr_code = ?, performer_seats = ?, audience_seats = ? 
                 WHERE id = ?`;

    const values = [
      eventName, 
      eventDate, 
      venue, 
      city, 
      ticketPrice, 
      eventTime, 
      endTime || null, 
      posterPath, 
      ticketing_url, 
      performerTicketPrice || null, 
      audienceTicketPrice || null, 
      qrCodePath, 
      performerSeats || null, 
      audienceSeats || null, 
      id
    ];

    db.query(sql, values, (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(200).json({ message: 'Event updated successfully' });
    });
  });
});

app.post('/api/reservations', upload.single('payment_screenshot'), (req, res) => {
  console.log('Reservation route hit');
  console.log('Request body:', req.body);

  const { event_name, event_city, event_date, user_name, phone_number, email, ticket_type, amount, genre } = req.body;
  const paymentScreenshotFile = req.file ? req.file.filename : null;

  // Validate event details, QR code, and seat availability
  const checkSql = `
    SELECT e.qr_code, e.ticketing_url, e.audience_seats, e.performer_seats,
      e.ticket_price, e.performer_price, e.audience_price,
      (SELECT COUNT(*) FROM reservations r WHERE r.event_name = e.event_name AND r.event_city = e.city AND DATE(r.event_date) = DATE(e.event_date) AND r.ticket_type = 'performer') AS booked_performer_seats,
      (SELECT COUNT(*) FROM reservations r WHERE r.event_name = e.event_name AND r.event_city = e.city AND DATE(r.event_date) = DATE(e.event_date) AND r.ticket_type = 'audience') AS booked_audience_seats
    FROM events e
    WHERE e.event_name = ? AND e.city = ? AND DATE(e.event_date) = DATE(?)
  `;

  db.query(checkSql, [event_name, event_city, event_date], async (err, results) => {
    if (err) {
      console.error('Error checking event/seats:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const event = results[0];
    const hasQr = event.qr_code;
    // Events sold through an external ticketing link are paid there, so no screenshot is needed.
    const hasTicketingUrl = event.ticketing_url && String(event.ticketing_url).trim() !== '';
    if (hasQr && !hasTicketingUrl && !paymentScreenshotFile) {
      return res.status(400).json({ error: 'Payment screenshot required for events with QR code.' });
    }

    // Validate audience seats limit
    if (ticket_type === 'audience') {
      const limit = event.audience_seats;
      const booked = event.booked_audience_seats;
      if (limit !== null && limit !== '' && booked >= parseInt(limit, 10)) {
        return res.status(400).json({ error: 'Sorry, audience seats are full!' });
      }
    }

    // Validate performer seats limit
    if (ticket_type === 'performer') {
      const limit = event.performer_seats;
      const booked = event.booked_performer_seats;
      if (limit !== null && limit !== '' && booked >= parseInt(limit, 10)) {
        return res.status(400).json({ error: 'Sorry, performer seats are full!' });
      }
    }

    // Make sure the uploaded screenshot really is a successful payment of the ticket price.
    if (req.file && hasQr && !hasTicketingUrl) {
      const priceFor = { performer: event.performer_price, audience: event.audience_price };
      const rawPrice = ticket_type ? priceFor[ticket_type] : event.ticket_price;
      const expectedAmount = rawPrice !== null && rawPrice !== undefined && rawPrice !== '' && !isNaN(Number(rawPrice))
        ? Number(rawPrice)
        : null;

      const check = await verifyPaymentScreenshot(req.file.path, expectedAmount);
      if (!check.ok) {
        fs.unlink(req.file.path, () => {});
        return res.status(400).json({ error: check.error });
      }
    }

    const sql = `
      INSERT INTO reservations (event_name, event_city, event_date, user_name, phone_number, email, payment_screenshot, ticket_type, amount, genre)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [event_name, event_city, event_date, user_name, phone_number, email, paymentScreenshotFile, ticket_type || null, amount || null, genre || null];

    db.query(sql, values, async (err, result) => {
      if (err) {
        console.error('Error saving reservation:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      // Send confirmation email in the background
      if (email) {
        sendBookingConfirmation({
          to: email,
          user_name,
          event_name,
          event_date,
          event_city,
          phone_number,
        }).catch(mailErr => {
          console.error('Async email dispatch failed:', mailErr);
        });
      }

      res.status(200).json({ message: 'Reservation saved successfully' });
    });
  });
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  console.log('Received:', username, password);

  db.query(
    'SELECT * FROM admin WHERE username = ? AND password = ?',
    [username, password],
    (err, rows) => {
      if (err) {
        console.error('Error during admin login:', err);
        return res.status(500).json({ success: false, message: 'Server error' });
      }

      if (rows.length > 0) {
        res.json({ success: true, message: 'Login successful' });
      } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
    }
  );
});

app.get('/api/reservations', (req, res) => {
  const sql = `SELECT * FROM reservations ORDER BY id DESC`;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching reservations:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    //console.log('Fetched reservations from front end', results);
    res.json(results);
  });
});