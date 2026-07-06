import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database | null = null;

export async function getDb(): Promise<Database> {
  if (db) return db;

  const dbPath = path.join(process.cwd(), 'skywings.db');
  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await initDb(db);
  return db;
}

async function initDb(database: Database) {
  // Enable foreign keys
  await database.exec('PRAGMA foreign_keys = ON;');

  // Create Users table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    );
  `);

  // Create Flights table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS flights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      flight_number TEXT NOT NULL,
      airline TEXT NOT NULL,
      departure_city TEXT NOT NULL,
      arrival_city TEXT NOT NULL,
      departure_time TEXT NOT NULL,
      arrival_time TEXT NOT NULL,
      price REAL NOT NULL,
      available_seats INTEGER NOT NULL,
      flight_class TEXT NOT NULL DEFAULT 'Economy'
    );
  `);

  // Create Bookings table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      flight_id INTEGER NOT NULL,
      passenger_name TEXT NOT NULL,
      passenger_passport TEXT NOT NULL,
      passenger_age INTEGER NOT NULL,
      seat_number TEXT NOT NULL,
      booking_class TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      booking_date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE
    );
  `);

  // Create Payments table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      payment_method TEXT NOT NULL,
      transaction_id TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'paid',
      payment_date TEXT NOT NULL,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
    );
  `);

  // Create Reviews table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      user_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      review_date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Create Messages table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread',
      message_date TEXT NOT NULL
    );
  `);

  // Seed Admin User if not exists (password: admin123)
  const adminUser = await database.get('SELECT * FROM users WHERE email = ?', 'admin@skywings.com');
  if (!adminUser) {
    // Admin password set directly as plain-text for simplicity or hash, let's use direct comparison
    await database.run(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      'SkyWings Admin',
      'admin@skywings.com',
      'admin123',
      'admin'
    );
    console.log('Admin user seeded: admin@skywings.com / admin123');
  }

  // Seed default Flights if empty
  const flightsCount = await database.get('SELECT COUNT(*) as count FROM flights');
  if (flightsCount && flightsCount.count === 0) {
    const sampleFlights = [
      { flight_number: 'SW-101', airline: 'SkyWings Prime', departure_city: 'New York (JFK)', arrival_city: 'London (LHR)', departure_time: '2026-07-10 08:30', arrival_time: '2026-07-10 20:30', price: 450, available_seats: 120, flight_class: 'Economy' },
      { flight_number: 'SW-102', airline: 'SkyWings Prime', departure_city: 'New York (JFK)', arrival_city: 'London (LHR)', departure_time: '2026-07-10 08:30', arrival_time: '2026-07-10 20:30', price: 850, available_seats: 40, flight_class: 'Business' },
      { flight_number: 'SW-103', airline: 'SkyWings Prime', departure_city: 'New York (JFK)', arrival_city: 'London (LHR)', departure_time: '2026-07-10 08:30', arrival_time: '2026-07-10 20:30', price: 1500, available_seats: 12, flight_class: 'First' },
      
      { flight_number: 'SW-201', airline: 'SkyWings Express', departure_city: 'Los Angeles (LAX)', arrival_city: 'Tokyo (NRT)', departure_time: '2026-07-12 11:15', arrival_time: '2026-07-13 15:00', price: 650, available_seats: 150, flight_class: 'Economy' },
      { flight_number: 'SW-202', airline: 'SkyWings Express', departure_city: 'Los Angeles (LAX)', arrival_city: 'Tokyo (NRT)', departure_time: '2026-07-12 11:15', arrival_time: '2026-07-13 15:00', price: 1200, available_seats: 30, flight_class: 'Business' },

      { flight_number: 'SW-301', airline: 'SkyWings Luxury', departure_city: 'Paris (CDG)', arrival_city: 'Dubai (DXB)', departure_time: '2026-07-14 14:00', arrival_time: '2026-07-14 22:30', price: 550, available_seats: 80, flight_class: 'Economy' },
      { flight_number: 'SW-302', airline: 'SkyWings Luxury', departure_city: 'Paris (CDG)', arrival_city: 'Dubai (DXB)', departure_time: '2026-07-14 14:00', arrival_time: '2026-07-14 22:30', price: 950, available_seats: 24, flight_class: 'Business' },
      { flight_number: 'SW-303', airline: 'SkyWings Luxury', departure_city: 'Paris (CDG)', arrival_city: 'Dubai (DXB)', departure_time: '2026-07-14 14:00', arrival_time: '2026-07-14 22:30', price: 2100, available_seats: 8, flight_class: 'First' },

      { flight_number: 'SW-401', airline: 'SkyWings Shuttle', departure_city: 'London (LHR)', arrival_city: 'Paris (CDG)', departure_time: '2026-07-15 09:00', arrival_time: '2026-07-15 10:15', price: 95, available_seats: 60, flight_class: 'Economy' },
      { flight_number: 'SW-402', airline: 'SkyWings Shuttle', departure_city: 'London (LHR)', arrival_city: 'Paris (CDG)', departure_time: '2026-07-15 13:30', arrival_time: '2026-07-15 14:45', price: 110, available_seats: 55, flight_class: 'Economy' },
      { flight_number: 'SW-403', airline: 'SkyWings Shuttle', departure_city: 'London (LHR)', arrival_city: 'Paris (CDG)', departure_time: '2026-07-15 18:00', arrival_time: '2026-07-15 19:15', price: 95, available_seats: 64, flight_class: 'Economy' },

      { flight_number: 'SW-501', airline: 'SkyWings Global', departure_city: 'Singapore (SIN)', arrival_city: 'Sydney (SYD)', departure_time: '2026-07-16 23:45', arrival_time: '2026-07-17 09:15', price: 400, available_seats: 110, flight_class: 'Economy' },
      { flight_number: 'SW-502', airline: 'SkyWings Global', departure_city: 'Singapore (SIN)', arrival_city: 'Sydney (SYD)', departure_time: '2026-07-16 23:45', arrival_time: '2026-07-17 09:15', price: 780, available_seats: 28, flight_class: 'Business' }
    ];

    for (const f of sampleFlights) {
      await database.run(
        `INSERT INTO flights (flight_number, airline, departure_city, arrival_city, departure_time, arrival_time, price, available_seats, flight_class) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        f.flight_number, f.airline, f.departure_city, f.arrival_city, f.departure_time, f.arrival_time, f.price, f.available_seats, f.flight_class
      );
    }
    console.log('Sample flights seeded.');
  }

  // Seed default Reviews if empty
  const reviewsCount = await database.get('SELECT COUNT(*) as count FROM reviews');
  if (reviewsCount && reviewsCount.count === 0) {
    const sampleReviews = [
      { user_name: 'John Doe', rating: 5, comment: 'Incredible experience booking with SkyWings! Super fast ticket generation and awesome premium cabin flights.', review_date: '2026-07-01' },
      { user_name: 'Jane Smith', rating: 5, comment: 'Extremely professional customer support, clean visual booking process, and great prices. Will fly with them again!', review_date: '2026-07-03' },
      { user_name: 'Robert Johnson', rating: 4, comment: 'Nice, modern UI. Booking is very simple. Highly recommended for business travelers.', review_date: '2026-07-04' }
    ];

    for (const r of sampleReviews) {
      // Seed reviews under administrative or synthetic user IDs
      await database.run(
        `INSERT INTO reviews (user_id, user_name, rating, comment, review_date) VALUES (?, ?, ?, ?, ?)`,
        1, r.user_name, r.rating, r.comment, r.review_date
      );
    }
    console.log('Sample reviews seeded.');
  }
}
