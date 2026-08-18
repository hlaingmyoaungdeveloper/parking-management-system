import React, { useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { toast } from "sonner";
import { exitByQr, getApiErrorMessage } from "../api";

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

  const stopScan = async () => {
    if (!scannerRef.current) return;
    try {
      await scannerRef.current.stop();
      await scannerRef.current.clear();
    } catch (_) {}
    setRunning(false);
  };

  const startScan = async () => {
    if (running) return;
    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;
    try {
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 220 },
        async (decodedText) => {
          await stopScan();
          try {
            const data = await exitByQr(decodedText);
            setResult(data);
            toast.success("QR scanned and exit completed");
          } catch (e) {
            setResult(null);
            toast.error(getApiErrorMessage(e, "Invalid QR"));
          }
        }
      );
      setRunning(true);
    } catch {
      toast.error("Unable to start camera scanner");
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="glass rounded-2xl p-5">
        <h3 className="mb-3 text-xl">QR Scanner</h3>
        <div className="mb-3 rounded-2xl border border-cyan-400/40 p-2">
          <div id="qr-reader" className="min-h-72 bg-slate-900" />
        </div>
        <div className="flex gap-2">
          <button className="rounded-xl bg-cyan-500 px-4 py-2" onClick={startScan}>Start Scan</button>
          <button className="rounded-xl bg-slate-700 px-4 py-2" onClick={stopScan}>Stop</button>
        </div>
      </div>
      <div className="glass rounded-2xl p-5">
        <h3 className="mb-3 text-xl">Scan Result</h3>
        {result ? (
          <div className="space-y-1 text-sm">
            <p>Vehicle: {result.vehicleNumber}</p>
            <p>Type: {result.vehicleType}</p>
            <p>Entry: {formatDateTime(result.entryTime)}</p>
            <p>Exit: {formatDateTime(result.exitTime)}</p>
            <p>Fee: {formatFee(result.parkingFees)}</p>
            <p>Status: {result.status || "-"}</p>
          </div>
        ) : (
          <p className="text-slate-400">No scan result yet.</p>
        )}
      </div>
    </div>
  );
}
