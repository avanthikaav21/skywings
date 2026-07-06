import React, { useState, useEffect } from 'react';
import { Calendar, User as UserIcon, BookOpen, AlertTriangle, CheckCircle, RefreshCcw, Star, StarOff, PlaneTakeoff, Heart, Smile } from 'lucide-react';
import { Booking, User, Review } from '../types';

interface UserDashboardProps {
  currentUser: User | null;
  onNavigateToFlights: () => void;
}

export default function UserDashboard({ currentUser, onNavigateToFlights }: UserDashboardProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Review submission state
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [currentUser]);

  const fetchBookings = () => {
    if (!currentUser) return;
    setLoading(true);
    setError('');

    fetch('/api/bookings', {
      headers: {
        'x-user-id': String(currentUser.id),
        'x-user-role': currentUser.role
      }
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to retrieve traveler bookings.');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setBookings(data);
        } else {
          setBookings([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Error loading bookings.');
        setLoading(false);
      });
  };

  const handleCancelBooking = async (bookingId: number) => {
    if (!currentUser || !window.confirm('Are you absolutely sure you want to cancel this booking? This will return the seat and refund the full transaction.')) return;
    
    setError('');
    setSuccessMessage('');

    try {
      const response = await fetch(`/api/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': String(currentUser.id),
          'x-user-role': currentUser.role
        }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Cancellation procedure failed.');

      setSuccessMessage('Flight reservation was successfully cancelled. Full payment refunded.');
      fetchBookings();
    } catch (err: any) {
      setError(err.message || 'An error occurred during booking cancellation.');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment) {
      setReviewError('Please supply comments detailing your flight experience.');
      return;
    }

    setSubmittingReview(true);
    setReviewError('');
    setReviewSuccess('');

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser ? String(currentUser.id) : '1'
        },
        body: JSON.stringify({
          rating,
          comment,
          name: currentUser?.name || 'Anonymous'
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to record testimonial.');

      setReviewSuccess('Thank you! Your verified testimonial was successfully recorded.');
      setComment('');
      setRating(5);
    } catch (err: any) {
      setReviewError(err.message || 'An error occurred submitting feedback.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10" id="user-dashboard-container">
      {/* Welcome Board */}
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl mb-10 flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/[0.02] rounded-full filter blur-3xl pointer-events-none z-0"></div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="p-4 bg-amber-500/15 border border-amber-500/20 text-amber-400 rounded-2xl">
            <Smile className="w-10 h-10" />
          </div>
          <div>
            <span className="text-xs text-amber-400 font-mono font-bold uppercase tracking-wider block">Welcome back, Traveler</span>
            <h1 className="font-sans font-extrabold text-2xl sm:text-3xl text-white mt-1">{currentUser?.name}</h1>
            <p className="text-xs text-slate-400 mt-1">{currentUser?.email} • Frequent Flyer</p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-6 border-t md:border-t-0 md:border-l border-slate-800/80 pt-6 md:pt-0 md:pl-8">
          <div>
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Active Bookings</span>
            <span className="text-3xl font-sans font-extrabold text-white mt-1 block">
              {bookings.filter(b => b.status === 'confirmed').length}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Travel Class</span>
            <span className="text-sm font-sans font-bold text-amber-400 mt-2 block bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20">
              SkyWings Elite
            </span>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-900/50 text-emerald-300 rounded-xl mb-6 text-sm flex items-center gap-2.5">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-950/40 border border-red-900/50 text-red-300 rounded-xl mb-6 text-sm flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Bookings Left column */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-sans font-extrabold text-xl text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" /> Your Flight Bookings
            </h2>
            <button 
              onClick={fetchBookings}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer border border-transparent hover:border-slate-800"
              title="Refresh Booking List"
            >
              <RefreshCcw className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-900/40 border border-slate-800/80 rounded-2xl">
              <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-slate-500 text-sm font-mono">Synchronizing booking desk records...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 bg-slate-900/40 border border-slate-800/60 rounded-2xl text-center">
              <Calendar className="w-12 h-12 text-slate-700 mb-4" />
              <h3 className="font-sans font-bold text-lg text-white">No flights booked yet</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                You do not have any registered SkyWings bookings. Ready to explore the world with 5-star comfort?
              </p>
              <button 
                onClick={onNavigateToFlights}
                className="mt-6 px-5 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold rounded-xl text-xs tracking-wider uppercase transition-colors cursor-pointer shadow-lg hover:shadow-amber-500/10"
              >
                Book Your First Flight
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6" id="bookings-history-list">
              {bookings.map((booking) => (
                <div key={booking.id} className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                  <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${booking.status === 'cancelled' ? 'bg-slate-700' : 'bg-emerald-500'}`}></div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/80 pb-4 mb-4">
                    <div>
                      <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">BOOKING REFERENCE ID</span>
                      <span className="text-base font-sans font-extrabold text-white mt-1 block">SW-B-{booking.id}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-mono tracking-wider font-extrabold uppercase px-3 py-1 rounded-full ${
                        booking.status === 'cancelled' 
                          ? 'bg-red-950/40 text-red-400 border border-red-900/40' 
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {booking.status}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">{booking.booking_date}</span>
                    </div>
                  </div>

                  {/* Flight Info Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-5 text-sm">
                    <div>
                      <span className="text-[10px] text-slate-500 font-mono uppercase block">ROUTE</span>
                      <span className="font-extrabold text-slate-100 block mt-1">
                        {booking.departure_city?.split(' ')[0]} to {booking.arrival_city?.split(' ')[0]}
                      </span>
                      <span className="text-xs text-slate-400 block mt-0.5">{booking.departure_city}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 font-mono block">PASSENGER NAME</span>
                      <span className="font-semibold text-slate-200 block mt-1">{booking.passenger_name}</span>
                      <span className="text-xs text-slate-500 font-mono block uppercase">ID: {booking.passenger_passport}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 font-mono block">SEAT & CABIN</span>
                      <span className="font-sans font-extrabold text-amber-400 block mt-1">Seat {booking.seat_number}</span>
                      <span className="text-xs text-slate-400 block mt-0.5">{booking.booking_class} Suite</span>
                    </div>
                  </div>

                  {/* Timeline & Actions */}
                  <div className="border-t border-slate-800/60 pt-4 flex flex-wrap justify-between items-center gap-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <PlaneTakeoff className="w-4 h-4 text-amber-500" />
                      <span>Scheduled departure at <strong className="text-slate-200 font-mono">{booking.departure_time}</strong></span>
                    </div>

                    {booking.status === 'confirmed' && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="px-4 py-2 hover:bg-red-950/30 text-red-400 hover:text-red-300 text-xs font-semibold rounded-xl border border-red-900/40 hover:border-red-800/60 transition-colors cursor-pointer"
                      >
                        Request Refund / Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Feedback Right Column */}
        <div className="lg:col-span-1">
          {/* Submit review */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl mb-8">
            <h3 className="font-sans font-bold text-lg text-white mb-1 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400" /> Post Flight Review
            </h3>
            <p className="text-xs text-slate-400 mb-6">Tell us about your recent flight comfort, service, and cabin hygiene.</p>

            {reviewSuccess && (
              <div className="p-3.5 bg-emerald-950/40 border border-emerald-900/50 text-emerald-300 rounded-xl mb-4 text-xs">
                {reviewSuccess}
              </div>
            )}

            {reviewError && (
              <div className="p-3.5 bg-red-950/40 border border-red-900/50 text-red-300 rounded-xl mb-4 text-xs">
                {reviewError}
              </div>
            )}

            <form onSubmit={handleReviewSubmit}>
              <div className="mb-4">
                <label className="text-[10px] text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Rating Star Guide</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Star 
                        className={`w-6 h-6 stroke-[2] ${
                          star <= (hoverRating || rating) 
                            ? 'text-amber-400 fill-amber-400' 
                            : 'text-slate-700'
                        }`} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <label className="text-[10px] text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Tell us your experience</label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="The cabin hospitality was excellent..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl p-4.5 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all resize-none"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg hover:shadow-amber-500/10 cursor-pointer disabled:opacity-50"
              >
                {submittingReview ? 'Recording...' : 'Submit Passenger Review'}
              </button>
            </form>
          </div>

          {/* Travel checklist */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h4 className="font-sans font-bold text-sm text-white mb-3">Pre-Departure Ledger</h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                Check-in opens 24 hours prior to departure.
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                Passport validity must exceed 6 months.
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                Maximum cabin weight is 7kg.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
