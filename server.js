const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Replace the existing POST /api/bookings endpoint in server.js with this:

app.post('/api/bookings', authenticateToken, (req, res) => {
  const { 
    hotel_id, 
    check_in, 
    check_out, 
    total_price,
    payment_method,
    advance_percentage,
    advance_amount,
    status = 'confirmed'
  } = req.body;
  
  const query = `
    INSERT INTO bookings 
    (user_id, hotel_id, check_in, check_out, total_price, payment_method, advance_percentage, advance_amount, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.query(
    query, 
    [req.user.id, hotel_id, check_in, check_out, total_price, payment_method, advance_percentage, advance_amount, status], 
    (err, result) => {
      if (err) {
        console.error('Booking error:', err);
        return res.json({ success: false, error: err.message });
      }
      res.json({ success: true, booking_id: result.insertId });
    }
  );
});

// Database Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Muntasir@2025', // CHANGE THIS
  database: 'tripmate'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('✅ Connected to MySQL Database');
});

// JWT Secret
const JWT_SECRET = 'your-secret-key-change-this';

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone } = req.body;
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = 'INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)';
    
    db.query(query, [name, email, hashedPassword, phone], (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.json({ success: false, error: 'Email already exists' });
        }
        return res.json({ success: false, error: err.message });
      }
      
      const token = jwt.sign({ id: result.insertId, email }, JWT_SECRET);
      res.json({ success: true, token, user: { id: result.insertId, name, email } });
    });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const query = 'SELECT * FROM users WHERE email = ?';
  db.query(query, [email], async (err, results) => {
    if (err) return res.json({ success: false, error: err.message });
    if (results.length === 0) {
      return res.json({ success: false, error: 'User not found' });
    }
    
    const user = results[0];
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.json({ success: false, error: 'Invalid password' });
    }
    
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
    res.json({ 
      success: true, 
      token, 
      user: { id: user.id, name: user.name, email: user.email } 
    });
  });
});

// ==================== DESTINATIONS ROUTES ====================

app.get('/api/destinations', (req, res) => {
  const query = 'SELECT * FROM destinations';
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/destinations/:id', (req, res) => {
  const query = 'SELECT * FROM destinations WHERE id = ?';
  db.query(query, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(results[0]);
  });
});

// ==================== GROUPS ROUTES ====================

app.get('/api/groups', (req, res) => {
  const query = `
    SELECT tg.*, d.name as destination_name, d.image_url,
           COUNT(gm.user_id) as member_count
    FROM travel_groups tg
    LEFT JOIN destinations d ON tg.destination_id = d.id
    LEFT JOIN group_members gm ON tg.id = gm.group_id
    GROUP BY tg.id
    ORDER BY tg.created_at DESC
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/groups/:id', (req, res) => {
  const groupQuery = `
    SELECT tg.*, d.name as destination_name, d.image_url,
           COUNT(gm.user_id) as member_count
    FROM travel_groups tg
    LEFT JOIN destinations d ON tg.destination_id = d.id
    LEFT JOIN group_members gm ON tg.id = gm.group_id
    WHERE tg.id = ?
    GROUP BY tg.id
  `;
  
  const membersQuery = `
    SELECT u.id, u.name, u.email
    FROM group_members gm
    JOIN users u ON gm.user_id = u.id
    WHERE gm.group_id = ?
  `;
  
  db.query(groupQuery, [req.params.id], (err, groupResults) => {
    if (err) return res.status(500).json({ error: err.message });
    if (groupResults.length === 0) return res.status(404).json({ error: 'Not found' });
    
    db.query(membersQuery, [req.params.id], (err, memberResults) => {
      if (err) return res.status(500).json({ error: err.message });
      
      const group = groupResults[0];
      group.members = memberResults;
      res.json(group);
    });
  });
});

app.post('/api/groups', authenticateToken, (req, res) => {
  const { group_name, destination_id, group_size, start_date, end_date, description, budget } = req.body;
  
  const query = `
    INSERT INTO travel_groups 
    (group_name, creator_id, destination_id, group_size, start_date, end_date, description, budget) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.query(query, [group_name, req.user.id, destination_id, group_size, start_date, end_date, description, budget], 
    (err, result) => {
      if (err) return res.json({ success: false, error: err.message });
      
      // Add creator as first member
      const memberQuery = 'INSERT INTO group_members (group_id, user_id) VALUES (?, ?)';
      db.query(memberQuery, [result.insertId, req.user.id], (err) => {
        if (err) console.error('Error adding creator to group:', err);
        res.json({ success: true, groupId: result.insertId });
      });
    }
  );
});

app.post('/api/groups/:id/join', authenticateToken, (req, res) => {
  const query = 'INSERT INTO group_members (group_id, user_id) VALUES (?, ?)';
  db.query(query, [req.params.id, req.user.id], (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.json({ success: false, error: 'Already a member' });
      }
      return res.json({ success: false, error: err.message });
    }
    res.json({ success: true });
  });
});

// ==================== HOTELS ROUTES ====================

app.get('/api/hotels', (req, res) => {
  const query = 'SELECT * FROM hotels ORDER BY rating DESC';
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ==================== BOOKINGS ROUTES ====================

app.get('/api/bookings', authenticateToken, (req, res) => {
  const query = `
    SELECT b.*, h.name as hotel_name, d.name as destination_name
    FROM bookings b
    LEFT JOIN hotels h ON b.hotel_id = h.id
    LEFT JOIN destinations d ON h.destination_id = d.id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `;
  
  db.query(query, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/bookings', authenticateToken, (req, res) => {
  const { hotel_id, check_in, check_out, total_price } = req.body;
  
  const query = `
    INSERT INTO bookings (user_id, hotel_id, check_in, check_out, total_price, status) 
    VALUES (?, ?, ?, ?, ?, 'confirmed')
  `;
  
  db.query(query, [req.user.id, hotel_id, check_in, check_out, total_price], (err, result) => {
    if (err) return res.json({ success: false, error: err.message });
    res.json({ success: true, bookingId: result.insertId });
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// //TODO: Send payment data to your backend API
//     Example:
//     fetch(`http://localhost:5000/api/bookings/${bookingId}/payment`, {
//         method: 'POST',
//         headers: {
//             'Authorization': `Bearer ${localStorage.getItem('token')}`,
//             'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({
//             paymentMethod: selectedPayment,
//             advancePercentage: advancePercent,
//             amountToPay: advanceAmount
//         })
//     });