import React, { useState } from "react";
import { toast } from "sonner";
import { exitByQr, getApiErrorMessage } from "../api";

const formatDateTime = (value) => value ? new Date(value).toLocaleString() : "-";
const formatFee = (value) => (value === null || value === undefined ? "-" : `$${Number(value).toFixed(2)}`);

export default function Exit() {
  const [qrCode, setQrCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await exitByQr(qrCode);
      setResult(data);
      toast.success("Exit completed");
    } catch (e2) {
      const msg = getApiErrorMessage(e2, "Failed");
      setResult(null);
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-3 text-xl">Vehicle Exit</h3>
      <form onSubmit={submit}>
        <input className="mb-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 p-2" value={qrCode} onChange={(e) => setQrCode(e.target.value)} placeholder="Paste QR Code" required />
        <button className="rounded-xl bg-cyan-500 px-4 py-2" type="submit">Confirm Exit</button>
      </form>
      {error && <p style={{ color: "#f87171" }}>{error}</p>}
      {result && (
        <div className="mt-4 rounded-xl bg-slate-900/60 p-3">
          <p>Vehicle: {result.vehicleNumber}</p>
          <p>Entry: {formatDateTime(result.entryTime)}</p>
          <p>Exit: {formatDateTime(result.exitTime)}</p>
          <p>Fee: {formatFee(result.parkingFees)}</p>
          <p>Status: {result.status || "-"}</p>
        </div>
      )}
    </div>
  );
}
