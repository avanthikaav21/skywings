import React, { useEffect, useState } from 'react';
import { Compass, Gift, Star, ShieldCheck, Clock, ShieldAlert, Award, PlaneTakeoff, Heart, ArrowRight } from 'lucide-react';
import { Review } from '../types';
// @ts-ignore
import heroPlaneImage from '../assets/images/skywings_hero_plane_1783347418934.jpg';

interface HeroProps {
  onStartToFly: () => void;
  onNavigateToFlights: () => void;
}

export default function Hero({ onStartToFly, onNavigateToFlights }: HeroProps) {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    fetch('/api/reviews')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setReviews(data);
        }
      })
      .catch((err) => console.error('Failed to load reviews:', err));
  }, []);

  const popularDestinations = [
    {
      city: 'Tokyo, Japan',
      airport: 'NRT Airport',
      tag: 'Cultural Heritage',
      price: '$650',
      description: 'Experience futuristic skylines seamlessly blended with centuries-old temples, gardens, and premium dining.',
      image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop'
    },
    {
      city: 'Dubai, UAE',
      airport: 'DXB Airport',
      tag: 'Luxury Oasis',
      price: '$550',
      description: 'Marvel at towering architectural triumphs, luxury shopping, indoor skiing, and stunning desert safaris.',
      image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=600&auto=format&fit=crop'
    },
    {
      city: 'Paris, France',
      airport: 'CDG Airport',
      tag: 'Romantic Escape',
      price: '$450',
      description: 'Stroll along the historic Seine river, marvel at world-class museums, and dine on elegant French pastries.',
      image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=600&auto=format&fit=crop'
    },
    {
      city: 'London, UK',
      airport: 'LHR Airport',
      tag: 'Classic Majesty',
      price: '$450',
      description: 'Explore the royal landmarks, majestic cathedrals, modern architecture, and vibrant theatre districts.',
      image: 'https://images.unsplash.com/photo-1513635269975-59663e0ca1ad?q=80&w=600&auto=format&fit=crop'
    }
  ];

  const travelOffers = [
    {
      title: 'First Class Premium Upgrade',
      code: 'SKYFIRST26',
      discount: '25% OFF',
      description: 'Receive 25% off business or first class cabins on transatlantic routes.',
      bgGradient: 'from-amber-600/90 to-amber-900/95'
    },
    {
      title: 'Summer Getaway Special',
      code: 'FLYSUMMER',
      discount: 'Save $100',
      description: 'Enjoy instant $100 fare credit for flights booked before July 31, 2026.',
      bgGradient: 'from-slate-800/90 to-slate-900/95'
    }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100" id="skywings-homepage">
      {/* Cinematic Hero Banner */}
      <section className="relative min-h-[90vh] flex items-center justify-center py-20 px-6 overflow-hidden border-b border-slate-800" id="hero-banner-section">
        {/* Animated Background Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-slate-950 to-slate-950 z-0"></div>
        <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] z-0"></div>

        {/* Content Container */}
        <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Text & CTA */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/35 text-amber-400 text-xs font-mono font-semibold tracking-wider uppercase mb-6 animate-pulse">
              <Award className="w-4 h-4" /> Rated World's 5-Star Premium Airways
            </div>

            <h1 className="font-sans font-extrabold text-4xl sm:text-6xl tracking-tight text-white leading-[1.1] mb-6">
              Where Luxury Meets <br />
              <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-amber-600 bg-clip-text text-transparent">
                The Endless Skies
              </span>
            </h1>

            <p className="max-w-xl text-slate-400 text-base sm:text-lg leading-relaxed mb-10">
              Embark on peerless journeys with SkyWings. Elevate your flying standard with tailored flight classes, real-time ticket delivery, and five-star Michelin hospitality.
            </p>

            {/* Start To Fly CTA Button */}
            <div className="flex flex-wrap gap-4 items-center">
              <button 
                onClick={onStartToFly}
                className="group relative inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-slate-950 font-bold text-lg rounded-xl shadow-2xl shadow-amber-500/20 hover:shadow-amber-500/45 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 border border-amber-400/20 cursor-pointer"
                id="start-to-fly-btn"
              >
                <PlaneTakeoff className="w-6 h-6 transition-transform group-hover:translate-x-1" />
                START TO FLY
                <ArrowRight className="w-5 h-5 opacity-70 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 mt-16 w-full border-t border-slate-800/80 pt-8 text-left">
              <div>
                <span className="block text-2xl sm:text-3xl font-extrabold text-white">450+</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Routes</span>
              </div>
              <div>
                <span className="block text-2xl sm:text-3xl font-extrabold text-white">99.8%</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">On-Time</span>
              </div>
              <div>
                <span className="block text-2xl sm:text-3xl font-extrabold text-amber-400">12M+</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Explorers</span>
              </div>
              <div>
                <span className="block text-2xl sm:text-3xl font-extrabold text-white">24/7</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Concierge</span>
              </div>
            </div>
          </div>

          {/* Right Column: Stunning Generated Image Card */}
          <div className="lg:col-span-5 relative w-full flex items-center justify-center">
            {/* Ambient Background Glow behind the image */}
            <div className="absolute -inset-1.5 bg-gradient-to-r from-amber-500 to-amber-700 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            
            <div className="relative bg-slate-900 border border-slate-800 p-3 rounded-3xl overflow-hidden shadow-2xl w-full max-w-md lg:max-w-full">
              <div className="relative h-[250px] sm:h-[350px] lg:h-[400px] w-full rounded-2xl overflow-hidden group">
                <img 
                  src={heroPlaneImage} 
                  alt="SkyWings Elite Jet" 
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
                <div className="absolute bottom-4 left-4 right-4 bg-slate-950/80 backdrop-blur-md p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-amber-400 font-mono uppercase tracking-widest block font-bold">Featured Fleet</span>
                      <h4 className="text-sm font-bold text-white mt-0.5">SkyWings Sovereign Jet</h4>
                    </div>
                    <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded px-2 py-0.5 font-mono">
                      Five-Star Cabin
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Values Section */}
      <section className="py-16 px-6 bg-slate-900/40 border-b border-slate-800/60">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4 p-6 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="p-3 bg-amber-500/10 rounded-lg text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-lg text-white mb-2">Secure Ticketing</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Bank-grade encrypted transactions and instant, verified SQLite digital ticket generation.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-6 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="p-3 bg-amber-500/10 rounded-lg text-amber-400">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-lg text-white mb-2">Flexible Reservation</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Manage and reschedule bookings with seamless, one-click online reservation controls.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-6 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="p-3 bg-amber-500/10 rounded-lg text-amber-400">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-lg text-white mb-2">Luxury Service</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Enjoy ultra-plush sleeper suites, customized culinary menus, and fast-track priority boarding.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto w-full" id="destinations-section">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
          <div>
            <span className="text-xs text-amber-400 uppercase tracking-widest font-mono font-bold block mb-2">Curated Escapes</span>
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-white">Popular Destinations</h2>
          </div>
          <button 
            onClick={onNavigateToFlights} 
            className="flex items-center gap-2 text-amber-400 hover:text-amber-300 font-semibold text-sm transition-colors cursor-pointer group"
          >
            Explore All Flights
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularDestinations.map((dest, idx) => (
            <div key={idx} className="group bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl hover:shadow-amber-500/5 hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full">
              {/* Image Container */}
              <div className="relative h-48 overflow-hidden bg-slate-950">
                <img 
                  src={dest.image} 
                  alt={dest.city} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
                <span className="absolute top-4 left-4 text-[10px] font-mono tracking-wider font-extrabold uppercase bg-amber-400 text-slate-950 px-2.5 py-1 rounded-full shadow-md">
                  {dest.tag}
                </span>
                <span className="absolute bottom-4 right-4 text-sm font-extrabold text-amber-300 bg-slate-900/90 backdrop-blur-sm px-3 py-1 rounded-lg border border-slate-800">
                  Fares from {dest.price}
                </span>
              </div>

              {/* Text Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-sans font-extrabold text-lg text-white mb-1 group-hover:text-amber-400 transition-colors">{dest.city}</h3>
                  <p className="text-xs text-slate-500 font-mono mb-3">{dest.airport}</p>
                  <p className="text-sm text-slate-400 leading-relaxed">{dest.description}</p>
                </div>
                
                <button 
                  onClick={onNavigateToFlights}
                  className="mt-5 w-full py-2.5 border border-slate-800 hover:border-amber-500 bg-slate-950/40 hover:bg-amber-500/5 text-xs font-bold text-slate-300 hover:text-amber-400 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                >
                  Book Seat Now
                  <PlaneTakeoff className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Offers Section */}
      <section className="py-16 px-6 bg-slate-900/20 border-y border-slate-800/60" id="offers-section">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <span className="text-xs text-amber-400 uppercase tracking-widest font-mono font-bold block mb-2">Member Perks</span>
            <h2 className="font-sans font-extrabold text-3xl text-white">Exclusive Travel Offers</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {travelOffers.map((offer, idx) => (
              <div 
                key={idx} 
                className={`p-8 rounded-2xl bg-gradient-to-br ${offer.bgGradient} border border-slate-700/30 flex flex-col justify-between relative overflow-hidden group shadow-2xl`}
              >
                {/* Visual Accent */}
                <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4 group-hover:rotate-12 transition-transform duration-500">
                  <Gift className="w-64 h-64" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-mono font-bold text-amber-400 uppercase tracking-widest bg-slate-950/80 px-3.5 py-1 rounded-full border border-slate-800/80">
                      Promo Offer
                    </span>
                    <span className="text-2xl font-extrabold text-white">{offer.discount}</span>
                  </div>
                  <h3 className="font-sans font-extrabold text-2xl text-white mb-2">{offer.title}</h3>
                  <p className="text-slate-300 text-sm max-w-md leading-relaxed mb-6">{offer.description}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-4 relative z-10">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Promotion Code</span>
                    <span className="text-lg font-mono font-extrabold text-amber-400 tracking-wider bg-slate-950/60 px-3 py-1 rounded border border-slate-800/50 mt-1">
                      {offer.code}
                    </span>
                  </div>
                  <button 
                    onClick={onNavigateToFlights}
                    className="px-6 py-3 bg-white text-slate-950 hover:bg-amber-400 hover:text-slate-950 text-xs font-bold rounded-xl shadow-lg transition-all duration-200 flex items-center gap-2 cursor-pointer"
                  >
                    Use Offer
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials / Reviews Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto w-full" id="testimonials-section">
        <div className="text-center mb-16">
          <span className="text-xs text-amber-400 uppercase tracking-widest font-mono font-bold block mb-2">Guest Ledger</span>
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-white">Guest Testimonials</h2>
          <p className="text-slate-400 max-w-md mx-auto text-sm mt-3 leading-relaxed">
            Discover what our premium class passengers say about their unparalleled flight experiences with SkyWings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.length > 0 ? (
            reviews.map((rev) => (
              <div key={rev.id} className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 flex flex-col justify-between shadow-xl relative">
                <div>
                  <div className="flex gap-1 mb-4 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < rev.rating ? 'fill-amber-400' : 'text-slate-700'}`} />
                    ))}
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed italic">"{rev.comment}"</p>
                </div>
                <div className="mt-6 border-t border-slate-800 pt-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-sans font-bold text-white text-sm">{rev.user_name}</h4>
                    <span className="text-[10px] text-slate-500 font-mono">{rev.review_date}</span>
                  </div>
                  <span className="text-[10px] text-amber-500 font-mono font-bold tracking-widest uppercase">Verified Guest</span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-10 bg-slate-900/20 border border-slate-800/60 rounded-2xl">
              <p className="text-slate-500 text-sm">No reviews posted yet. Be the first to tell us about your trip!</p>
            </div>
          )}
        </div>
      </section>

      {/* Standard Premium Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-16 px-6 mt-auto" id="skywings-footer">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Col */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg text-slate-950">
                <PlaneTakeoff className="w-5 h-5 rotate-45" />
              </div>
              <span className="font-sans font-extrabold text-xl text-white tracking-tight">SkyWings</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Your gateway to five-star airline excellence. Connecting the world’s prime business hubs with supreme comfort and unmatched on-time performance.
            </p>
            <span className="text-[10px] text-slate-600 font-mono block">© 2026 SkyWings Airways. All rights reserved.</span>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-sans font-bold text-white uppercase tracking-widest mb-4">Travel Desk</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><button onClick={onNavigateToFlights} className="hover:text-amber-400 transition-colors">Search Active Flights</button></li>
              <li><button onClick={onStartToFly} className="hover:text-amber-400 transition-colors">Book Premium Suites</button></li>
              <li><button onClick={onNavigateToFlights} className="hover:text-amber-400 transition-colors">Route Networks</button></li>
              <li><button onClick={onNavigateToFlights} className="hover:text-amber-400 transition-colors">First Class Dining Menu</button></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-sm font-sans font-bold text-white uppercase tracking-widest mb-4">Support Hub</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><button onClick={() => onStartToFly()} className="hover:text-amber-400 transition-colors">Track Baggage</button></li>
              <li><button onClick={() => onStartToFly()} className="hover:text-amber-400 transition-colors">Request Refund</button></li>
              <li><button onClick={() => onStartToFly()} className="hover:text-amber-400 transition-colors">Special Assistance</button></li>
              <li><button onClick={() => onStartToFly()} className="hover:text-amber-400 transition-colors">Corporate Jet Charters</button></li>
            </ul>
          </div>

          {/* Security details */}
          <div>
            <h4 className="text-sm font-sans font-bold text-white uppercase tracking-widest mb-4">Legal & Privacy</h4>
            <ul className="space-y-2.5 text-xs text-slate-400 font-mono">
              <li><span className="text-slate-500 block">DB: SQLite Active</span></li>
              <li><span className="text-slate-500 block">ENC: HTTPS Secure</span></li>
              <li><span className="text-slate-500 block">VER: 1.4.2 (Production)</span></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
