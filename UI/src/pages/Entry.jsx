import React, { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { createEntry, getApiErrorMessage, getQrImageUrl } from "../api";
import { Link } from "react-router-dom";

export default function Entry() {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("Car");
  const [created, setCreated] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const row = await createEntry({ vehicleNumber, vehicleType });
      setCreated(row);
      toast.success("Ticket generated successfully");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to create ticket"));
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={onSubmit} className="glass rounded-2xl p-5">
        <h3 className="mb-3 text-xl">Vehicle Entry</h3>
        <input className="mb-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 p-2" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="Vehicle Number" required />
        <select className="mb-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 p-2" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
          <option value="Car">Car</option>
          <option value="Cycle">Cycle</option>
        </select>
        <button type="submit" className="rounded-xl bg-cyan-500 px-4 py-2">Generate Ticket</button>
      </form>
      <motion.div className="glass rounded-2xl p-5" initial={{ opacity: 0.5 }} animate={{ opacity: 1 }}>
        <h4 className="mb-3">Generated Ticket</h4>
        {created ? (
          <div className="space-y-1 text-sm">
            <p>Ticket ID: {created.id}</p>
            <p>Vehicle: {created.vehicleNumber}</p>
            <p>Type: {created.vehicleType}</p>
            <p>Status: {created.status}</p>
            <div className="pt-2">
              <p className="mb-2 text-slate-300">Generated QR:</p>
              <img
                className="h-56 w-56 rounded-xl bg-white p-2"
                src={getQrImageUrl(created.id)}
                alt="Generated QR"
              />
            </div>
            <Link to="/scanner" className="inline-block rounded-xl bg-cyan-600 px-3 py-2 text-xs text-white">
              Open Camera Scanner
            </Link>
          </div>
        ) : <p className="text-slate-400">Submit form to generate ticket.</p>}
      </motion.div>
    </div>
  );
}
