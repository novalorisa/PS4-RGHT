
import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, MapPin, Clock, Plus, StopCircle, User, CreditCard } from 'lucide-react';
import { PSUnit, UnitStatus, HOURLY_RATE } from '../types';
import { formatIDR, getTimeRemaining, formatDuration, calculateEarnings } from '../utils';

interface UnitCardProps {
  unit: PSUnit;
  onUpdate: (updatedUnit: PSUnit) => void;
}

const UnitCard: React.FC<UnitCardProps> = ({ unit, onUpdate }) => {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSession, setNewSession] = useState({
    customer: '',
    location: '',
    hours: 1
  });

  // Timer update
  useEffect(() => {
    let interval: number;
    if (unit.status === UnitStatus.RENTED && unit.currentSession) {
      interval = window.setInterval(() => {
        const remaining = getTimeRemaining(unit.currentSession!.startTime, unit.currentSession!.durationMinutes);
        setTimeLeft(remaining);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [unit]);

  const startRental = () => {
    const updated: PSUnit = {
      ...unit,
      status: UnitStatus.RENTED,
      currentSession: {
        startTime: Date.now(),
        durationMinutes: newSession.hours * 60,
        location: newSession.location || 'Unknown',
        customerName: newSession.customer || 'Guest'
      }
    };
    onUpdate(updated);
    setIsModalOpen(false);
    setNewSession({ customer: '', location: '', hours: 1 });
  };

  const endRental = () => {
    if (!unit.currentSession) return;
    
    // Calculate final earnings based on actual session duration or fixed duration
    const sessionEarnings = calculateEarnings(unit.currentSession.durationMinutes, HOURLY_RATE);
    
    const historyItem = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      duration: unit.currentSession.durationMinutes,
      earnings: sessionEarnings,
      location: unit.currentSession.location
    };

    const updated: PSUnit = {
      ...unit,
      status: UnitStatus.AVAILABLE,
      totalEarnings: unit.totalEarnings + sessionEarnings,
      currentSession: null,
      history: [historyItem, ...unit.history].slice(0, 10)
    };
    onUpdate(updated);
  };

  const addTime = (minutes: number) => {
    if (!unit.currentSession) return;
    const updated: PSUnit = {
      ...unit,
      currentSession: {
        ...unit.currentSession,
        durationMinutes: unit.currentSession.durationMinutes + minutes
      }
    };
    onUpdate(updated);
  };

  const isRented = unit.status === UnitStatus.RENTED;

  return (
    <div className={`relative overflow-hidden rounded-3xl p-6 transition-all duration-300 border ${
      isRented 
      ? 'bg-blue-600/10 border-blue-500/50 shadow-lg shadow-blue-500/20' 
      : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'
    }`}>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-bold font-outfit text-white">{unit.name}</h3>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
            isRented ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-300'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full mr-2 ${isRented ? 'bg-white animate-pulse' : 'bg-slate-400'}`}></span>
            {unit.status}
          </span>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Lifetime Earned</p>
          <p className="text-lg font-bold text-emerald-400">{formatIDR(unit.totalEarnings)}</p>
        </div>
      </div>

      {isRented && unit.currentSession ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 rounded-2xl p-3 border border-slate-700/50">
              <div className="flex items-center text-slate-400 text-xs mb-1">
                <Clock className="w-3 h-3 mr-1" /> Remaining
              </div>
              <div className={`text-xl font-mono font-bold ${timeLeft < 300000 ? 'text-red-400' : 'text-blue-400'}`}>
                {formatDuration(timeLeft)}
              </div>
            </div>
            <div className="bg-slate-900/50 rounded-2xl p-3 border border-slate-700/50">
              <div className="flex items-center text-slate-400 text-xs mb-1">
                <MapPin className="w-3 h-3 mr-1" /> Location
              </div>
              <div className="text-sm font-semibold truncate text-white">
                {unit.currentSession.location}
              </div>
            </div>
          </div>

          <div className="bg-slate-900/50 rounded-2xl p-3 border border-slate-700/50">
             <div className="flex items-center text-slate-400 text-xs mb-1">
                <User className="w-3 h-3 mr-1" /> Customer
              </div>
              <div className="text-sm font-semibold text-white">
                {unit.currentSession.customerName}
              </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button 
              onClick={() => addTime(60)}
              className="flex-1 flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-xl font-semibold transition-colors shadow-md"
            >
              <Plus className="w-4 h-4 mr-1" /> +1h
            </button>
            <button 
              onClick={endRental}
              className="flex-1 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 py-2.5 rounded-xl font-semibold transition-colors"
            >
              <StopCircle className="w-4 h-4 mr-1" /> End
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 opacity-60">
          <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mb-4">
             <CreditCard className="w-8 h-8 text-slate-400" />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-2xl font-bold transition-all flex items-center justify-center"
          >
            <Play className="w-5 h-5 mr-2 fill-current" />
            Start Session
          </button>
        </div>
      )}

      {/* Start Session Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold font-outfit mb-6 text-white">Rent {unit.name}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Customer Name</label>
                <input 
                  type="text" 
                  value={newSession.customer}
                  onChange={(e) => setNewSession({...newSession, customer: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Delivery Location</label>
                <input 
                  type="text" 
                  value={newSession.location}
                  onChange={(e) => setNewSession({...newSession, location: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Hotel Mulia Room 402"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Duration (Hours)</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="range" 
                    min="1" max="12" step="1"
                    value={newSession.hours}
                    onChange={(e) => setNewSession({...newSession, hours: parseInt(e.target.value)})}
                    className="flex-1 accent-blue-500"
                  />
                  <span className="text-xl font-bold text-white w-12">{newSession.hours}h</span>
                </div>
              </div>
              <div className="pt-4 flex gap-4">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 text-slate-400 font-semibold hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={startRental}
                  className="flex-[2] bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg"
                >
                  Confirm Rental
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnitCard;
