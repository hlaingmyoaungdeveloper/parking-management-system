import React, { useEffect, useState } from "react";
import { getAll, getDashboardStats } from "../api";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalVehicles: 0,
    pendingVehicles: 0,
    exitedVehicles: 0,
    totalRevenue: 0,
    totalCapacity: 0,
    availableSpots: 0,
    revenueByVehicleType: []
  });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [tickets, dashboardStats] = await Promise.all([getAll(), getDashboardStats()]);
      setRows(Array.isArray(tickets) ? tickets : []);
      setStats(dashboardStats || {
        totalVehicles: 0,
        pendingVehicles: 0,
        exitedVehicles: 0,
        totalRevenue: 0,
        totalCapacity: 0,
        availableSpots: 0,
        revenueByVehicleType: []
      });
    } catch (_) {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const pending = Number(stats.pendingVehicles || 0);
  const total = Number(stats.totalVehicles || 0);
  const revenue = Number(stats.totalRevenue || 0);
  const capacity = Number(stats.totalCapacity || 0);
  const available = Number(stats.availableSpots || 0);
  const paid = Number(stats.exitedVehicles || 0);

  const occupancyRate = capacity ? Math.round((pending / capacity) * 100) : 0;
  
  const recentRows = [...rows]
    .filter(r => r.vehicleType === 'CAR' || r.vehicleType === 'BIKE')
    .reverse()
    .slice(0, 6);
  
  const chartData = rows.slice(-12).map((r, i) => ({ 
    name: new Date(r.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
    revenue: r.parkingFees || 0 
  }));

  const pie = [
    { name: "Occupied", value: pending, color: "#2DD4FF" },
    { name: "Available", value: available, color: "#1E293B" }
  ];

  const StatCard = ({ label, value, icon, colorClass, subValue }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass group relative overflow-hidden rounded-3xl p-6 transition-all hover:border-app-neon/40 hover:shadow-[0_0_30px_rgba(45,212,255,0.15)]"
    >
      <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full opacity-10 blur-2xl ${colorClass}`} />
      <div className="relative z-10">
        <div className="mb-4 flex items-center justify-between">
          <div className={`rounded-2xl p-3 bg-opacity-10 ${colorClass}`}>
            {icon}
          </div>
          {subValue && (
            <span className="text-xs font-medium text-slate-500 bg-slate-800/50 px-2 py-1 rounded-lg">
              {subValue}
            </span>
          )}
        </div>
        <p className="text-sm font-medium text-slate-400">{label}</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p>
      </div>
    </motion.div>
  );

  const filteredVehicleStats = (stats.revenueByVehicleType || [])
    .filter(item => item.vehicleType === 'CAR' || item.vehicleType === 'BIKE');

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white">Dashboard Overview</h1>
          <p className="text-slate-400 mt-1">Unified control center for your parking facility</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/entry" className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-emerald-400 hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
            New Entry
          </Link>
          <Link to="/scanner" className="flex items-center gap-2 rounded-2xl bg-app-neon px-6 py-3 text-sm font-bold text-black transition-all hover:scale-105 active:scale-95 shadow-lg shadow-app-neon/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h18a2 2 0 0 1 2 2zM12 9v6M9 12h6"/></svg>
            Process Exit
          </Link>
          <button 
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-2xl bg-slate-800 px-5 py-3 text-sm font-bold text-white transition-all hover:bg-slate-700 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={loading ? "animate-spin" : ""}><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
          </button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          label="Available Spots" 
          value={available} 
          colorClass="bg-emerald-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400"><path d="M19 13H5v-2h14v2z"/><path d="M12 5v14"/><circle cx="12" cy="12" r="10"/></svg>}
          subValue={`${capacity} Total`}
        />
        <StatCard 
          label="Occupied Spots" 
          value={pending} 
          colorClass="bg-orange-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-400"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2z"/><path d="M18 13l4-4"/><path d="M18 9l4 4"/></svg>}
          subValue={`${occupancyRate}% Full`}
        />
        <StatCard 
          label="Total Revenue" 
          value={`$${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
          colorClass="bg-app-neon"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-app-neon"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>}
          subValue={`+${paid} Payments`}
        />
        <StatCard 
          label="Active Tickets" 
          value={total} 
          colorClass="bg-violet-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-violet-400"><path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><rect x="14" y="11" width="8" height="2"/></svg>}
          subValue="Life-to-date"
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass lg:col-span-2 rounded-[2rem] p-8"
        >
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white">Revenue Activity</h3>
              <p className="text-sm text-slate-400">Transaction flow across the last 12 entries</p>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2DD4FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2DD4FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1E293B" />
                <XAxis dataKey="name" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#121A2D', border: '1px solid #2DD4FF33', borderRadius: '12px' }}
                  itemStyle={{ color: '#2DD4FF' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2DD4FF" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-[2rem] p-8 flex flex-col"
        >
          <h3 className="text-xl font-bold text-white mb-2">Space Utilization</h3>
          <p className="text-sm text-slate-400 mb-8">Capacity vs Available spots</p>
          <div className="relative flex-1 flex items-center justify-center">
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
              <p className="text-5xl font-extrabold text-white">{occupancyRate}%</p>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mt-1">Occupancy</p>
            </div>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pie} dataKey="value" innerRadius={85} outerRadius={115} paddingAngle={10} stroke="none">
                    {pie.map((p, i) => <Cell key={i} fill={p.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#121A2D', border: '1px solid #2DD4FF33', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/40 border border-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 rounded-full bg-app-neon shadow-[0_0_10px_#2DD4FF]" />
                <span className="text-sm font-bold text-slate-300">Occupied</span>
              </div>
              <span className="text-lg font-bold text-white">{pending}</span>
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/40 border border-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 rounded-full bg-slate-700" />
                <span className="text-sm font-bold text-slate-300">Available</span>
              </div>
              <span className="text-lg font-bold text-white">{available}</span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-[2rem] p-8"
        >
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">Recent Activity</h3>
            <Link to="/tickets" className="text-xs font-bold text-app-neon hover:underline">View All History</Link>
          </div>
          <div className="space-y-4">
            {recentRows.map((row, idx) => (
              <div key={row.id} className="group flex items-center justify-between p-4 rounded-2xl bg-slate-900/30 border border-slate-800/30 transition-all hover:bg-slate-800/50">
                <div className="flex items-center gap-4">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center text-xl bg-opacity-10 ${row.status === 'PAID' ? 'bg-emerald-500 text-emerald-400' : 'bg-orange-500 text-orange-400'}`}>
                    {row.vehicleType === 'CAR' ? '🚗' : '🏍️'}
                  </div>
                  <div>
                    <p className="font-bold text-white font-mono uppercase tracking-wider">{row.vehicleNumber}</p>
                    <p className="text-xs text-slate-500">{new Date(row.entryTime).toLocaleTimeString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-bold px-2 py-1 rounded-lg inline-block ${row.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-orange-500/10 text-orange-500'}`}>
                    {row.status}
                  </p>
                  <p className="text-sm font-bold text-white mt-1">${(row.parkingFees || 0).toFixed(2)}</p>
                </div>
              </div>
            ))}
            {recentRows.length === 0 && (
              <div className="text-center py-10 text-slate-500">No recent activity</div>
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-[2rem] p-8"
        >
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white">Occupancy by Category</h3>
            <p className="text-sm text-slate-400 mt-1">Real-time breakdown of vehicle types currently in lot</p>
          </div>
          <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredVehicleStats} layout="vertical" margin={{ left: 20, right: 30 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="vehicleType" type="category" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ backgroundColor: '#121A2D', border: '1px solid #2DD4FF33', borderRadius: '12px' }}
                />
                <Bar dataKey="count" radius={[0, 10, 10, 0]} barSize={35}>
                  {filteredVehicleStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#2DD4FF', '#8B5CF6'][index % 2]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-6">
            {filteredVehicleStats.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/50">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{item.vehicleType}</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-bold text-white">{item.count}</span>
                  <span className="text-xs text-slate-400">units</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
