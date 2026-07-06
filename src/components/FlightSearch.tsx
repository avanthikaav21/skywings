import React, { useState, useEffect } from 'react';
import { Search, PlaneTakeoff, PlaneLanding, Clock, ArrowRight, User as UserIcon, Calendar, Filter, Star, Info, AlertTriangle, ArrowUpDown } from 'lucide-react';
import { Flight } from '../types';

interface FlightSearchProps {
  onSelectFlight: (flight: Flight, selectedClass: string) => void;
}

export default function FlightSearch({ onSelectFlight }: FlightSearchProps) {
  // Search Form State
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [flightClass, setFlightClass] = useState('All');
  const [passengers, setPassengers] = useState(1);

  // Search Results & UI state
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Sidebar / Extra filter state
  const [priceRange, setPriceRange] = useState(2500);
  const [selectedAirline, setSelectedAirline] = useState('All');
  const [sortBy, setSortBy] = useState<'price' | 'time' | 'none'>('none');

  // Load all flights initially
  useEffect(() => {
    fetchFlights();
  }, []);

  const fetchFlights = (searchParams?: { from?: string; to?: string; date?: string; flightClass?: string }) => {
    setLoading(true);
    setSearchError('');
    
    let url = '/api/flights';
    const queryParts: string[] = [];
    if (searchParams?.from) queryParts.push(`from=${encodeURIComponent(searchParams.from)}`);
    if (searchParams?.to) queryParts.push(`to=${encodeURIComponent(searchParams.to)}`);
    if (searchParams?.date) queryParts.push(`date=${encodeURIComponent(searchParams.date)}`);
    if (searchParams?.flightClass && searchParams.flightClass !== 'All') {
      queryParts.push(`flightClass=${encodeURIComponent(searchParams.flightClass)}`);
    }

    if (queryParts.length > 0) {
      url += '?' + queryParts.join('&');
    }

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to retrieve flights data.');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setFlights(data);
        } else {
          setFlights([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        setSearchError(err.message || 'An error occurred fetching flights.');
        setLoading(false);
      });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    fetchFlights({ from, to, date, flightClass });
  };

  const handleClearFilters = () => {
    setFrom('');
    setTo('');
    setDate('');
    setFlightClass('All');
    setPriceRange(2500);
    setSelectedAirline('All');
    setSortBy('none');
    setHasSearched(false);
    fetchFlights();
  };

  // Unique airlines for dropdown filter
  const uniqueAirlines = Array.from(new Set(flights.map(f => f.airline)));

  // Client-side filtering & sorting
  const processedFlights = flights
    .filter((f) => {
      // Filter by Price range
      if (f.price > priceRange) return false;
      // Filter by Airline
      if (selectedAirline !== 'All' && f.airline !== selectedAirline) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'time') {
        return new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime();
      }
      return 0;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10" id="flight-booking-search-panel">
      {/* Search Bar Header */}
      <div className="mb-8">
        <span className="text-xs text-amber-400 font-mono font-bold tracking-widest uppercase block mb-1">Global Route Finder</span>
        <h1 className="font-sans font-extrabold text-3xl text-white">Find Your Next Destination</h1>
        <p className="text-slate-400 text-sm mt-1">Book direct or multi-cabin flights with our real-time seating inventory.</p>
      </div>

      {/* Main Form Panel */}
      <form onSubmit={handleSearchSubmit} className="p-6 md:p-8 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl relative overflow-hidden mb-10" id="search-form">
        {/* Visual design elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full filter blur-3xl z-0 pointer-events-none"></div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
          {/* From field */}
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-mono font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <PlaneTakeoff className="w-3.5 h-3.5 text-amber-400" /> Origin
            </label>
            <input 
              type="text" 
              placeholder="e.g. New York" 
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
            />
          </div>

          {/* To field */}
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-mono font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <PlaneLanding className="w-3.5 h-3.5 text-amber-400" /> Destination
            </label>
            <input 
              type="text" 
              placeholder="e.g. London" 
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
            />
          </div>

          {/* Departure Date */}
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-mono font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-400" /> Departure Date
            </label>
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all font-mono"
            />
          </div>

          {/* Class selection */}
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-mono font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400" /> Cabin Class
            </label>
            <select 
              value={flightClass}
              onChange={(e) => setFlightClass(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all cursor-pointer"
            >
              <option value="All">All Cabin Classes</option>
              <option value="Economy">Economy Class</option>
              <option value="Business">Business Suite</option>
              <option value="First">First Class Royal</option>
            </select>
          </div>

          {/* Search Button */}
          <div className="flex flex-col justify-end">
            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold rounded-xl py-3 px-4 shadow-lg hover:shadow-amber-500/10 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-sm"
              id="search-btn"
            >
              <Search className="w-4 h-4 stroke-[3]" />
              Search Flights
            </button>
          </div>
        </div>
      </form>

      {/* Main Results grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8" id="flight-results-grid">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 p-6 rounded-2xl h-fit shadow-xl" id="sidebar-filters">
          <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-3">
            <span className="font-sans font-bold text-white flex items-center gap-2 text-sm">
              <Filter className="w-4 h-4 text-amber-400" /> Filters & Sort
            </span>
            <button 
              onClick={handleClearFilters}
              className="text-[10px] text-amber-500 font-mono uppercase font-bold hover:text-amber-400 cursor-pointer"
            >
              Clear All
            </button>
          </div>

          {/* Sort selection */}
          <div className="mb-6">
            <label className="text-xs text-slate-400 font-mono font-semibold uppercase tracking-wider mb-2.5 block">
              Sort Flights By
            </label>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setSortBy('price')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold border flex justify-between items-center transition-all ${
                  sortBy === 'price'
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                Lowest Price First
                <ArrowUpDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSortBy('time')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold border flex justify-between items-center transition-all ${
                  sortBy === 'time'
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                Earliest Departure
                <ArrowUpDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Pricing slider */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs text-slate-400 font-mono font-semibold uppercase tracking-wider">
                Max Budget
              </label>
              <span className="text-sm font-mono font-bold text-amber-400">${priceRange}</span>
            </div>
            <input 
              type="range" 
              min="90" 
              max="2500" 
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>$90</span>
              <span>$2,500</span>
            </div>
          </div>

          {/* Airline selection */}
          <div>
            <label className="text-xs text-slate-400 font-mono font-semibold uppercase tracking-wider mb-2.5 block">
              Prefer Airline
            </label>
            <div className="flex flex-col gap-1.5">
              <button 
                type="button"
                onClick={() => setSelectedAirline('All')}
                className={`text-left px-3 py-2 text-xs rounded-lg font-medium transition-all ${
                  selectedAirline === 'All' 
                    ? 'bg-slate-800 text-white font-semibold' 
                    : 'text-slate-400 hover:bg-slate-800/30 hover:text-slate-200'
                }`}
              >
                All Carriers
              </button>
              {uniqueAirlines.map((airline) => (
                <button 
                  key={airline}
                  type="button"
                  onClick={() => setSelectedAirline(airline)}
                  className={`text-left px-3 py-2 text-xs rounded-lg font-medium transition-all ${
                    selectedAirline === airline 
                      ? 'bg-slate-800 text-white font-semibold' 
                      : 'text-slate-400 hover:bg-slate-800/30 hover:text-slate-200'
                  }`}
                >
                  {airline}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Flight Cards list */}
        <div className="lg:col-span-3 flex flex-col gap-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-900/40 border border-slate-800/80 rounded-2xl">
              <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-slate-500 text-sm font-mono">Synchronizing SkyWings seating schedules...</p>
            </div>
          ) : searchError ? (
            <div className="p-6 bg-red-950/20 border border-red-900/50 text-red-400 rounded-2xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-sans font-bold text-sm text-red-200">Retrieval Failure</h4>
                <p className="text-xs mt-1">{searchError}</p>
              </div>
            </div>
          ) : processedFlights.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 bg-slate-900/40 border border-slate-800/60 rounded-2xl text-center">
              <Search className="w-12 h-12 text-slate-700 mb-4" />
              <h3 className="font-sans font-bold text-lg text-white">No flights match your search</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                Try widening your budget, selecting all cabin classes, or expanding your origin and destination keywords.
              </p>
              <button 
                onClick={handleClearFilters}
                className="mt-6 px-4.5 py-2.5 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-semibold border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            processedFlights.map((flight) => {
              // Calculate sample duration
              const depDate = new Date(flight.departure_time);
              const arrDate = new Date(flight.arrival_time);
              const diffMs = arrDate.getTime() - depDate.getTime();
              const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
              const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
              const duration = `${diffHours}h ${diffMins}m`;

              return (
                <div 
                  key={flight.id} 
                  className="bg-slate-900 hover:bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 p-6 rounded-2xl shadow-xl hover:shadow-amber-500/[0.02] transition-all duration-200 flex flex-col md:flex-row justify-between items-stretch gap-6 relative overflow-hidden"
                >
                  {/* Decorative Left Border based on Cabin Class */}
                  <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                    flight.flight_class === 'First' 
                      ? 'bg-amber-500' 
                      : flight.flight_class === 'Business' 
                      ? 'bg-purple-500' 
                      : 'bg-teal-500'
                  }`}></div>

                  <div className="flex-1 flex flex-col justify-between">
                    {/* Header line */}
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-slate-950 border border-slate-800/80 rounded-lg text-xs font-mono font-bold text-amber-400">
                        {flight.flight_number}
                      </span>
                      <span className="text-sm font-sans font-bold text-white">
                        {flight.airline}
                      </span>
                      <span className={`text-[10px] font-mono tracking-wider font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                        flight.flight_class === 'First' 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                          : flight.flight_class === 'Business' 
                          ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' 
                          : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                      }`}>
                        {flight.flight_class} Cabin
                      </span>
                    </div>

                    {/* Timeline row */}
                    <div className="flex items-center gap-6 md:gap-10">
                      {/* Departure */}
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-500 font-mono tracking-wider uppercase">Departure</span>
                        <span className="text-xl font-sans font-extrabold text-white mt-1">
                          {flight.departure_time.split(' ')[1]}
                        </span>
                        <span className="text-xs text-slate-300 font-semibold mt-0.5">
                          {flight.departure_city}
                        </span>
                        <span className="text-[10px] text-slate-500 mt-1 font-mono">
                          {flight.departure_time.split(' ')[0]}
                        </span>
                      </div>

                      {/* Connection bar */}
                      <div className="flex-1 flex flex-col items-center">
                        <span className="text-[10px] font-mono text-slate-500">{duration}</span>
                        <div className="w-full flex items-center gap-1.5 my-2">
                          <div className="w-2 h-2 rounded-full border border-amber-500/50 bg-slate-950 shrink-0"></div>
                          <div className="flex-1 border-t border-dashed border-slate-700"></div>
                          <div className="text-amber-400 shrink-0">
                            <PlaneTakeoff className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 border-t border-dashed border-slate-700"></div>
                          <div className="w-2 h-2 rounded-full border border-amber-500/50 bg-slate-950 shrink-0"></div>
                        </div>
                        <span className="text-[9px] font-mono font-bold text-emerald-500 tracking-wide bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-900/30">Direct Flight</span>
                      </div>

                      {/* Arrival */}
                      <div className="flex flex-col text-right">
                        <span className="text-xs text-slate-500 font-mono tracking-wider uppercase">Arrival</span>
                        <span className="text-xl font-sans font-extrabold text-white mt-1">
                          {flight.arrival_time.split(' ')[1]}
                        </span>
                        <span className="text-xs text-slate-300 font-semibold mt-0.5">
                          {flight.arrival_city}
                        </span>
                        <span className="text-[10px] text-slate-500 mt-1 font-mono">
                          {flight.arrival_time.split(' ')[0]}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing / Booking Action Column */}
                  <div className="md:w-56 border-t md:border-t-0 md:border-l border-slate-800/80 pt-6 md:pt-0 md:pl-6 flex flex-row md:flex-col justify-between md:justify-center items-center md:items-stretch gap-4">
                    <div className="text-left md:text-center flex flex-col">
                      <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Guaranteed Fare</span>
                      <span className="text-3xl font-sans font-extrabold text-amber-400 mt-1">
                        ${flight.price}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono mt-1">
                        incl. taxes & fees
                      </span>
                    </div>

                    <div className="w-fit md:w-full">
                      {flight.available_seats <= 0 ? (
                        <div className="px-4 py-2.5 bg-slate-950 border border-slate-800 text-slate-500 text-center rounded-xl text-xs font-bold uppercase font-mono">
                          Fully Booked
                        </div>
                      ) : (
                        <div>
                          <button 
                            onClick={() => onSelectFlight(flight, flight.flight_class)}
                            className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold rounded-xl py-3 px-5 text-xs tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
                          >
                            Reserve Seat
                            <ArrowRight className="w-4 h-4 stroke-[2]" />
                          </button>
                          <span className="block text-center text-[10px] text-slate-500 font-mono mt-1.5">
                            {flight.available_seats} luxury seats left
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
