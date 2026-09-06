import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createEntry, getApiErrorMessage, getQrImageUrl } from "../api";
import { Link } from "react-router-dom";
import { Car, Bike, Printer, Download, QrCode, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";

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
      toast.success("QR Code saved successfully");
    } catch {
      toast.error("Failed to download QR Code");
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const row = await createEntry({ vehicleNumber, vehicleType });
      setCreated(row);
      toast.success(`Ticket generated for ${row.vehicleNumber}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to register vehicle entry"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-5 lg:items-start">
        
        {/* Entry Registration Form */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-3 bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xs"
        >
          <div className="mb-8">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Vehicle Entry Registration</h2>
            <p className="text-sm font-medium text-slate-500">Register arriving vehicle and issue secure digital parking ticket</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-6">
            {/* License Plate Number Field */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Vehicle Plate Number</label>
              <div className="relative">
                <input 
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xl font-mono font-bold tracking-wider text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder:text-slate-400 uppercase" 
                  value={vehicleNumber} 
                  onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())} 
                  placeholder="e.g. WJG 814 or 3D/4512" 
                  required 
                />
              </div>
            </div>

            {/* Vehicle Category Selector */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Vehicle Category</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setVehicleType("CAR")}
                  className={`flex items-center justify-center gap-3 rounded-2xl p-4 border transition-all ${
                    vehicleType === "CAR"
                      ? "bg-blue-50 border-blue-600 text-blue-600 font-extrabold ring-2 ring-blue-100 shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 font-semibold hover:bg-slate-100"
                  }`}
                >
                  <Car size={22} />
                  <span className="text-sm">Standard Car</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVehicleType("BIKE")}
                  className={`flex items-center justify-center gap-3 rounded-2xl p-4 border transition-all ${
                    vehicleType === "BIKE"
                      ? "bg-blue-50 border-blue-600 text-blue-600 font-extrabold ring-2 ring-blue-100 shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 font-semibold hover:bg-slate-100"
                  }`}
                >
                  <Bike size={22} />
                  <span className="text-sm">Motorcycle</span>
                </button>
              </div>
            </div>

            {/* Rate Info Banner */}
            <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs text-blue-700 flex items-center justify-between font-medium">
              <span>Hourly Rate ({vehicleType}):</span>
              <span className="font-extrabold">{vehicleType === 'BIKE' ? '300 MMK / hr' : '500 MMK / hr'}</span>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 font-extrabold text-white text-base shadow-md shadow-blue-500/25 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Generating Ticket...</span>
              ) : (
                <>
                  <span>Issue Digital Ticket</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* Ticket Generated Display Panel */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2"
        >
          <AnimatePresence mode="wait">
            {created ? (
              <motion.div 
                key="ticket"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xl print-ticket relative overflow-hidden"
              >
                <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">DIGITAL TICKET</p>
                    <h4 className="text-xl font-mono font-extrabold text-slate-900">#{created.id.toString().padStart(6, '0')}</h4>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1">
                    <CheckCircle2 size={12} /> ACTIVE
                  </span>
                </div>

                <div className="my-6 space-y-3 text-xs">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-400 font-medium">Vehicle Plate</span>
                    <span className="font-mono font-extrabold text-slate-900 text-sm">{created.vehicleNumber}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-400 font-medium">Vehicle Type</span>
                    <span className="font-bold text-slate-800">{created.vehicleType}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-400 font-medium">Entry Timestamp</span>
                    <span className="font-semibold text-slate-700">{formatDateTime(created.entryTime)}</span>
                  </div>
                </div>

                {/* QR Code Container */}
                <div className="text-center my-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <img
                    className="h-48 w-48 mx-auto rounded-xl bg-white p-2 border border-slate-200 object-contain"
                    src={getQrImageUrl(created.id)}
                    alt="Digital Ticket QR"
                  />
                  <p className="mt-3 text-[10px] font-semibold text-slate-400">SCAN AT EXIT FOR AUTOMATIC CHECKOUT</p>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  <button 
                    onClick={() => window.print()} 
                    className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Printer size={14} />
                    Print
                  </button>
                  <button 
                    onClick={downloadQR} 
                    className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Download size={14} />
                    Save
                  </button>
                  <Link 
                    to="/scanner" 
                    className="py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <QrCode size={14} />
                    Exit
                  </Link>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center flex flex-col items-center justify-center min-h-[420px] shadow-xs">
                <div className="h-16 w-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <ShieldCheck size={32} />
                </div>
                <h4 className="text-base font-extrabold text-slate-900">Awaiting Entry Submission</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-[220px]">Fill in the vehicle details to issue a digital parking ticket and assign space.</p>
              </div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
