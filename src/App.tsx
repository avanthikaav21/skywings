import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FlightSearch from './components/FlightSearch';
import BookingForm from './components/BookingForm';
import UserDashboard from './components/UserDashboard';
import AdminPanel from './components/AdminPanel';
import ContactUs from './components/ContactUs';
import Login from './components/Login';
import Register from './components/Register';
import { User, Flight } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<string>('home');
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);

  // Load session from local storage on startup
  useEffect(() => {
    const savedUser = localStorage.getItem('skywings_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.id) {
          setCurrentUser(parsed);
        }
      } catch (err) {
        console.error('Failed to restore traveler session:', err);
      }
    }
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setActiveView('admin');
    } else {
      setActiveView('dashboard');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('skywings_user');
    setCurrentUser(null);
    setActiveView('home');
  };

  const handleStartToFly = () => {
    if (currentUser) {
      setActiveView('search-flights');
    } else {
      setActiveView('login');
    }
  };

  const handleSelectFlight = (flight: Flight) => {
    setSelectedFlight(flight);
    if (currentUser) {
      setActiveView('booking');
    } else {
      // Prompt user to sign in first to bind booking to user profile
      setActiveView('login');
    }
  };

  // Render view based on state
  const renderActiveView = () => {
    switch (activeView) {
      case 'home':
        return (
          <Hero 
            onStartToFly={handleStartToFly} 
            onNavigateToFlights={() => setActiveView('search-flights')} 
          />
        );
      case 'search-flights':
        return (
          <FlightSearch 
            onSelectFlight={handleSelectFlight} 
          />
        );
      case 'booking':
        if (!selectedFlight) {
          setActiveView('search-flights');
          return null;
        }
        return (
          <BookingForm 
            selectedFlight={selectedFlight} 
            currentUser={currentUser}
            onBookingSuccess={() => {
              setSelectedFlight(null);
              setActiveView('dashboard');
            }}
            onCancel={() => {
              setSelectedFlight(null);
              setActiveView('search-flights');
            }}
          />
        );
      case 'dashboard':
        return (
          <UserDashboard 
            currentUser={currentUser} 
            onNavigateToFlights={() => setActiveView('search-flights')}
          />
        );
      case 'admin':
        if (currentUser?.role !== 'admin') {
          setActiveView('home');
          return null;
        }
        return (
          <AdminPanel 
            currentUser={currentUser} 
          />
        );
      case 'contact':
        return <ContactUs />;
      case 'login':
        return (
          <Login 
            onLoginSuccess={handleLoginSuccess}
            onNavigateToRegister={() => setActiveView('register')}
            onBackToHome={() => setActiveView('home')}
          />
        );
      case 'register':
        return (
          <Register 
            onRegisterSuccess={() => setActiveView('login')}
            onNavigateToLogin={() => setActiveView('login')}
            onBackToHome={() => setActiveView('home')}
          />
        );
      default:
        return (
          <Hero 
            onStartToFly={handleStartToFly} 
            onNavigateToFlights={() => setActiveView('search-flights')} 
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-amber-500 selection:text-slate-950">
      {/* Top sticky Navbar */}
      <Navbar 
        currentUser={currentUser}
        activeView={activeView}
        onNavigate={(view) => {
          // Prevent access to checkout if no flight chosen
          if (view === 'booking' && !selectedFlight) {
            setActiveView('search-flights');
          } else {
            setActiveView(view);
          }
        }}
        onLogout={handleLogout}
      />

      {/* Main Screen Content */}
      <main className="flex-1">
        {renderActiveView()}
      </main>
    </div>
  );
}
