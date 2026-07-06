import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getDb } from './src/db/sqlite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser middleware
  app.use(express.json());

  // Initialize SQLite database
  const db = await getDb();
  console.log('SQLite Database connected and tables validated.');

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================

  // Register
  app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please enter all required fields.' });
    }

    try {
      const existingUser = await db.get('SELECT * FROM users WHERE email = ?', email);
      if (existingUser) {
        return res.status(400).json({ error: 'An account with this email already exists.' });
      }

      const result = await db.run(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        name,
        email,
        password, // Plain text for local mockup stability
        'user'
      );

      const user = { id: result.lastID, name, email, role: 'user' };
      res.status(201).json({ message: 'Account created successfully!', user });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Login
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    try {
      const user = await db.get('SELECT * FROM users WHERE email = ?', email);
      if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      res.json({
        message: 'Login successful!',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // FLIGHTS ENDPOINTS
  // ==========================================

  // Get Flights (Searchable)
  app.get('/api/flights', async (req, res) => {
    const { from, to, date, flightClass } = req.query;

    try {
      let query = 'SELECT * FROM flights WHERE 1=1';
      const params: any[] = [];

      if (from) {
        query += ' AND departure_city LIKE ?';
        params.push(`%${from}%`);
      }
      if (to) {
        query += ' AND arrival_city LIKE ?';
        params.push(`%${to}%`);
      }
      if (date) {
        query += ' AND departure_time LIKE ?';
        params.push(`${date}%`);
      }
      if (flightClass && flightClass !== 'All') {
        query += ' AND flight_class = ?';
        params.push(flightClass);
      }

      const flights = await db.all(query, ...params);
      res.json(flights);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Create Flight (Admin Only)
  app.post('/api/flights', async (req, res) => {
    const { flight_number, airline, departure_city, arrival_city, departure_time, arrival_time, price, available_seats, flight_class } = req.body;
    
    if (!flight_number || !airline || !departure_city || !arrival_city || !departure_time || !arrival_time || price === undefined || available_seats === undefined) {
      return res.status(400).json({ error: 'Please provide all flight details.' });
    }

    try {
      const result = await db.run(
        `INSERT INTO flights (flight_number, airline, departure_city, arrival_city, departure_time, arrival_time, price, available_seats, flight_class) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        flight_number, airline, departure_city, arrival_city, departure_time, arrival_time, price, available_seats, flight_class || 'Economy'
      );
      res.status(201).json({ id: result.lastID, message: 'Flight added successfully!' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update Flight (Admin Only)
  app.put('/api/flights/:id', async (req, res) => {
    const { id } = req.params;
    const { flight_number, airline, departure_city, arrival_city, departure_time, arrival_time, price, available_seats, flight_class } = req.body;

    try {
      await db.run(
        `UPDATE flights SET flight_number = ?, airline = ?, departure_city = ?, arrival_city = ?, departure_time = ?, arrival_time = ?, price = ?, available_seats = ?, flight_class = ?
         WHERE id = ?`,
        flight_number, airline, departure_city, arrival_city, departure_time, arrival_time, price, available_seats, flight_class, id
      );
      res.json({ message: 'Flight updated successfully!' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete Flight (Admin Only)
  app.delete('/api/flights/:id', async (req, res) => {
    const { id } = req.params;
    try {
      await db.run('DELETE FROM flights WHERE id = ?', id);
      res.json({ message: 'Flight deleted successfully!' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // BOOKINGS ENDPOINTS
  // ==========================================

  // Get Bookings (User or Admin)
  app.get('/api/bookings', async (req, res) => {
    const userId = req.headers['x-user-id'];
    const userRole = req.headers['x-user-role'];

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    try {
      let bookings;
      if (userRole === 'admin') {
        // Get all bookings for admin with user and flight details
        bookings = await db.all(`
          SELECT b.*, f.flight_number, f.airline, f.departure_city, f.arrival_city, f.departure_time, f.price, u.name as user_name, u.email as user_email
          FROM bookings b
          JOIN flights f ON b.flight_id = f.id
          JOIN users u ON b.user_id = u.id
          ORDER BY b.id DESC
        `);
      } else {
        // Get user bookings
        bookings = await db.all(`
          SELECT b.*, f.flight_number, f.airline, f.departure_city, f.arrival_city, f.departure_time, f.price
          FROM bookings b
          JOIN flights f ON b.flight_id = f.id
          WHERE b.user_id = ?
          ORDER BY b.id DESC
        `, userId);
      }
      res.json(bookings);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Create Booking & Payment
  app.post('/api/bookings', async (req, res) => {
    const userId = req.headers['x-user-id'];
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    const { flight_id, passenger_name, passenger_passport, passenger_age, booking_class, payment_method } = req.body;

    if (!flight_id || !passenger_name || !passenger_passport || !passenger_age || !booking_class) {
      return res.status(400).json({ error: 'Please supply passenger details and flight choice.' });
    }

    try {
      // Check seat availability
      const flight = await db.get('SELECT * FROM flights WHERE id = ?', flight_id);
      if (!flight) {
        return res.status(404).json({ error: 'Flight not found.' });
      }

      if (flight.available_seats <= 0) {
        return res.status(400).json({ error: 'Flight is fully booked.' });
      }

      // Generate seat number (simple seat generator like 14A, 14B, etc.)
      const seatLetter = ['A', 'B', 'C', 'D', 'E', 'F'][Math.floor(Math.random() * 6)];
      const seatRow = Math.floor(Math.random() * 30) + 1;
      const seatNumber = `${seatRow}${seatLetter}`;

      const bookingDate = new Date().toISOString().split('T')[0];

      // Insert booking
      const bookingResult = await db.run(
        `INSERT INTO bookings (user_id, flight_id, passenger_name, passenger_passport, passenger_age, seat_number, booking_class, status, booking_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        userId, flight_id, passenger_name, passenger_passport, passenger_age, seatNumber, booking_class, 'confirmed', bookingDate
      );

      const bookingId = bookingResult.lastID;

      // Decrement seats
      await db.run('UPDATE flights SET available_seats = available_seats - 1 WHERE id = ?', flight_id);

      // Create Payment entry
      const transactionId = 'TXN-' + Math.floor(Math.random() * 90000000 + 10000000);
      const paymentDate = new Date().toISOString().split('T')[0];
      await db.run(
        `INSERT INTO payments (booking_id, amount, payment_method, transaction_id, payment_status, payment_date)
         VALUES (?, ?, ?, ?, ?, ?)`,
        bookingId, flight.price, payment_method || 'Credit Card', transactionId, 'paid', paymentDate
      );

      res.status(201).json({
        message: 'Booking completed successfully!',
        bookingId,
        seatNumber,
        transactionId,
        price: flight.price
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Cancel Booking
  app.post('/api/bookings/:id/cancel', async (req, res) => {
    const userId = req.headers['x-user-id'];
    const userRole = req.headers['x-user-role'];
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    try {
      // Find booking
      const booking = await db.get('SELECT * FROM bookings WHERE id = ?', id);
      if (!booking) {
        return res.status(404).json({ error: 'Booking not found.' });
      }

      // Check access permission (user owns booking OR admin)
      if (booking.user_id !== Number(userId) && userRole !== 'admin') {
        return res.status(403).json({ error: 'Forbidden.' });
      }

      // Update status
      await db.run("UPDATE bookings SET status = 'cancelled' WHERE id = ?", id);

      // Return seat to available flight
      await db.run('UPDATE flights SET available_seats = available_seats + 1 WHERE id = ?', booking.flight_id);

      // Update payment status to refunded
      await db.run("UPDATE payments SET payment_status = 'refunded' WHERE booking_id = ?", id);

      res.json({ message: 'Booking cancelled successfully and ticket refunded!' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete Booking Directly (Admin Only)
  app.delete('/api/bookings/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const booking = await db.get('SELECT * FROM bookings WHERE id = ?', id);
      if (booking && booking.status !== 'cancelled') {
        await db.run('UPDATE flights SET available_seats = available_seats + 1 WHERE id = ?', booking.flight_id);
      }
      await db.run('DELETE FROM bookings WHERE id = ?', id);
      res.json({ message: 'Booking removed successfully!' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // REVIEWS ENDPOINTS
  // ==========================================

  // Get reviews
  app.get('/api/reviews', async (req, res) => {
    try {
      const reviews = await db.all('SELECT * FROM reviews ORDER BY id DESC LIMIT 20');
      res.json(reviews);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Add review
  app.post('/api/reviews', async (req, res) => {
    const userId = req.headers['x-user-id'];
    const { rating, comment, name } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ error: 'Please enter rating and comment.' });
    }

    try {
      const reviewDate = new Date().toISOString().split('T')[0];
      const userName = name || 'Anonymous';
      await db.run(
        `INSERT INTO reviews (user_id, user_name, rating, comment, review_date) VALUES (?, ?, ?, ?, ?)`,
        userId || 1, userName, rating, comment, reviewDate
      );
      res.status(201).json({ message: 'Review posted successfully!' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // CUSTOMER INQUIRY MESSAGES ENDPOINTS
  // ==========================================

  // Submit inquiry message
  app.post('/api/messages', async (req, res) => {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Please enter all message details.' });
    }

    try {
      const messageDate = new Date().toISOString().split('T')[0];
      await db.run(
        `INSERT INTO messages (name, email, subject, message, status, message_date) VALUES (?, ?, ?, ?, ?, ?)`,
        name, email, subject, message, 'unread', messageDate
      );
      res.status(201).json({ message: 'Message sent successfully! We will get back to you.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get messages (Admin Only)
  app.get('/api/messages', async (req, res) => {
    try {
      const messages = await db.all('SELECT * FROM messages ORDER BY id DESC');
      res.json(messages);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update message status (Admin Only)
  app.put('/api/messages/:id', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
      await db.run('UPDATE messages SET status = ? WHERE id = ?', status || 'read', id);
      res.json({ message: 'Message updated.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // ADMIN DASHBOARD STATISTICS
  // ==========================================

  app.get('/api/admin/stats', async (req, res) => {
    try {
      const flightsCount = await db.get('SELECT COUNT(*) as count FROM flights');
      const usersCount = await db.get("SELECT COUNT(*) as count FROM users WHERE role = 'user'");
      const bookingsCount = await db.get('SELECT COUNT(*) as count FROM bookings');
      
      const revenueData = await db.get(`
        SELECT SUM(amount) as total FROM payments WHERE payment_status = 'paid'
      `);

      const classRevenue = await db.all(`
        SELECT b.booking_class as class, SUM(p.amount) as revenue, COUNT(b.id) as count
        FROM bookings b
        JOIN payments p ON b.id = p.booking_id
        WHERE p.payment_status = 'paid'
        GROUP BY b.booking_class
      `);

      const popularRoutes = await db.all(`
        SELECT f.departure_city, f.arrival_city, COUNT(b.id) as count, SUM(p.amount) as revenue
        FROM bookings b
        JOIN flights f ON b.flight_id = f.id
        JOIN payments p ON b.id = p.booking_id
        WHERE p.payment_status = 'paid'
        GROUP BY f.departure_city, f.arrival_city
        ORDER BY count DESC
        LIMIT 5
      `);

      res.json({
        totalFlights: flightsCount?.count || 0,
        totalUsers: usersCount?.count || 0,
        totalBookings: bookingsCount?.count || 0,
        totalRevenue: revenueData?.total || 0,
        classRevenue,
        popularRoutes
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get Users (Admin Only)
  app.get('/api/users', async (req, res) => {
    try {
      const users = await db.all("SELECT id, name, email, role FROM users WHERE role != 'admin' ORDER BY id DESC");
      res.json(users);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete User (Admin Only)
  app.delete('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    try {
      await db.run('DELETE FROM users WHERE id = ?', id);
      res.json({ message: 'User deleted successfully!' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // VITE SERVER & FRONTEND HANDLERS
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkyWings app backend running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
