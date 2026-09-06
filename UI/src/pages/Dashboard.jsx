import React, { useEffect, useState } from "react";
import { getAll, getDashboardStats, getApiErrorMessage } from "../api";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Car, CheckCircle2, DollarSign, Clock, TrendingUp, RotateCw, PlusCircle, QrCode, ArrowRight, LayoutGrid
} from "lucide-react";
import { toast } from "sonner";

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export default function Dashboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalVehicles: 0,
    pendingVehicles: 0,
    exitedVehicles: 0,
    totalRevenue: 0,
    totalCapacity: 50,
    availableSpots: 50,
    revenueByVehicleType: []
  });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [tickets, dashboardStats] = await Promise.all([getAll({ size: 1000 }), getDashboardStats()]);
      const ticketList = Array.isArray(tickets) ? tickets : (tickets?.content || []);
      setRows(ticketList);
      setStats(dashboardStats || {
        totalVehicles: 0,
        pendingVehicles: 0,
        exitedVehicles: 0,
        totalRevenue: 0,
        totalCapacity: 50,
        availableSpots: 50,
        revenueByVehicleType: []
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load dashboard metrics"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const pendingTickets = rows.filter(r => r.status === 'PENDING');
  const capacity = Number(stats.totalCapacity || 50);
  const pendingCount = Number(stats.pendingVehicles || pendingTickets.length);
  const availableCount = Math.max(0, capacity - pendingCount);
  const revenue = Number(stats.totalRevenue || 0);
  const occupancyRate = capacity ? Math.round((pendingCount / capacity) * 100) : 0;

  const chartData = rows.slice(-12).map(r => ({ 
    name: formatDateTime(r.entryTime), 
    revenue: r.parkingFees || 0 
  }));

  const pieData = [
    { name: "Occupied", value: pendingCount, color: "#2563eb" },
    { name: "Available", value: availableCount, color: "#e2e8f0" }
  ];

  const vehicleTypeData = (stats.revenueByVehicleType || []).length > 0
    ? stats.revenueByVehicleType.map(item => ({
        type: item.vehicleType === 'CAR' ? 'Cars' : 'Motorcycles',
        revenue: item.totalRevenue || 0,
        count: item.totalCount || 0
      }))
    : [
        { type: 'Cars', revenue: rows.filter(r => r.vehicleType === 'CAR').reduce((sum, r) => sum + (r.parkingFees || 0), 0), count: rows.filter(r => r.vehicleType === 'CAR').length },
        { type: 'Motorcycles', revenue: rows.filter(r => r.vehicleType === 'BIKE').reduce((sum, r) => sum + (r.parkingFees || 0), 0), count: rows.filter(r => r.vehicleType === 'BIKE').length }
      ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Quick Action Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Dashboard Overview</h1>
          <p className="text-sm font-medium text-slate-500 mt-0.5">Unified facility control center and performance metrics</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link 
            to="/overview" 
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 text-xs font-bold transition-all"
          >
            <LayoutGrid size={15} />
            Floor Map Overview
          </Link>

          <Link 
            to="/entry" 
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all"
          >
            <PlusCircle size={15} />
            New Entry
          </Link>

          <button 
            onClick={loadDashboard}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-all shadow-xs"
            title="Refresh Metrics"
          >
            <RotateCw size={16} className={loading ? "animate-spin text-blue-600" : ""} />
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Available Spots</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{availableCount} <span className="text-xs text-slate-400 font-normal">/ {capacity}</span></p>
            <p className="text-[11px] font-semibold text-emerald-600 mt-1">Ready for arrival</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Occupied Spots</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{pendingCount} <span className="text-xs text-blue-600 font-bold">({occupancyRate}% Full)</span></p>
            <p className="text-[11px] font-semibold text-blue-600 mt-1">Active parked vehicles</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Car size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Revenue</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{revenue.toLocaleString()} <span className="text-xs text-slate-400 font-normal">MMK</span></p>
            <p className="text-[11px] font-semibold text-amber-600 mt-1">+{stats.exitedVehicles} Completed exits</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <DollarSign size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Records</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalVehicles} <span className="text-xs text-slate-400 font-normal">Tickets</span></p>
            <p className="text-[11px] font-semibold text-purple-600 mt-1">Life-to-date entries</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Clock size={24} />
          </div>
        </div>
      </div>

      {/* Main Charts Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Activity Area Chart */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 lg:col-span-2 shadow-xs flex flex-col justify-between">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Revenue Activity Flow</h3>
              <p className="text-xs text-slate-400 font-medium">Transaction revenue flow across recent tickets</p>
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">Real-time</span>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} dy={5} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${v} MMK`} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Space Utilization Pie */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Facility Capacity Rate</h3>
            <p className="text-xs text-slate-400 font-medium">Occupied vs Available capacity</p>
          </div>
          <div className="relative h-[200px] my-2 flex items-center justify-center">
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
              <p className="text-3xl font-extrabold text-slate-900">{occupancyRate}%</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Occupancy</p>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" innerRadius={60} outerRadius={85} paddingAngle={6} stroke="none">
                  {pieData.map((p, i) => <Cell key={i} fill={p.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                <span className="font-semibold text-slate-700">Occupied</span>
              </div>
              <span className="font-extrabold text-slate-900">{pendingCount} Spots</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="font-semibold text-slate-700">Available</span>
              </div>
              <span className="font-extrabold text-slate-900">{availableCount} Spots</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Vehicle Type Breakdown & Recent Activity List */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Category Breakdown Bar Chart */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
          <h3 className="text-base font-extrabold text-slate-900 mb-1">Vehicle Category Stats</h3>
          <p className="text-xs text-slate-400 font-medium mb-6">Revenue and volume by vehicle category</p>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vehicleTypeData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="type" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px' }} />
                <Bar dataKey="revenue" fill="#2563eb" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Table */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 lg:col-span-2 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Recent Parking Activity</h3>
              <p className="text-xs text-slate-400 font-medium">Latest vehicle entries and exits</p>
            </div>
            <Link to="/tickets" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
              View All History <ArrowRight size={12} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {rows.slice(0, 6).map(row => (
              <div key={row.id} className="py-3 flex items-center justify-between hover:bg-slate-50/80 px-2 rounded-xl transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm ${row.status === 'PAID' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                    {row.vehicleType === 'CAR' ? '🚗' : '🏍️'}
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-900 text-xs font-mono">{row.vehicleNumber}</p>
                    <p className="text-[10px] text-slate-400 font-medium">Entry: {formatDateTime(row.entryTime)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${row.status === 'PAID' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    {row.status}
                  </span>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">{(row.parkingFees || 0).toLocaleString()} MMK</p>
                </div>
              </div>
            ))}
            {rows.length === 0 && (
              <p className="text-center py-8 text-xs text-slate-400">No parking activity recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
