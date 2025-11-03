const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// MySQL Connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hotel_reservation_system'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection error:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const query = 'SELECT * FROM admin WHERE username = ?';
    db.query(query, [username], async (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (results.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // For demo: password is 'admin'
      if (password === 'admin' && username === 'admin') {
        const token = jwt.sign({ id: results[0].admin_id, role: 'admin' }, JWT_SECRET);
        return res.json({ token, user: { id: results[0].admin_id, username: results[0].username, role: 'admin' } });
      }

      res.status(401).json({ error: 'Invalid credentials' });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Customer Register
app.post('/api/customer/register', async (req, res) => {
  const { name, email, phone_number, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = 'INSERT INTO customer (name, email, phone_number, password) VALUES (?, ?, ?, ?)';
    
    db.query(query, [name, email, phone_number, hashedPassword], (err, results) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ error: 'Email already exists' });
        }
        return res.status(500).json({ error: 'Database error' });
      }

      const token = jwt.sign({ id: results.insertId, role: 'customer' }, JWT_SECRET);
      res.json({ token, user: { id: results.insertId, name, email, role: 'customer' } });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Customer Login
app.post('/api/customer/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const query = 'SELECT * FROM customer WHERE email = ?';
    db.query(query, [email], async (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (results.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const match = await bcrypt.compare(password, results[0].password);
      if (!match) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign({ id: results[0].customer_id, role: 'customer' }, JWT_SECRET);
      res.json({ 
        token, 
        user: { 
          id: results[0].customer_id, 
          name: results[0].name, 
          email: results[0].email,
          role: 'customer' 
        } 
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all hotels
app.get('/api/hotels', (req, res) => {
  const query = 'SELECT * FROM hotel';
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// Get hotel by ID
app.get('/api/hotels/:id', (req, res) => {
  const query = 'SELECT * FROM hotel WHERE hotel_id = ?';
  db.query(query, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.json(results[0]);
  });
});

// Get rooms by hotel ID
app.get('/api/hotels/:hotelId/rooms', (req, res) => {
  const { hotelId } = req.params;
  const query = 'SELECT * FROM room WHERE hotel_id = ? AND availability_status = "available"';
  db.query(query, [hotelId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// Create reservation
app.post('/api/reservations', authenticateToken, (req, res) => {
  const { room_id, check_in, check_out } = req.body;
  const customer_id = req.user.id;

  // Calculate total amount
  const getRoomPriceQuery = 'SELECT price FROM room WHERE room_id = ?';
  db.query(getRoomPriceQuery, [room_id], (err, roomResults) => {
    if (err || roomResults.length === 0) {
      return res.status(500).json({ error: 'Room not found' });
    }

    const checkIn = new Date(check_in);
    const checkOut = new Date(check_out);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const total_amount = roomResults[0].price * nights;

    const insertQuery = 'INSERT INTO reservation (customer_id, room_id, check_in, check_out, total_amount) VALUES (?, ?, ?, ?, ?)';
    db.query(insertQuery, [customer_id, room_id, check_in, check_out, total_amount], (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      // Update room availability
      const updateRoomQuery = 'UPDATE room SET availability_status = "occupied" WHERE room_id = ?';
      db.query(updateRoomQuery, [room_id]);

      res.json({ 
        reservation_id: results.insertId, 
        message: 'Reservation created successfully',
        total_amount 
      });
    });
  });
});

// Create payment
app.post('/api/payments', authenticateToken, (req, res) => {
  const { reservation_id, payment_method, amount } = req.body;

  const query = 'INSERT INTO payment (reservation_id, payment_method, amount, payment_status) VALUES (?, ?, ?, "completed")';
  db.query(query, [reservation_id, payment_method, amount], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    // Update reservation status
    const updateReservationQuery = 'UPDATE reservation SET reservation_status = "confirmed" WHERE reservation_id = ?';
    db.query(updateReservationQuery, [reservation_id]);

    res.json({ payment_id: results.insertId, message: 'Payment completed successfully' });
  });
});

// Get customer reservations
app.get('/api/reservations/customer', authenticateToken, (req, res) => {
  const customer_id = req.user.id;
  const query = `
    SELECT r.*, h.hotel_name, h.location, rm.room_type, rm.room_number, rm.price
    FROM reservation r
    JOIN room rm ON r.room_id = rm.room_id
    JOIN hotel h ON rm.hotel_id = h.hotel_id
    WHERE r.customer_id = ?
    ORDER BY r.created_at DESC
  `;
  db.query(query, [customer_id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// Admin: Get all customers
app.get('/api/admin/customers', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const query = 'SELECT customer_id, name, email, phone_number, created_at FROM customer ORDER BY created_at DESC';
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// Admin: Get all reservations
app.get('/api/admin/reservations', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const query = `
    SELECT r.*, c.name as customer_name, c.email, c.phone_number, 
           h.hotel_name, h.location, rm.room_type, rm.room_number
    FROM reservation r
    JOIN customer c ON r.customer_id = c.customer_id
    JOIN room rm ON r.room_id = rm.room_id
    JOIN hotel h ON rm.hotel_id = h.hotel_id
    ORDER BY r.created_at DESC
  `;
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});




