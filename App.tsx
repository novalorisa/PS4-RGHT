
import React, { useState, useEffect, useMemo } from 'react';
import { Gamepad2, TrendingUp, Users, DollarSign, Activity, History as HistoryIcon, LayoutDashboard, Settings } from 'lucide-react';
import { PSUnit, UnitStatus } from './types';
import UnitCard from './components/UnitCard';
import Assistant from './components/Assistant';
import { formatIDR } from './utils';

const INITIAL_UNITS: PSUnit[] = [
  { id: 'ps-001', name: 'Unit Alpha', status: UnitStatus.AVAILABLE, currentSession: null, totalEarnings: 0, history: [] },
  { id: 'ps-002', name: 'Unit Beta', status: UnitStatus.AVAILABLE, currentSession: null, totalEarnings: 0, history: [] },
  { id: 'ps-003', name: 'Unit Gamma', status: UnitStatus.AVAILABLE, currentSession: null, totalEarnings: 0, history: [] },
];

const App: React.FC = () => {
  const [units, setUnits] = useState<PSUnit[]>(() => {
    const saved = localStorage.getItem('ps4_units_state');
    return saved ? JSON.parse(saved) : INITIAL_UNITS;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');

  useEffect(() => {
    localStorage.setItem('ps4_units_state', JSON.stringify(units));
  }, [units]);

  const updateUnit = (updatedUnit: PSUnit) => {
    setUnits(prev => prev.map(u => u.id === updatedUnit.id ? updatedUnit : u));
  };

  const totals = useMemo(() => {
    const totalRevenue = units.reduce((acc, u) => acc + u.totalEarnings, 0);
    const activeRentals = units.filter(u => u.status === UnitStatus.RENTED).length;
    const totalSessions = units.reduce((acc, u) => acc + u.history.length, 0);
    return { totalRevenue, activeRentals, totalSessions };
  }, [units]);

  return (
    <div className="min-h-screen pb-24 md:pb-8 flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <nav className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-600/20">
            <Gamepad2 className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold font-outfit tracking-tight">PS4 PORTABLE</h1>
        </div>

        <div className="space-y-2 flex-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-semibold">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'history' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <HistoryIcon className="w-5 h-5" />
            <span className="font-semibold">Full History</span>
          </button>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-800">
           <div className="bg-slate-800/50 rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Worker Access</p>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                Admin Session
              </div>
           </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-10 max-w-7xl mx-auto w-full">
        {/* Header - Mobile */}
        <header className="md:hidden flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Gamepad2 className="text-white w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold font-outfit">PS4 Portable</h1>
          </div>
          <div className="text-right">
             <p className="text-[10px] text-slate-500 uppercase tracking-tighter leading-none">Total Earnings</p>
             <p className="text-emerald-400 font-bold text-lg leading-tight">{formatIDR(totals.totalRevenue)}</p>
          </div>
        </header>

        {/* Quick Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
           <div className="bg-slate-800/40 border border-slate-700/50 rounded-3xl p-6 flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                <Activity className="text-blue-400 w-6 h-6" />
              </div>
              <div>
                <p className="text-slate-400 text-sm font-medium">Active Rentals</p>
                <p className="text-2xl font-bold font-outfit">{totals.activeRentals} / {units.length}</p>
              </div>
           </div>
           <div className="bg-slate-800/40 border border-slate-700/50 rounded-3xl p-6 flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                <TrendingUp className="text-emerald-400 w-6 h-6" />
              </div>
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Revenue</p>
                <p className="text-2xl font-bold font-outfit text-emerald-400">{formatIDR(totals.totalRevenue)}</p>
              </div>
           </div>
           <div className="bg-slate-800/40 border border-slate-700/50 rounded-3xl p-6 flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center">
                <Users className="text-purple-400 w-6 h-6" />
              </div>
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Renters</p>
                <p className="text-2xl font-bold font-outfit">{totals.totalSessions}</p>
              </div>
           </div>
        </section>

        {activeTab === 'dashboard' ? (
          <div className="space-y-8">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold font-outfit text-white">Unit Status</h2>
                <p className="text-slate-400 text-sm">Real-time status of your consoles</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {units.map(unit => (
                <UnitCard key={unit.id} unit={unit} onUpdate={updateUnit} />
              ))}
            </div>

            <Assistant units={units} />
          </div>
        ) : (
          <div className="space-y-6">
             <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold font-outfit text-white">Rental History</h2>
                <button 
                  onClick={() => {
                    if(confirm("Clear all history?")) {
                      setUnits(units.map(u => ({...u, history: [], totalEarnings: 0})));
                    }
                  }}
                  className="text-slate-500 hover:text-red-400 text-sm font-medium transition-colors"
                >
                  Clear Logs
                </button>
             </div>
             
             <div className="bg-slate-800/30 rounded-3xl border border-slate-700/50 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-800/50">
                        <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Unit</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Location</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Duration</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50">
                      {units.flatMap(u => u.history.map(h => ({ unitName: u.name, ...h })))
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .map((entry) => (
                          <tr key={entry.id} className="hover:bg-slate-800/20 transition-colors">
                            <td className="px-6 py-4">
                              <span className="text-sm font-semibold text-white">{entry.unitName}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm text-slate-300">
                                {new Date(entry.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm text-slate-300">{entry.location}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm text-slate-300">{entry.duration / 60} hrs</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm font-bold text-emerald-400">{formatIDR(entry.earnings)}</span>
                            </td>
                          </tr>
                      ))}
                      {totals.totalSessions === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">No history yet...</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
             </div>
          </div>
        )}
      </main>

      {/* Navigation - Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-950/80 backdrop-blur-lg border-t border-slate-800 px-6 py-3 z-40">
        <div className="flex justify-around items-center">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'dashboard' ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <LayoutDashboard className="w-6 h-6" />
            <span className="text-[10px] font-bold">Monitor</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'history' ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <HistoryIcon className="w-6 h-6" />
            <span className="text-[10px] font-bold">History</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-slate-500">
            <Settings className="w-6 h-6" />
            <span className="text-[10px] font-bold">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default App;
