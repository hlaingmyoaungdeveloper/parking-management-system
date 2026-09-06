import React, { useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { toast } from "sonner";
import { exitByQr, getApiErrorMessage } from "../api";
import { QrCode, Camera, StopCircle, CheckCircle2, Printer, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const formatFee = (value) => `${Number(value ?? 0).toLocaleString()} MMK`;

export default function QrScanner() {
  const scannerRef = useRef(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [manualQr, setManualQr] = useState("");
  const [loading, setLoading] = useState(false);

  const stopScan = async () => {
    if (!scannerRef.current) return;
    try {
      await scannerRef.current.stop();
      await scannerRef.current.clear();
    } catch (_) {}
    setRunning(false);
  };

  const processExitCode = async (code) => {
    setLoading(true);
    try {
      const data = await exitByQr(code);
      setResult(data);
      toast.success(`Vehicle ${data.vehicleNumber} exit completed!`);
    } catch (e) {
      setResult(null);
      toast.error(getApiErrorMessage(e, "Invalid ticket QR code"));
    } finally {
      setLoading(false);
    }
  };

  const startScan = async () => {
    if (running) return;
    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;
    try {
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 240 },
        async (decodedText) => {
          await stopScan();
          await processExitCode(decodedText);
        }
      );
      setRunning(true);
    } catch {
      toast.error("Unable to access camera for scanning");
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualQr.trim()) return;
    processExitCode(manualQr.trim());
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">QR Exit &amp; Checkout</h1>
        <p className="text-sm text-slate-500 font-medium mt-0.5">Scan ticket QR code or enter identifier manually to process exit</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        
        {/* Scanner Container */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Camera size={18} className="text-blue-600" />
              Camera Scanner
            </h3>
            {running && (
              <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full animate-pulse">
                SCANNER ACTIVE
              </span>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-900 overflow-hidden min-h-[280px] relative flex items-center justify-center">
            <div id="qr-reader" className="w-full h-full text-white" />
            {!running && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-slate-400 bg-slate-900/90">
                <QrCode size={48} className="mb-3 text-slate-600" />
                <p className="text-xs font-semibold">Click Start Scan to open your camera</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            {!running ? (
              <button 
                onClick={startScan}
                className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
              >
                <Camera size={16} />
                Start Camera Scan
              </button>
            ) : (
              <button 
                onClick={stopScan}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-extrabold text-xs transition-all flex items-center justify-center gap-2"
              >
                <StopCircle size={16} />
                Stop Camera
              </button>
            )}
          </div>

          {/* Manual Input Divider */}
          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">Or Enter QR Code Identifier</p>
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <input
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500"
                placeholder="Paste ticket QR string..."
                value={manualQr}
                onChange={(e) => setManualQr(e.target.value)}
              />
              <button
                type="submit"
                disabled={loading}
                className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition-colors disabled:opacity-50"
              >
                Submit
              </button>
            </form>
          </div>
        </div>

        {/* Exit Receipt & Results */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs min-h-[420px] flex flex-col justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 mb-4 pb-3 border-b border-slate-100">
              Exit Receipt Summary
            </h3>

            {result ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4 text-xs"
              >
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-700 font-extrabold">
                    <CheckCircle2 size={18} />
                    <span>Payment &amp; Exit Complete</span>
                  </div>
                  <span className="font-mono text-[10px] text-emerald-600 bg-white px-2 py-0.5 rounded font-bold">
                    #{result.id}
                  </span>
                </div>

                <div className="space-y-2.5">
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
                  <div className="flex justify-between py-2.5 bg-slate-50 px-3 rounded-xl border border-slate-100">
                    <span className="text-slate-700 font-bold text-sm">Parking Fee Charged</span>
                    <span className="font-extrabold text-blue-600 text-base">{formatFee(result.parkingFees)}</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-16 text-slate-400">
                <QrCode size={40} className="mx-auto mb-3 text-slate-300" />
                <p className="text-xs font-semibold">No active scan result.</p>
                <p className="text-[11px] text-slate-400 mt-1">Scan a ticket QR code to calculate fee and process exit.</p>
              </div>
            )}
          </div>

          {result && (
            <div className="pt-4 border-t border-slate-100 flex gap-2">
              <button 
                onClick={() => window.print()}
                className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-2"
              >
                <Printer size={14} />
                Print Exit Receipt
              </button>
              <button 
                onClick={() => setResult(null)}
                className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
              >
                Next Checkout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
