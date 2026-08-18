import React, { useState } from "react";
import { toast } from "sonner";
import { exitByQr, getApiErrorMessage } from "../api";


const formatFee = (value) => (value === null || value === undefined ? "-" : `${Number(value).toLocaleString()} MMK`);

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { exitByQr, getApiErrorMessage } from "../api";

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const formatFee = (value) => (value === null || value === undefined ? "-" : `${Number(value).toLocaleString()} MMK`);

export default function Exit() {
  const [qrCode, setQrCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await exitByQr(qrCode);
      setResult(data);
      toast.success("Payment successful and vehicle exited");
    } catch (e2) {
      const msg = getApiErrorMessage(e2, "Failed to process exit");
      setResult(null);
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-2 lg:items-start">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-[2.5rem] p-8 lg:p-10"
        >
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Checkout</h2>
            <p className="text-slate-400">Scan ticket or enter QR code to process payment</p>
          </div>

          <form onSubmit={submit} className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-300 ml-1">Ticket QR Code</label>
              <div className="relative group">
                <input 
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900/50 p-4 text-lg font-mono tracking-tighter focus:border-app-neon focus:ring-1 focus:ring-app-neon outline-none transition-all placeholder:text-slate-600" 
                  value={qrCode} 
                  onChange={(e) => setQrCode(e.target.value)} 
                  placeholder="Paste QR identifier here..." 
                  required 
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-app-neon transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><rect x="7" y="7" width="3" height="3"/><rect x="14" y="7" width="3" height="3"/><rect x="7" y="14" width="3" height="3"/><path d="M14 14h3v3h-3z"/></svg>
                </div>
              </div>
            </div>

            <button 
              disabled={loading}
              className="w-full group relative overflow-hidden rounded-2xl bg-emerald-500 py-4 px-6 font-bold text-white transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50" 
              type="submit"
            >
              <div className="relative z-10 flex items-center justify-center gap-2 text-lg">
                {loading ? (
                  <svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                ) : (
                  <>
                    Calculate & Process Exit
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                  </>
                )}
              </div>
            </button>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-red-400 text-sm flex items-center gap-3"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {error}
              </motion.div>
            )}
          </form>
        </motion.div>

        <div className="relative">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div 
                key="receipt"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass relative overflow-hidden rounded-[2.5rem] border-t-8 border-t-emerald-500 shadow-2xl"
              >
                <div className="p-8">
                  <div className="mb-8 flex items-center justify-between">
                    <div>
                      <h4 className="text-2xl font-bold text-white">Exit Receipt</h4>
                      <p className="text-xs font-mono text-slate-500 mt-1 uppercase tracking-widest">TRX-{result.qr.slice(0, 8)}</p>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest uppercase">
                        PAID & CLOSED
                      </div>
                      <p className="text-[10px] text-slate-500 mt-2">{formatDateTime(new Date())}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-6 mb-8">
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Vehicle Plate</p>
                      <p className="text-lg font-bold text-white">{result.vehicleNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Category</p>
                      <p className="text-lg font-bold text-white">{result.vehicleType}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Arrival</p>
                      <p className="text-sm font-medium text-slate-300">{formatDateTime(result.entryTime)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Departure</p>
                      <p className="text-sm font-medium text-slate-300">{formatDateTime(result.exitTime)}</p>
                    </div>
                  </div>

                  <div className="rounded-3xl bg-slate-900/60 p-6 border border-slate-800/50 mb-8">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-medium">Parking Fee Total</span>
                      <span className="text-3xl font-bold text-app-neon font-mono">{formatFee(result.parkingFees)}</span>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button 
                      onClick={() => {setResult(null); setQrCode("");}}
                      className="flex-1 rounded-2xl bg-slate-800 py-4 text-xs font-bold text-white hover:bg-slate-700 transition-colors uppercase tracking-widest"
                    >
                      New Checkout
                    </button>
                    <button 
                      onClick={() => window.print()}
                      className="rounded-2xl bg-app-panel border border-slate-800 p-4 text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center h-full min-h-[480px]"
              >
                <div className="mb-6 rounded-full bg-slate-900/50 p-8 border border-slate-800 text-slate-700">
                  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>
                </div>
                <h4 className="text-xl font-bold text-white mb-2">Ready for Exit</h4>
                <p className="text-sm text-slate-500 max-w-[240px]">The receipt will be generated automatically once the ticket is processed.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
