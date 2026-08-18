import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createEntry, getApiErrorMessage, getQrImageUrl } from "../api";
import { Link } from "react-router-dom";

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export default function Entry() {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("CAR");
  const [created, setCreated] = useState(null);
  const [loading, setLoading] = useState(false);

  const downloadQR = async () => {
    if (!created) return;
    try {
      const response = await fetch(getQrImageUrl(created.id));
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Ticket_${created.vehicleNumber}_${created.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("QR Code downloaded successfully");
    } catch (err) {
      toast.error("Failed to download QR Code");
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const row = await createEntry({ vehicleNumber, vehicleType });
      setCreated(row);
      toast.success("Ticket generated successfully");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to create ticket"));
    } finally {
      setLoading(false);
    }
  };

  const vehicleOptions = [
    { value: "CAR", label: "Car", icon: "🚗" },
    { value: "BIKE", label: "Bike", icon: "🏍️" },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-5 lg:items-start">
        
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-3"
        >
          <div className="glass rounded-[2.5rem] p-8 lg:p-10">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">Vehicle Entry</h2>
              <p className="text-slate-400">Register a new vehicle and generate a secure parking ticket</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-8">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-300 ml-1">Vehicle Plate Number</label>
                <input 
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900/50 p-4 text-xl font-mono tracking-wider focus:border-app-neon focus:ring-1 focus:ring-app-neon outline-none transition-all placeholder:text-slate-600" 
                  value={vehicleNumber} 
                  onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())} 
                  placeholder="ABC-1234" 
                  required 
                />
              </div>

              <div className="space-y-4">
                <label className="text-sm font-semibold text-slate-300 ml-1">Select Vehicle Type</label>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {vehicleOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setVehicleType(opt.value)}
                      className={`flex flex-col items-center gap-3 rounded-2xl p-4 border transition-all ${
                        vehicleType === opt.value 
                          ? "bg-app-neon/10 border-app-neon text-app-neon shadow-[0_0_20px_rgba(45,212,255,0.1)]" 
                          : "bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-2xl">{opt.icon}</span>
                      <span className="text-xs font-bold uppercase tracking-wider">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full group relative overflow-hidden rounded-2xl bg-app-neon py-4 px-6 font-bold text-black transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                <div className="relative z-10 flex items-center justify-center gap-2 text-lg">
                  {loading ? (
                    <svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                  ) : (
                    <>
                      Generate Digital Ticket
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                    </>
                  )}
                </div>
              </button>
            </form>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2"
        >
          <AnimatePresence mode="wait">
            {created ? (
              <motion.div 
                key="ticket"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass relative overflow-hidden rounded-[2.5rem] border-t-8 border-t-app-neon print-ticket"
              >
                <div className="p-8">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Ticket No.</p>
                      <h4 className="text-xl font-mono font-bold text-white">#{created.id.toString().padStart(6, '0')}</h4>
                    </div>
                    <div className="bg-app-neon/10 text-app-neon px-3 py-1 rounded-lg text-xs font-bold">
                      ACTIVE
                    </div>
                  </div>

                  <div className="space-y-4 mb-8">
                    <div className="flex justify-between items-center py-3 border-b border-slate-800/50">
                      <span className="text-sm text-slate-400">Vehicle</span>
                      <span className="text-sm font-bold text-white">{created.vehicleNumber}</span>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-slate-800/50">
                      <span className="text-sm text-slate-400">Type</span>
                      <span className="text-sm font-bold text-white">{created.vehicleType}</span>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-slate-800/50">
                      <span className="text-sm text-slate-400">Entry Time</span>
                      <span className="text-sm font-medium text-slate-200">{formatDateTime(created.entryTime)}</span>
                    </div>
                  </div>

                  <div className="relative group mx-auto flex flex-col items-center">
                    <div className="absolute -inset-4 bg-app-neon/5 rounded-3xl blur-xl group-hover:bg-app-neon/10 transition-all" />
                    <img
                      className="relative h-64 w-64 rounded-3xl bg-white p-4 shadow-2xl"
                      src={getQrImageUrl(created.id)}
                      alt="Digital Ticket QR"
                    />
                    <p className="mt-4 text-xs font-medium text-slate-500">SCAN AT EXIT TO PROCESS PAYMENT</p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-dashed border-slate-800 flex gap-3">
                    <button 
                      onClick={() => window.print()} 
                      className="flex-1 rounded-xl bg-slate-800 py-3 text-[10px] font-bold hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                      PRINT
                    </button>
                    <button 
                      onClick={downloadQR} 
                      className="flex-1 rounded-xl bg-emerald-600 py-3 text-[10px] font-bold hover:bg-emerald-500 transition-colors flex items-center justify-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      SAVE
                    </button>
                    <Link 
                      to="/scanner" 
                      className="flex-1 rounded-xl bg-app-panel border border-slate-800 py-3 text-[10px] font-bold text-center hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h18a2 2 0 0 1 2 2zM12 9v6M9 12h6"/></svg>
                      SCANNER
                    </Link>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center h-full min-h-[500px]"
              >
                <div className="mb-6 rounded-full bg-slate-900/50 p-8 border border-slate-800">
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600"><path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><rect x="14" y="11" width="8" height="2"/></svg>
                </div>
                <h4 className="text-lg font-bold text-white mb-2">Awaiting Entry</h4>
                <p className="text-sm text-slate-500 max-w-[200px]">Complete the form to generate a secure digital ticket for the vehicle.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
