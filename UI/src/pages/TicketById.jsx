import React, { useState } from "react";
import { getApiErrorMessage, getById } from "../api";

const formatDateTime = (value) => value ? new Date(value).toLocaleString() : "-";
const formatFee = (value) => `$${Number(value ?? 0).toFixed(2)}`;

export default function TicketById() {
  const [id, setId] = useState("");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const fetchOne = async () => {
    setErr("");
    try {
      setData(await getById(id));
    } catch (e) {
      setData(null);
      setErr(getApiErrorMessage(e, "Not found"));
    }
  };
  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-3 text-xl">Get Ticket By ID</h3>
      <div className="mb-3 flex gap-2">
        <input className="w-full rounded-xl border border-slate-700 bg-slate-900/70 p-2" value={id} onChange={(e) => setId(e.target.value)} placeholder="Enter ticket id" />
        <button className="rounded-xl bg-cyan-500 px-4" onClick={fetchOne}>Search</button>
      </div>
      {err && <p className="text-red-400">{err}</p>}
      {data && <div className="rounded-xl bg-slate-900/60 p-3 text-sm"><p>Vehicle: {data.vehicleNumber}</p><p>Type: {data.vehicleType}</p><p>Status: {data.status || "-"}</p><p>Entry: {formatDateTime(data.entryTime)}</p><p>Exit: {formatDateTime(data.exitTime)}</p><p>Fee: {formatFee(data.parkingFees)}</p></div>}
    </div>
  );
}
