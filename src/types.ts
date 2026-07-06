export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Flight {
  id: number;
  flight_number: string;
  airline: string;
  departure_city: string;
  arrival_city: string;
  departure_time: string;
  arrival_time: string;
  price: number;
  available_seats: number;
  flight_class: 'Economy' | 'Business' | 'First';
}

export interface Booking {
  id: number;
  user_id: number;
  flight_id: number;
  passenger_name: string;
  passenger_passport: string;
  passenger_age: number;
  seat_number: string;
  booking_class: string;
  status: 'confirmed' | 'cancelled';
  booking_date: string;
  
  // Joined fields
  flight_number?: string;
  airline?: string;
  departure_city?: string;
  arrival_city?: string;
  departure_time?: string;
  price?: number;
  user_name?: string;
  user_email?: string;
}

export interface Review {
  id: number;
  user_id: number;
  user_name: string;
  rating: number;
  comment: string;
  review_date: string;
}

export interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read';
  message_date: string;
}
