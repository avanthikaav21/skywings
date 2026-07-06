import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle, CheckCircle, AlertTriangle } from 'lucide-react';

export default function ContactUs() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      setError('Please supply all message details.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to submit inquiry.');

      setSuccess('Your message was successfully transmitted! A customer desk representative will email you shortly.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'Error occurred transmitting inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    { q: 'How do I request a booking cancellation or refund?', a: 'Sign in to your traveler account, visit your My Bookings dashboard, and click the refund request button next to your active flight.' },
    { q: 'What is the standard luggage allowance on SkyWings?', a: 'Economy allows 1 carry-on (7kg) and 1 checked bag (23kg). Business and First class permit up to 2 checked bags (32kg each).' },
    { q: 'How do I upgrade my seating configuration?', a: 'Seating upgrades are subject to cabin seat availability. You can choose a Business or First-Class cabin directly on our Flight Search panel or ask at the ticketing desk.' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10" id="skywings-contact-page">
      {/* Title block */}
      <div className="mb-10 text-center">
        <span className="text-xs text-amber-400 font-mono font-bold tracking-widest uppercase block mb-1">Global Support Desk</span>
        <h1 className="font-sans font-extrabold text-3xl text-white">We are here to assist</h1>
        <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto">Get in touch for bespoke private charters, baggage inquiries, or ticketing adjustments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Support channels left card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
            <h3 className="font-sans font-bold text-lg text-white">Contact Channels</h3>
            
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-amber-500/15 text-amber-400 rounded-lg border border-amber-500/20 shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase block">Email Desk</span>
                <a href="mailto:concierge@skywings.com" className="text-sm font-semibold text-slate-200 hover:text-amber-400 transition-colors mt-0.5 block">concierge@skywings.com</a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-amber-500/15 text-amber-400 rounded-lg border border-amber-500/20 shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase block">Call Center</span>
                <span className="text-sm font-semibold text-slate-200 mt-0.5 block">+1 (800) FLY-WINGS</span>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-amber-500/15 text-amber-400 rounded-lg border border-amber-500/20 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase block">Headquarters</span>
                <span className="text-sm font-semibold text-slate-200 mt-0.5 block">Terminal 4, JFK International Airport, NY</span>
              </div>
            </div>
          </div>

          {/* FAQ section */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
            <h3 className="font-sans font-bold text-lg text-white mb-4 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-amber-400" /> Traveler FAQ
            </h3>
            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div key={idx} className="border-b border-slate-800/60 pb-3 last:border-b-0 last:pb-0">
                  <h4 className="text-xs font-bold text-white mb-1 leading-normal">{faq.q}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Message form right card */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-2xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/[0.02] rounded-full filter blur-3xl pointer-events-none"></div>
          <h3 className="font-sans font-bold text-lg text-white mb-6">Transmit Inquiry Message</h3>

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

          <form onSubmit={handleSubmit} className="space-y-5 text-xs font-medium">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2 block">Your Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Eleanor Vance" 
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2 block">Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="eleanor@example.com" 
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2 block">Message Subject</label>
              <input 
                type="text" 
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Flight seat reservation adjustment" 
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
                required
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2 block">Your Message / Inquiry Details</label>
              <textarea 
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Detail your requirements here..." 
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl p-4.5 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all resize-none"
                required
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-xs tracking-wider uppercase rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Transmitting...' : 'Transmit Inquiry'}
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
