import React, { useEffect, useState } from "react";
import { deleteTicket, getAll, getApiErrorMessage, updateTicket } from "../api";
import { toast } from "sonner";

const formatDateTime = (value) => value ? new Date(value).toLocaleString() : "-";
const formatFee = (value) => `$${Number(value ?? 0).toFixed(2)}`;

export default function History() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ALL");
  const [editing, setEditing] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("Car");

  const load = () => getAll().then(setRows).catch(() => setRows([]));
  useEffect(() => {
    load();
  }, []);
  const filtered = rows
    .filter((r) => r.vehicleNumber?.toLowerCase().includes(q.toLowerCase()))
    .filter((r) => status === "ALL" ? true : r.status === status);

  const onEdit = (row) => {
    setEditing(row.id);
    setVehicleNumber(row.vehicleNumber || "");
    setVehicleType(row.vehicleType || "Car");
  };

  const onSave = async () => {
    try {
      await updateTicket(editing, { vehicleNumber, vehicleType });
      toast.success("Ticket updated");
      setEditing(null);
      load();
    } catch (e) {
      toast.error(getApiErrorMessage(e, "Update failed"));
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm(`Delete ticket ${id}?`)) return;
    try {
      await deleteTicket(id);
      toast.success("Ticket deleted");
      load();
    } catch (e) {
      toast.error(getApiErrorMessage(e, "Delete failed"));
    }
  };

  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-3 text-xl">All Tickets</h3>
      <div className="mb-3 grid gap-2 md:grid-cols-3">
        <input className="rounded-xl border border-slate-700 bg-slate-900/70 p-2" placeholder="Search vehicle number" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="rounded-xl border border-slate-700 bg-slate-900/70 p-2" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="ALL">All Status</option>
          <option value="PENDING">PENDING</option>
          <option value="PAID">PAID</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>
      <table className="w-full">
        <thead>
          <tr>
            <th>ID</th>
            <th>Vehicle</th>
            <th>Type</th>
            <th>Entry</th>
            <th>Exit</th>
            <th>Fee</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.vehicleNumber}</td>
              <td>{r.vehicleType}</td>
              <td>{formatDateTime(r.entryTime)}</td>
              <td>{formatDateTime(r.exitTime)}</td>
              <td>{formatFee(r.parkingFees)}</td>
              <td>{r.status || "-"}</td>
              <td className="space-x-2">
                <button className="rounded bg-cyan-600 px-2 py-1 text-xs" onClick={() => onEdit(r)}>Edit</button>
                <button className="rounded bg-red-600 px-2 py-1 text-xs" onClick={() => onDelete(r.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {editing && (
        <div className="mt-4 rounded-xl border border-cyan-400/30 bg-slate-900/70 p-4">
          <h4 className="mb-2">Edit Ticket #{editing}</h4>
          <input className="mb-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 p-2" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} />
          <select className="mb-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 p-2" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
            <option value="Car">Car</option>
            <option value="Cycle">Cycle</option>
          </select>
          <div className="space-x-2">
            <button className="rounded bg-cyan-600 px-3 py-1" onClick={onSave}>Save</button>
            <button className="rounded bg-slate-700 px-3 py-1" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
