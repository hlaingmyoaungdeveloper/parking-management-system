import React, { useState } from "react";
import { NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { Bell, Menu, Search, LayoutGrid, Ticket, PlusCircle, QrCode, Car, X, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import Dashboard from "./pages/Dashboard";
import ParkingOverview from "./pages/ParkingOverview";
import Entry from "./pages/Entry";
import History from "./pages/History";
import QrScanner from "./pages/QrScanner";

const navItems = [
  { label: "Dashboard", path: "/", icon: LayoutGrid },
  { label: "Parking Space Overview", path: "/overview", icon: Car },
  { label: "All Tickets", path: "/tickets", icon: Ticket },
  { label: "Vehicle Entry", path: "/entry", icon: PlusCircle },
  { label: "QR Checkout & Scanner", path: "/scanner", icon: QrCode },
];

export default function App() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/tickets?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex">
      {/* Mobile Sidebar Overlay */}
      {open && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200/80 p-5 flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div>
          {/* Brand Header */}
          <div className="flex items-center justify-between mb-8 px-2">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Car size={20} strokeWidth={2.5} />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">Parking</span>
            </div>
            <button className="lg:hidden text-slate-400 hover:text-slate-600" onClick={() => setOpen(false)}>
              <X size={20} />
            </button>
          </div>

          {/* Section Header */}
          <p className="px-3 mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">MENU</p>

          {/* Nav Items */}
          <nav className="space-y-1.5">
            {navItems.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer Admin Status Badge */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/60">
            <div className="h-8 w-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <ShieldCheck size={18} />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-900 truncate">Facility Operator</p>
              <p className="text-[10px] text-slate-500 font-medium">Admin Console</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <button className="lg:hidden text-slate-600 hover:text-slate-900" onClick={() => setOpen(true)}>
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-2.5 w-full bg-slate-100/70 border border-slate-200/60 rounded-xl px-3.5 py-2 text-sm text-slate-700 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <Search size={16} className="text-slate-400 shrink-0" />
              <input
                className="bg-transparent text-sm w-full outline-none placeholder:text-slate-400 text-slate-800"
                placeholder="Registration number or booking name"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
            </div>
          </div>

          <div className="flex items-center gap-4 ml-4">
            <button className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors" title="Notifications">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
            </button>

            <div className="hidden sm:block text-right text-xs">
              <p className="font-semibold text-slate-800">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
              <p className="text-slate-400">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>

            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="h-8 w-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                A
              </div>
              <span className="hidden md:inline text-xs font-semibold text-slate-700">Admin</span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/overview" element={<ParkingOverview />} />
              <Route path="/tickets" element={<History />} />
              <Route path="/entry" element={<Entry />} />
              <Route path="/scanner" element={<QrScanner />} />
            </Routes>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
