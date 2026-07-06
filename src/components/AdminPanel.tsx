import React, { useState, useEffect } from 'react';
import { Shield, Plane, Users, Calendar, DollarSign, Mail, Plus, Trash2, Edit2, CheckCircle, RefreshCcw, AlertTriangle, ArrowRight, BarChart3, Star, X } from 'lucide-react';
import { Flight, User, Booking, Message } from '../types';

interface AdminPanelProps {
  currentUser: User | null;
}

export default function AdminPanel({ currentUser }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'flights' | 'users' | 'bookings' | 'messages'>('dashboard');

  // Stats State
  const [stats, setStats] = useState<any>({
    totalFlights: 0,
    totalUsers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    classRevenue: [],
    popularRoutes: []
  });

  // Database lists
  const [flights, setFlights] = useState<Flight[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Flight CRUD Form State
  const [editingFlightId, setEditingFlightId] = useState<number | null>(null);
  const [flightNumber, setFlightNumber] = useState('');
  const [airline, setAirline] = useState('');
  const [departureCity, setDepartureCity] = useState('');
  const [arrivalCity, setArrivalCity] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [price, setPrice] = useState('');
  const [seats, setSeats] = useState('');
  const [flightClass, setFlightClass] = useState<'Economy' | 'Business' | 'First'>('Economy');

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // 1. Fetch Stats
      if (activeTab === 'dashboard') {
        const res = await fetch('/api/admin/stats');
        const data = await res.json();
        setStats(data);
      }

      // 2. Fetch Flights
      if (activeTab === 'flights') {
        const res = await fetch('/api/flights');
        const data = await res.json();
        setFlights(data);
      }

      // 3. Fetch Users
      if (activeTab === 'users') {
        const res = await fetch('/api/users');
        const data = await res.json();
        setUsers(data);
      }

      // 4. Fetch Bookings
      if (activeTab === 'bookings') {
        const res = await fetch('/api/bookings', {
          headers: {
            'x-user-id': String(currentUser?.id || 1),
            'x-user-role': 'admin'
          }
        });
        const data = await res.json();
        setBookings(data);
      }

      // 5. Fetch Messages
      if (activeTab === 'messages') {
        const res = await fetch('/api/messages');
        const data = await res.json();
        setMessages(data);
      }

    } catch (err: any) {
      setError('An error occurred synchronizing admin datasets.');
    } finally {
      setLoading(false);
    }
  };

  // --- FLIGHTS CRUD ACTIONS ---
  const handleSaveFlight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flightNumber || !airline || !departureCity || !arrivalCity || !departureTime || !arrivalTime || !price || !seats) {
      setError('Please fill out all flight metrics.');
      return;
    }

    setError('');
    setSuccess('');

    const payload = {
      flight_number: flightNumber,
      airline,
      departure_city: departureCity,
      arrival_city: arrivalCity,
      departure_time: departureTime,
      arrival_time: arrivalTime,
      price: Number(price),
      available_seats: Number(seats),
      flight_class: flightClass
    };

    try {
      let response;
      if (editingFlightId) {
        // Edit
        response = await fetch(`/api/flights/${editingFlightId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // Create
        response = await fetch('/api/flights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save flight entry.');

      setSuccess(editingFlightId ? 'Flight revised successfully!' : 'Flight scheduled successfully!');
      clearFlightForm();
      fetchAdminData();
    } catch (err: any) {
      setError(err.message || 'Error occurred saving flight.');
    }
  };

  const handleEditFlightClick = (f: Flight) => {
    setEditingFlightId(f.id);
    setFlightNumber(f.flight_number);
    setAirline(f.airline);
    setDepartureCity(f.departure_city);
    setArrivalCity(f.arrival_city);
    setDepartureTime(f.departure_time);
    setArrivalTime(f.arrival_time);
    setPrice(String(f.price));
    setSeats(String(f.available_seats));
    setFlightClass(f.flight_class);
  };

  const handleDeleteFlight = async (id: number) => {
    if (!window.confirm('Delete this scheduled flight? This deletes associated bookings.')) return;
    try {
      const res = await fetch(`/api/flights/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Deletion failed.');
      setSuccess('Flight removed from active database.');
      fetchAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const clearFlightForm = () => {
    setEditingFlightId(null);
    setFlightNumber('');
    setAirline('');
    setDepartureCity('');
    setArrivalCity('');
    setDepartureTime('');
    setArrivalTime('');
    setPrice('');
    setSeats('');
    setFlightClass('Economy');
  };

  // --- USERS ACTIONS ---
  const handleDeleteUser = async (id: number) => {
    if (!window.confirm('Purge this traveler profile and cancel active bookings?')) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Deletion failed.');
      setSuccess('User profile purged.');
      fetchAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // --- BOOKINGS ACTIONS ---
  const handleRemoveBooking = async (id: number) => {
    if (!window.confirm('Remove booking? If confirmed, this cancels reservation and restores aircraft seating capacity.')) return;
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Deletion failed.');
      setSuccess('Booking entry removed.');
      fetchAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // --- MESSAGES ACTIONS ---
  const handleMarkMessageRead = async (id: number) => {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'read' })
      });
      if (res.ok) {
        setSuccess('Message marked as read.');
        fetchAdminData();
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10" id="skywings-admin-panel">
      {/* Admin Title Board */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <span className="text-xs text-rose-500 font-mono font-bold tracking-widest uppercase block mb-1">Administrative Control Desk</span>
          <h1 className="font-sans font-extrabold text-3xl text-white flex items-center gap-2">
            <Shield className="w-8 h-8 text-rose-500" /> SkyWings Admin Portal
          </h1>
        </div>

        {/* Tab triggers */}
        <div className="flex flex-wrap gap-2" id="admin-tabs">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'flights', label: 'Manage Flights', icon: Plane },
            { id: 'users', label: 'Manage Users', icon: Users },
            { id: 'bookings', label: 'Manage Bookings', icon: Calendar },
            { id: 'messages', label: 'Inquiries Inbox', icon: Mail }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wide uppercase border transition-all ${
                  activeTab === tab.id
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {success && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-900/50 text-emerald-300 rounded-xl mb-6 text-sm flex items-center gap-2.5">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-950/40 border border-red-900/50 text-red-300 rounded-xl mb-6 text-sm flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {loading && activeTab !== 'flights' ? (
        <div className="flex flex-col items-center justify-center py-20 bg-slate-900/40 border border-slate-800/80 rounded-2xl">
          <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 text-sm font-mono">Synchronizing global operations ledger...</p>
        </div>
      ) : (
        <div>
          {/* ==========================================
              TAB 1: REVENUE DASHBOARD
              ========================================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8" id="admin-dashboard-tab">
              {/* Stat cards bento grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center gap-4">
                  <div className="p-3.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Accumulated Income</span>
                    <span className="text-2xl font-extrabold text-white font-mono mt-0.5 block">${stats.totalRevenue}</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center gap-4">
                  <div className="p-3.5 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
                    <Plane className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Scheduled Flights</span>
                    <span className="text-2xl font-extrabold text-white font-mono mt-0.5 block">{stats.totalFlights}</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center gap-4">
                  <div className="p-3.5 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Registered Passengers</span>
                    <span className="text-2xl font-extrabold text-white font-mono mt-0.5 block">{stats.totalUsers}</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center gap-4">
                  <div className="p-3.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Seating Checkouts</span>
                    <span className="text-2xl font-extrabold text-white font-mono mt-0.5 block">{stats.totalBookings}</span>
                  </div>
                </div>
              </div>

              {/* Graphic Chart Columns */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Popular routes custom vertical column chart */}
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
                  <h3 className="font-sans font-extrabold text-lg text-white mb-1">Busiest Airport Routes</h3>
                  <p className="text-xs text-slate-500 mb-6 font-mono uppercase">Top 5 routes by booking sales count</p>

                  <div className="space-y-4">
                    {stats.popularRoutes?.length > 0 ? (
                      stats.popularRoutes.map((route: any, idx: number) => {
                        const maxCount = Math.max(...stats.popularRoutes.map((r: any) => r.count));
                        const percentage = maxCount > 0 ? (route.count / maxCount) * 100 : 0;

                        return (
                          <div key={idx} className="space-y-1.5">
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-bold text-slate-300">{route.departure_city.split(' ')[0]} to {route.arrival_city.split(' ')[0]}</span>
                              <span className="font-mono text-slate-400 font-semibold">{route.count} sales (${route.revenue})</span>
                            </div>
                            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
                              <div 
                                className="bg-gradient-to-r from-rose-500 to-rose-400 h-full rounded-full transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-10 text-slate-600 text-xs font-mono">No route analytics loaded yet.</div>
                    )}
                  </div>
                </div>

                {/* Sales by cabin class distribution */}
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
                  <h3 className="font-sans font-extrabold text-lg text-white mb-1">Income by Cabin Class</h3>
                  <p className="text-xs text-slate-500 mb-6 font-mono uppercase">Income share ratio</p>

                  <div className="space-y-4">
                    {stats.classRevenue?.length > 0 ? (
                      stats.classRevenue.map((cls: any, idx: number) => {
                        const totalRev = stats.totalRevenue || 1;
                        const share = ((cls.revenue / totalRev) * 100).toFixed(1);

                        return (
                          <div key={idx} className="space-y-1.5">
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-bold text-slate-300">{cls.class} Cabin</span>
                              <span className="font-mono text-slate-400 font-semibold">${cls.revenue} ({share}%)</span>
                            </div>
                            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${
                                  cls.class === 'First' 
                                    ? 'bg-amber-400' 
                                    : cls.class === 'Business' 
                                    ? 'bg-purple-500' 
                                    : 'bg-teal-500'
                                }`}
                                style={{ width: `${share}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-10 text-slate-600 text-xs font-mono">No cabin share metrics recorded yet.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 2: MANAGE FLIGHTS (CRUD)
              ========================================== */}
          {activeTab === 'flights' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="admin-flights-tab">
              {/* CRUD Flight Scheduler Form */}
              <div className="lg:col-span-1 bg-slate-900 border border-slate-800 p-6 rounded-2xl h-fit shadow-xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-sans font-bold text-lg text-white">
                    {editingFlightId ? 'Revise Flight' : 'Schedule Flight'}
                  </h3>
                  {editingFlightId && (
                    <button onClick={clearFlightForm} className="text-slate-500 hover:text-white p-1">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveFlight} className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5 block">Flight Number</label>
                    <input 
                      type="text" 
                      placeholder="e.g. SW-101" 
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-rose-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5 block">Airline Carrier</label>
                    <input 
                      type="text" 
                      placeholder="SkyWings Premium" 
                      value={airline}
                      onChange={(e) => setAirline(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5 block">From City</label>
                      <input 
                        type="text" 
                        placeholder="e.g. New York (JFK)" 
                        value={departureCity}
                        onChange={(e) => setDepartureCity(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2.5 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5 block">To City</label>
                      <input 
                        type="text" 
                        placeholder="e.g. London (LHR)" 
                        value={arrivalCity}
                        onChange={(e) => setArrivalCity(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2.5 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 font-mono">
                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5 block">Departure Time</label>
                      <input 
                        type="text" 
                        placeholder="YYYY-MM-DD HH:MM" 
                        value={departureTime}
                        onChange={(e) => setDepartureTime(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2.5 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5 block">Arrival Time</label>
                      <input 
                        type="text" 
                        placeholder="YYYY-MM-DD HH:MM" 
                        value={arrivalTime}
                        onChange={(e) => setArrivalTime(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2.5 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5 block">Base Fare ($)</label>
                      <input 
                        type="number" 
                        placeholder="450" 
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2.5 focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5 block">Seats Capacity</label>
                      <input 
                        type="number" 
                        placeholder="120" 
                        value={seats}
                        onChange={(e) => setSeats(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2.5 focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5 block">Cabin Configuration Class</label>
                    <select 
                      value={flightClass}
                      onChange={(e) => setFlightClass(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2.5 focus:outline-none cursor-pointer"
                    >
                      <option value="Economy">Economy</option>
                      <option value="Business">Business</option>
                      <option value="First">First Class</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-white font-extrabold tracking-wider uppercase rounded-lg shadow-lg cursor-pointer"
                  >
                    {editingFlightId ? 'Save Flight Revisions' : 'Launch New Flight'}
                  </button>
                </form>
              </div>

              {/* Flights Scheduled Table */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl overflow-x-auto">
                <h3 className="font-sans font-bold text-lg text-white mb-6">Flights Active Ledger</h3>
                
                {loading ? (
                  <div className="text-center py-20 text-slate-500 font-mono text-xs">Synchronizing active flight schedule grids...</div>
                ) : (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider font-mono">
                        <th className="py-3 px-2">ID / Flight</th>
                        <th className="py-3 px-2">Carrier</th>
                        <th className="py-3 px-2">Route Route</th>
                        <th className="py-3 px-2">Departure</th>
                        <th className="py-3 px-2">Fare / Seats</th>
                        <th className="py-3 px-2 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium">
                      {flights.map((f) => (
                        <tr key={f.id} className="hover:bg-slate-950/40 text-slate-300">
                          <td className="py-3.5 px-2 font-mono">
                            <span className="block font-bold text-white">{f.flight_number}</span>
                            <span className="text-[10px] text-slate-500 font-mono">{f.flight_class}</span>
                          </td>
                          <td className="py-3.5 px-2">{f.airline}</td>
                          <td className="py-3.5 px-2">
                            <span className="block font-bold text-white">{f.departure_city.split(' ')[0]} → {f.arrival_city.split(' ')[0]}</span>
                          </td>
                          <td className="py-3.5 px-2 font-mono text-[10px] text-slate-400">{f.departure_time}</td>
                          <td className="py-3.5 px-2 font-mono">
                            <span className="block font-bold text-amber-400">${f.price}</span>
                            <span className="text-[10px] text-slate-500">{f.available_seats} left</span>
                          </td>
                          <td className="py-3.5 px-2 text-center">
                            <div className="flex justify-center items-center gap-2">
                              <button 
                                onClick={() => handleEditFlightClick(f)}
                                className="p-1.5 hover:bg-slate-800 text-amber-500 hover:text-amber-400 rounded transition-colors cursor-pointer"
                                title="Edit Flight Details"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteFlight(f.id)}
                                className="p-1.5 hover:bg-slate-800 text-red-500 hover:text-red-400 rounded transition-colors cursor-pointer"
                                title="Purge Flight"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 3: MANAGE USERS
              ========================================== */}
          {activeTab === 'users' && (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl overflow-x-auto" id="admin-users-tab">
              <h3 className="font-sans font-bold text-lg text-white mb-6">Registered Passengers Ledger</h3>
              
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 uppercase font-mono">
                    <th className="py-3 px-2">ID</th>
                    <th className="py-3 px-2">Passenger Name</th>
                    <th className="py-3 px-2">Email Address</th>
                    <th className="py-3 px-2">Privilege Level</th>
                    <th className="py-3 px-2 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-950/40 text-slate-300">
                      <td className="py-3.5 px-2 font-mono text-slate-500">{u.id}</td>
                      <td className="py-3.5 px-2 font-bold text-white">{u.name}</td>
                      <td className="py-3.5 px-2 font-mono text-slate-400">{u.email}</td>
                      <td className="py-3.5 px-2 uppercase text-[10px] font-bold text-amber-400 font-mono tracking-wider">{u.role}</td>
                      <td className="py-3.5 px-2 text-center">
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 hover:bg-slate-800 text-red-500 hover:text-red-400 rounded cursor-pointer"
                          title="Purge User Account"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ==========================================
              TAB 4: MANAGE BOOKINGS
              ========================================== */}
          {activeTab === 'bookings' && (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl overflow-x-auto" id="admin-bookings-tab">
              <h3 className="font-sans font-bold text-lg text-white mb-6">Passenger Seat Reservations</h3>
              
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 uppercase font-mono">
                    <th className="py-3 px-2">ID</th>
                    <th className="py-3 px-2">Passenger</th>
                    <th className="py-3 px-2">Flight / Cabin</th>
                    <th className="py-3 px-2">Departure Route</th>
                    <th className="py-3 px-2">Seating No.</th>
                    <th className="py-3 px-2">Checkout Status</th>
                    <th className="py-3 px-2 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-950/40 text-slate-300">
                      <td className="py-3.5 px-2 font-mono text-slate-500">{b.id}</td>
                      <td className="py-3.5 px-2">
                        <span className="block font-bold text-white">{b.passenger_name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">Passport: {b.passenger_passport}</span>
                      </td>
                      <td className="py-3.5 px-2">
                        <span className="block font-bold text-white font-mono">{b.flight_number}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{b.booking_class}</span>
                      </td>
                      <td className="py-3.5 px-2">
                        <span className="block">{b.departure_city?.split(' ')[0]} to {b.arrival_city?.split(' ')[0]}</span>
                        <span className="text-[10px] text-slate-500 font-mono block mt-0.5">{b.departure_time}</span>
                      </td>
                      <td className="py-3.5 px-2 font-mono font-bold text-amber-400">{b.seat_number}</td>
                      <td className="py-3.5 px-2">
                        <span className={`text-[9px] font-mono tracking-wider font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          b.status === 'cancelled' 
                            ? 'bg-red-950/40 text-red-400 border border-red-900/40' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <button
                          onClick={() => handleRemoveBooking(b.id)}
                          className="p-1.5 hover:bg-slate-800 text-red-500 hover:text-red-400 rounded cursor-pointer"
                          title="Cancel/Delete Reservation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ==========================================
              TAB 5: MESSAGES INBOX
              ========================================== */}
          {activeTab === 'messages' && (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl" id="admin-messages-tab">
              <h3 className="font-sans font-bold text-lg text-white mb-6">Passenger Inquiries Inbox</h3>
              
              <div className="space-y-4">
                {messages.length > 0 ? (
                  messages.map((msg) => (
                    <div key={msg.id} className="p-5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col justify-between relative overflow-hidden">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-800 pb-3 mb-3">
                        <div>
                          <span className="text-xs text-slate-500 font-mono tracking-wider uppercase">{msg.message_date}</span>
                          <h4 className="font-sans font-bold text-white text-base mt-1">{msg.subject}</h4>
                          <p className="text-xs text-slate-400 font-semibold mt-0.5">{msg.name} ({msg.email})</p>
                        </div>
                        <span className={`text-[10px] font-mono font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                          msg.status === 'read'
                            ? 'bg-slate-800/80 text-slate-500 border border-slate-800'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {msg.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed italic">"{msg.message}"</p>
                      
                      {msg.status === 'unread' && (
                        <button
                          onClick={() => handleMarkMessageRead(msg.id)}
                          className="mt-4 w-fit px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-500 hover:text-amber-400 text-[10px] font-mono tracking-wide font-bold rounded uppercase border border-slate-800 hover:border-slate-700 cursor-pointer"
                        >
                          Mark as Read
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 text-slate-600 font-mono text-xs">Inbox empty. No client inquiries registered.</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
