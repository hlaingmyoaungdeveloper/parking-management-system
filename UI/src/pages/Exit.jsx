import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { exitByQr, getApiErrorMessage } from "../api";
import { QrCode, CheckCircle2, Printer, LogOut, AlertCircle } from "lucide-react";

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
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Manual Vehicle Exit &amp; Checkout</h2>
        <p className="text-sm font-medium text-slate-500">Enter ticket QR identifier to calculate parking fee and complete exit</p>
      </div>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xs"
        >
          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Ticket QR Identifier</label>
              <div className="relative">
                <input 
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-mono text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder:text-slate-400" 
                  value={qrCode} 
                  onChange={(e) => setQrCode(e.target.value)} 
                  placeholder="Paste QR code identifier..." 
                  required 
                />
              </div>
            </div>

            <button 
              disabled={loading}
              className="w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 font-extrabold text-white text-sm shadow-md shadow-blue-500/20 transition-all active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2" 
              type="submit"
            >
              <LogOut size={16} />
              {loading ? "Calculating..." : "Calculate Fee & Process Exit"}
            </button>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                {error}
              </div>
            )}
          </form>
        </motion.div>

        <div>
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div 
                key="receipt"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xl print-ticket"
              >
                <div className="mb-6 flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <h4 className="text-lg font-extrabold text-slate-900">Exit Receipt</h4>
                    <p className="text-xs font-mono text-slate-400">TRX-{result.qr ? result.qr.slice(0, 8) : result.id}</p>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1">
                    <CheckCircle2 size={12} /> PAID &amp; EXITED
                  </span>
                </div>

                <div className="space-y-3 text-xs mb-6">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-400 font-medium">Vehicle Plate</span>
                    <span className="font-mono font-extrabold text-slate-900 text-sm">{result.vehicleNumber}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-400 font-medium">Category</span>
                    <span className="font-bold text-slate-800">{result.vehicleType}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-400 font-medium">Arrival Time</span>
                    <span className="font-semibold text-slate-700">{formatDateTime(result.entryTime)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-400 font-medium">Departure Time</span>
                    <span className="font-semibold text-slate-700">{formatDateTime(result.exitTime)}</span>
                  </div>
                  <div className="flex justify-between py-3 bg-slate-50 px-3 rounded-xl border border-slate-100">
                    <span className="text-slate-700 font-bold text-sm">Fee Total</span>
                    <span className="font-extrabold text-blue-600 text-base">{formatFee(result.parkingFees)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => {setResult(null); setQrCode("");}}
                    className="flex-1 rounded-xl bg-slate-100 hover:bg-slate-200 py-3 text-xs font-bold text-slate-700 transition-colors"
                  >
                    Next Checkout
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors flex items-center justify-center"
                  >
                    <Printer size={16} />
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 flex flex-col items-center justify-center text-center min-h-[300px] shadow-xs">
                <QrCode size={40} className="text-slate-300 mb-3" />
                <h4 className="text-base font-extrabold text-slate-900 mb-1">Awaiting Checkout</h4>
                <p className="text-xs text-slate-400 max-w-[200px]">The receipt summary will generate once the ticket code is submitted.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
