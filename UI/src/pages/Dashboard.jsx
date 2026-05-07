import React, { useEffect, useState } from "react";
import { getAll, getDashboardStats } from "../api";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function Dashboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalVehicles: 0,
    pendingVehicles: 0,
    exitedVehicles: 0,
    totalRevenue: 0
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
        totalRevenue: 0
      });
    } catch (_) {
      setRows([]);
      setStats({
        totalVehicles: 0,
        pendingVehicles: 0,
        exitedVehicles: 0,
        totalRevenue: 0
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const pending = Number(stats.pendingVehicles || 0);
  const paid = Number(stats.exitedVehicles || 0);
  const total = Number(stats.totalVehicles || 0);
  const revenue = Number(stats.totalRevenue || 0);
  const paidRate = total ? `${Math.round((paid / total) * 100)}%` : "0%";
  const pendingRate = total ? `${Math.round((pending / total) * 100)}%` : "0%";
  const chartData = rows.slice(0, 7).map((r, i) => ({ name: `T${i + 1}`, revenue: r.parkingFees || 0 }));
  const pie = [
    { name: "Pending", value: pending, color: "#facc15" },
    { name: "Paid", value: paid, color: "#22c55e" }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-300">{loading ? "Loading dashboard..." : "Live backend dashboard"}</p>
        <button className="rounded-xl bg-cyan-600 px-3 py-1 text-sm" onClick={loadDashboard}>Refresh</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total Tickets", total],
          ["Pending Vehicles", pending],
          ["Paid Vehicles", paid],
          ["Total Revenue", `$${revenue.toFixed(2)}`],
          ["Payment Success Rate", paidRate],
          ["Pending Rate", pendingRate]
        ].map(([label, value]) => (
          <div key={label} className="glass rounded-2xl p-4">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="text-3xl font-semibold text-cyan-200">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-2xl p-4">
          <p className="mb-3">Revenue Analytics</p>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area dataKey="revenue" stroke="#2DD4FF" fill="#2DD4FF33" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="mb-3">Ticket Status Distribution</p>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pie} dataKey="value">
                  {pie.map((p) => <Cell key={p.name} fill={p.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
