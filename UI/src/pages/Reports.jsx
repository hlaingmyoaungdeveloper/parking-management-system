import React, { useEffect, useState } from "react";
import { getDashboardStats } from "../api";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { motion } from "framer-motion";

export default function Reports() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats().then(stats => {
      if (stats && stats.revenueByVehicleType) {
        const filtered = stats.revenueByVehicleType.filter(
          item => item.vehicleType === 'CAR' || item.vehicleType === 'BIKE'
        );
        setData(filtered);
      }
      setLoading(false);
    });
  }, []);

  const COLORS = ['#2DD4FF', '#8B5CF6', '#FACC15', '#EF4444'];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Financial Insights</h1>
        <p className="text-slate-400">Detailed revenue breakdown and performance metrics by vehicle category</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass lg:col-span-2 rounded-[2.5rem] p-8"
        >
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Revenue Distribution</h3>
              <p className="text-sm text-slate-500">Total earnings across all categories</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/50 border border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Currency: USD</span>
            </div>
          </div>
          
          {loading ? (
            <div className="flex h-80 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-app-neon border-t-transparent" />
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1E293B" />
                  <XAxis 
                    dataKey="vehicleType" 
                    stroke="#475569" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis 
                    stroke="#475569" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip 
                    cursor={{ fill: '#ffffff05' }}
                    contentStyle={{ backgroundColor: '#121A2D', border: '1px solid #2DD4FF33', borderRadius: '12px' }}
                    itemStyle={{ color: '#2DD4FF' }}
                  />
                  <Bar dataKey="revenue" radius={[10, 10, 0, 0]} barSize={60}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-[2.5rem] p-8 flex flex-col"
        >
          <h3 className="text-lg font-bold text-white mb-6">Category Summary</h3>
          <div className="flex-1 space-y-4">
            {data.map((item, idx) => (
              <div key={idx} className="group relative overflow-hidden rounded-2xl bg-slate-900/40 p-4 border border-slate-800/50 transition-all hover:border-app-neon/30">
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center text-lg bg-opacity-10" style={{ backgroundColor: COLORS[idx % COLORS.length] + '20', color: COLORS[idx % COLORS.length] }}>
                      {item.vehicleType === 'CAR' ? '🚗' : '🏍️'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white uppercase tracking-wider">{item.vehicleType}</p>
                      <p className="text-xs text-slate-500">{item.count} Transactions</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-app-neon">${item.revenue.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            ))}
            {data.length === 0 && !loading && (
              <div className="flex flex-col items-center justify-center h-full text-slate-600">
                <p>No transactions yet</p>
              </div>
            )}
          </div>
          
          <button className="mt-8 w-full group relative overflow-hidden rounded-2xl bg-slate-800 py-4 px-6 font-bold text-white transition-all hover:bg-slate-700 active:scale-95">
            <span className="relative z-10 flex items-center justify-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download PDF Report
            </span>
          </button>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-[2.5rem] p-8"
      >
        <div className="mb-8 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Full Transaction Audit</h3>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 rounded-xl bg-slate-900/70 px-4 py-2 border border-slate-800">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input className="bg-transparent text-xs outline-none text-slate-300 w-48" placeholder="Filter by vehicle number..." />
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 uppercase text-[10px] font-bold tracking-[0.2em]">
                <th className="pb-4 pl-4 font-medium">Vehicle Type</th>
                <th className="pb-4 font-medium text-center">Volume</th>
                <th className="pb-4 font-medium text-center">Avg. Fee</th>
                <th className="pb-4 pr-4 font-medium text-right">Gross Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {data.map((item, idx) => (
                <tr key={idx} className="group hover:bg-slate-800/20 transition-colors">
                  <td className="py-5 pl-4">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="font-bold text-slate-200">{item.vehicleType}</span>
                    </div>
                  </td>
                  <td className="py-5 text-center text-slate-400 font-mono">{item.count}</td>
                  <td className="py-5 text-center text-slate-400 font-mono">${(item.revenue / (item.count || 1)).toFixed(2)}</td>
                  <td className="py-5 pr-4 text-right">
                    <span className="text-white font-bold">${item.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
