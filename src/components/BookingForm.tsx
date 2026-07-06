import React, { useState } from 'react';
import { PlaneTakeoff, ShieldCheck, CreditCard, Lock, Ticket, ArrowLeft, ArrowRight, Printer, CheckCircle, Download, User as UserIcon } from 'lucide-react';
import { Flight, User } from '../types';

interface BookingFormProps {
  selectedFlight: Flight;
  currentUser: User | null;
  onBookingSuccess: () => void;
  onCancel: () => void;
}

export default function BookingForm({ selectedFlight, currentUser, onBookingSuccess, onCancel }: BookingFormProps) {
  // Booking progress steps: 'passenger' -> 'payment' -> 'ticket'
  const [step, setStep] = useState<'passenger' | 'payment' | 'ticket'>('passenger');

  // Passenger state
  const [passengerName, setPassengerName] = useState(currentUser?.name || '');
  const [passengerPassport, setPassengerPassport] = useState('');
  const [passengerAge, setPassengerAge] = useState('');
  const [bookingClass, setBookingClass] = useState(selectedFlight.flight_class);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');

  // Confirmation state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBookingId, setConfirmedBookingId] = useState<number | null>(null);
  const [confirmedSeatNumber, setConfirmedSeatNumber] = useState('');
  const [confirmedTransactionId, setConfirmedTransactionId] = useState('');

  const handlePassengerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengerName || !passengerPassport || !passengerAge) {
      setError('Please fill out all passenger detail fields.');
      return;
    }
    setError('');
    setStep('payment');
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'Credit Card' && (!cardNumber || !cardExpiry || !cardCVV)) {
      setError('Please complete the credit card payment details.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser?.id ? String(currentUser.id) : '1',
          'x-user-role': currentUser?.role || 'user'
        },
        body: JSON.stringify({
          flight_id: selectedFlight.id,
          passenger_name: passengerName,
          passenger_passport: passengerPassport,
          passenger_age: Number(passengerAge),
          booking_class: bookingClass,
          payment_method: paymentMethod
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Booking execution failed.');

      setConfirmedBookingId(data.bookingId);
      setConfirmedSeatNumber(data.seatNumber);
      setConfirmedTransactionId(data.transactionId);
      setStep('ticket');
    } catch (err: any) {
      setError(err.message || 'An error occurred during booking check-out.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTicket = () => {
    // Generate simulated offline file download
    const ticketContent = `
=========================================
          SKYWINGS BOARDING PASS
=========================================
Booking Ref ID : ${confirmedBookingId}
Passenger      : ${passengerName}
Passport No.   : ${passengerPassport}
Seat Number    : ${confirmedSeatNumber}
Cabin Class    : ${bookingClass}
Airline        : ${selectedFlight.airline}
Flight Number  : ${selectedFlight.flight_number}
Origin         : ${selectedFlight.departure_city}
Destination    : ${selectedFlight.arrival_city}
Departure Time : ${selectedFlight.departure_time}
Arrival Time   : ${selectedFlight.arrival_time}
Fare Paid      : $${selectedFlight.price}
Transaction ID : ${confirmedTransactionId}
=========================================
Thank you for choosing SkyWings Airways.
`;
    const blob = new Blob([ticketContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SkyWings_Ticket_${selectedFlight.flight_number}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintTicket = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10" id="booking-checkout-container">
      {/* Checkout header progress indicator */}
      <div className="mb-10 text-center">
        <h1 className="font-sans font-extrabold text-3xl text-white">Flight Checkout</h1>
        <p className="text-slate-400 text-sm mt-1">Provide information to book seat {selectedFlight.flight_number}</p>
        
        {/* Step circles */}
        <div className="flex justify-center items-center gap-4 mt-6">
          <div className="flex items-center gap-2">
            <span className={`w-7 h-7 rounded-full flex items-center justify-center font-semibold text-xs transition-colors ${
              step === 'passenger' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
            }`}>1</span>
            <span className={`text-xs font-semibold ${step === 'passenger' ? 'text-amber-400' : 'text-slate-500'}`}>Passenger details</span>
          </div>
          <div className="w-10 border-t border-slate-800"></div>
          <div className="flex items-center gap-2">
            <span className={`w-7 h-7 rounded-full flex items-center justify-center font-semibold text-xs transition-colors ${
              step === 'payment' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
            }`}>2</span>
            <span className={`text-xs font-semibold ${step === 'payment' ? 'text-amber-400' : 'text-slate-500'}`}>Secure payment</span>
          </div>
          <div className="w-10 border-t border-slate-800"></div>
          <div className="flex items-center gap-2">
            <span className={`w-7 h-7 rounded-full flex items-center justify-center font-semibold text-xs transition-colors ${
              step === 'ticket' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
            }`}>3</span>
            <span className={`text-xs font-semibold ${step === 'ticket' ? 'text-amber-400' : 'text-slate-500'}`}>Boarding Pass</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-950/40 border border-red-900/50 text-red-300 rounded-xl mb-6 text-sm flex items-start gap-2.5">
          <CheckCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Flight summary sub-card */}
      {step !== 'ticket' && (
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 mb-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/[0.02] rounded-full filter blur-2xl pointer-events-none"></div>
          <div>
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Flight Choice</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-extrabold text-lg text-white">{selectedFlight.departure_city}</span>
              <ArrowRight className="w-4 h-4 text-amber-500" />
              <span className="font-extrabold text-lg text-white">{selectedFlight.arrival_city}</span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-semibold">{selectedFlight.airline} • Flight {selectedFlight.flight_number}</p>
          </div>
          <div className="text-right md:border-l md:border-slate-800 md:pl-8">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Total Cabin Fare</span>
            <span className="text-2xl font-extrabold text-amber-400 mt-0.5 block">${selectedFlight.price}</span>
            <span className="text-[10px] text-slate-500 font-mono">Instant Confirmation</span>
          </div>
        </div>
      )}

      {/* STEP 1: Passenger Details Form */}
      {step === 'passenger' && (
        <form onSubmit={handlePassengerSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl">
          <h2 className="font-sans font-bold text-lg text-white mb-6 flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-amber-400" /> Passenger Verification Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-xs text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Full Passenger Name</label>
              <input 
                type="text" 
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                placeholder="As printed in official Passport"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Passport / ID Number</label>
              <input 
                type="text" 
                value={passengerPassport}
                onChange={(e) => setPassengerPassport(e.target.value)}
                placeholder="e.g. A12345678"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all uppercase"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Passenger Age</label>
              <input 
                type="number" 
                value={passengerAge}
                onChange={(e) => setPassengerAge(e.target.value)}
                placeholder="Age of passenger"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
                required
                min="1"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Confirm Seating Class</label>
              <select 
                value={bookingClass}
                onChange={(e) => setBookingClass(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
              >
                <option value="Economy">Economy Cabin Class</option>
                <option value="Business">Business Suite Suite</option>
                <option value="First">First Class Royal Suite</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-slate-800/80 pt-6 mt-6">
            <button 
              type="button" 
              onClick={onCancel}
              className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-200 border border-slate-800"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all duration-200 flex items-center gap-2 cursor-pointer"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: Secure Payment Checkout Form */}
      {step === 'payment' && (
        <form onSubmit={handlePaymentSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl">
          <h2 className="font-sans font-bold text-lg text-white mb-2 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-amber-400" /> Secure Airport Escrow Checkout
          </h2>
          <p className="text-slate-400 text-xs mb-6">All transactions are fully encrypted with 256-bit bank grade security.</p>

          <div className="mb-6">
            <label className="text-xs text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Choose Payment Method</label>
            <div className="grid grid-cols-3 gap-3">
              {['Credit Card', 'PayPal', 'Bitcoin / Crypto'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-3.5 px-4 text-xs font-semibold rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === method
                      ? 'bg-amber-500/10 border-amber-500 text-amber-400'
                      : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {method === 'Credit Card' ? (
                    <CreditCard className="w-4 h-4" />
                  ) : method === 'PayPal' ? (
                    <span className="font-sans italic font-bold">P</span>
                  ) : (
                    <span className="font-mono font-bold">₿</span>
                  )}
                  {method}
                </button>
              ))}
            </div>
          </div>

          {paymentMethod === 'Credit Card' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
              <div className="sm:col-span-3">
                <label className="text-xs text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Credit Card Number</label>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="xxxx xxxx xxxx xxxx"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all font-mono"
                    required={paymentMethod === 'Credit Card'}
                  />
                  <CreditCard className="w-4 h-4 text-slate-600 absolute left-4 top-3.5" />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Expiration Date</label>
                <input 
                  type="text" 
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all font-mono"
                  required={paymentMethod === 'Credit Card'}
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-semibold font-mono uppercase tracking-wider mb-2 block">Security Code (CVV)</label>
                <input 
                  type="password" 
                  placeholder="***"
                  maxLength={3}
                  value={cardCVV}
                  onChange={(e) => setCardCVV(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all font-mono"
                  required={paymentMethod === 'Credit Card'}
                />
              </div>

              <div className="flex items-end mb-1">
                <span className="text-[10px] text-slate-500 leading-tight flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-500 shrink-0" /> PCI DSS compliant check-out sequence.
                </span>
              </div>
            </div>
          ) : (
            <div className="p-6 bg-slate-950/60 border border-slate-800 rounded-xl text-center text-slate-400 text-xs leading-relaxed mb-6">
              Checkout redirects securely to your designated <strong className="text-white">{paymentMethod}</strong> payment interface upon confirmation. Fare amount of <strong className="text-amber-400">${selectedFlight.price}</strong> will be debited instantly.
            </div>
          )}

          <div className="flex justify-between items-center border-t border-slate-800/80 pt-6 mt-6">
            <button 
              type="button" 
              onClick={() => { setError(''); setStep('passenger'); }}
              className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold text-xs tracking-wider uppercase rounded-xl transition-all border border-slate-800"
            >
              Back
            </button>
            <button 
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all duration-200 flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/10"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Lock className="w-4 h-4 stroke-[2.5]" />
              )}
              Confirm Flight Payment
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: Beautiful Boarding Pass & Digital Ticket */}
      {step === 'ticket' && (
        <div className="flex flex-col items-center">
          {/* Welcome Check Badge */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 animate-bounce">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="font-sans font-extrabold text-2xl text-white">Seat Confirmed! Happy Flying.</h2>
            <p className="text-slate-400 text-sm mt-1">Your boarding ticket was successfully initialized in SQLite Database.</p>
          </div>

          {/* Premium Boarding Pass Render */}
          <div 
            className="w-full bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden mb-8 max-w-2xl print:border-slate-300 print:text-black"
            id="skywings-digital-ticket-pass"
          >
            {/* Header Stamp bar */}
            <div className="px-6 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <PlaneTakeoff className="w-5 h-5 rotate-45" />
                <span className="font-sans font-extrabold text-sm tracking-tight">SKYWINGS PREMIUM BOARDING PASS</span>
              </div>
              <span className="text-[9px] font-mono font-extrabold tracking-widest uppercase bg-slate-950 text-amber-400 px-2.5 py-1 rounded">
                Ref: SW-{confirmedBookingId}
              </span>
            </div>

            {/* Boarding Pass details */}
            <div className="p-6">
              {/* Departure, flight timeline */}
              <div className="flex justify-between items-center border-b border-slate-800/80 pb-6 mb-6">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">DEPARTURE CITY</span>
                  <span className="text-2xl font-extrabold text-white print:text-black">{selectedFlight.departure_city.split(' ')[0]}</span>
                  <span className="text-xs text-slate-400 font-mono mt-0.5 block">{selectedFlight.departure_city}</span>
                </div>

                <div className="flex flex-col items-center text-center px-4">
                  <span className="text-[9px] text-amber-500 font-mono font-bold tracking-wider uppercase bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/15">NON-STOP</span>
                  <div className="w-24 border-t border-dashed border-slate-800 my-2"></div>
                  <span className="text-[10px] text-slate-500 font-mono">Flight {selectedFlight.flight_number}</span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">ARRIVAL CITY</span>
                  <span className="text-2xl font-extrabold text-white print:text-black">{selectedFlight.arrival_city.split(' ')[0]}</span>
                  <span className="text-xs text-slate-400 font-mono mt-0.5 block">{selectedFlight.arrival_city}</span>
                </div>
              </div>

              {/* Grid with core stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-b border-slate-800/80 pb-6 mb-6 text-sm">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">PASSENGER</span>
                  <span className="font-bold text-white print:text-black block mt-1">{passengerName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">PASSPORT NO</span>
                  <span className="font-mono font-bold text-amber-400 block mt-1 uppercase">{passengerPassport}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">SEAT</span>
                  <span className="font-sans font-extrabold text-white print:text-black block mt-1">{confirmedSeatNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">CABIN CLASS</span>
                  <span className="font-bold text-white print:text-black block mt-1">{bookingClass}</span>
                </div>
              </div>

              {/* Timing info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">DEPARTURE TIME</span>
                  <span className="font-semibold text-slate-200 print:text-black block mt-1 font-mono">{selectedFlight.departure_time}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">AIRLINE CARRIER</span>
                  <span className="font-semibold text-slate-200 print:text-black block mt-1">{selectedFlight.airline}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">SECURITY CODE</span>
                  <span className="font-semibold text-slate-200 print:text-black block mt-1 font-mono uppercase">{confirmedTransactionId.split('-')[1]}</span>
                </div>
              </div>

              {/* Simulated barcode for premium checkout realism */}
              <div className="mt-8 border-t border-slate-800/80 pt-6 flex flex-col items-center">
                <div className="w-full bg-white p-3 rounded-lg flex items-center justify-center border border-slate-800">
                  {/* CSS Bars simulation */}
                  <div className="flex gap-0.5 h-10 w-full max-w-sm justify-between bg-white overflow-hidden">
                    {Array.from({ length: 60 }).map((_, i) => (
                      <div 
                        key={i} 
                        className="bg-black shrink-0" 
                        style={{ width: `${(i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 2)}px` }}
                      ></div>
                    ))}
                  </div>
                </div>
                <span className="text-[9px] font-mono text-slate-500 tracking-widest mt-2 uppercase">
                  * {confirmedTransactionId} *
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button 
              onClick={handlePrintTicket}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs tracking-wider uppercase rounded-xl transition-colors border border-slate-800 flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Pass
            </button>
            <button 
              onClick={handleDownloadTicket}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs tracking-wider uppercase rounded-xl transition-colors border border-slate-800 flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download txt Pass
            </button>
            <button 
              onClick={onBookingSuccess}
              className="px-7 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-xs tracking-wider uppercase rounded-xl shadow-xl transition-all duration-200 flex items-center gap-2 cursor-pointer"
            >
              Go to My Bookings
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
