import React, { useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import { Bell, Menu, Search } from "lucide-react";
import { motion } from "framer-motion";
import Dashboard from "./pages/Dashboard";
import Entry from "./pages/Entry";
import History from "./pages/History";
import TicketById from "./pages/TicketById";
import QrScanner from "./pages/QrScanner";

const items = [
  ["Dashboard", "/"],
  ["All Tickets", "/tickets"],
  ["Get Ticket By ID", "/ticket-id"],
  ["Vehicle Entry", "/entry"],
  ["QR Scanner", "/scanner"]
];

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-gradient-to-br from-app-bg to-slate-900">
      <div className="mx-auto flex max-w-[1500px]">
        <aside className={`fixed z-50 h-screen w-72 bg-[#0b1224]/95 p-4 lg:static lg:block ${open ? "block" : "hidden"}`}>
          <div className="glass rounded-2xl p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Smart Parking</p>
            <h1 className="text-xl font-semibold">Admin Console</h1>
          </div>
          <div className="mt-4 space-y-1">
            {items.map(([label, path]) => (
              <NavLink key={path} to={path} className={({ isActive }) => `block rounded-xl px-3 py-2 text-sm ${isActive ? "bg-cyan-400/20 text-cyan-200" : "text-slate-300 hover:bg-slate-800/50"}`}>
                {label}
              </NavLink>
            ))}
          </div>
        </aside>
        <main className="min-h-screen flex-1 p-4 lg:p-6">
          <header className="glass mb-5 flex items-center justify-between rounded-2xl px-4 py-3">
            <div className="flex items-center gap-3">
              <button className="lg:hidden" onClick={() => setOpen(!open)}><Menu size={18} /></button>
              <div className="flex items-center gap-2 rounded-xl bg-slate-900/70 px-3 py-2">
                <Search size={16} />
                <input className="bg-transparent text-sm outline-none" placeholder="Search tickets, vehicles..." />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Bell className="text-yellow-300" size={18} />
              <p className="text-sm text-slate-300">{new Date().toLocaleString()}</p>
              <div className="rounded-full border border-cyan-400/30 px-3 py-1 text-sm">Admin</div>
            </div>
          </header>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tickets" element={<History />} />
              <Route path="/ticket-id" element={<TicketById />} />
              <Route path="/entry" element={<Entry />} />
              <Route path="/scanner" element={<QrScanner />} />
            </Routes>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
