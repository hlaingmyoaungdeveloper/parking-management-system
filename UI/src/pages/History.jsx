import React, { useEffect, useState } from "react";
import { getAll } from "../api";

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const formatFee = (value) => `${Number(value ?? 0).toLocaleString()} MMK`;

export default function History() {
  const [rows, setRows] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ALL");
  const [filterDate, setFilterDate] = useState("");
  const load = () => {
    const params = {
      size: 10000,
    };
    if (q) params.q = q;
    if (status !== "ALL") params.status = status;
    if (filterDate) params.filterDate = filterDate;

    getAll(params).then((res) => {
      setRows(res.content || []);
      setTotalElements(res.totalElements || 0);
      setTotalPages(res.totalPages || 0);
    }).catch(() => {
      setRows([]);
      setTotalElements(0);
      setTotalPages(0);
    });
  };

  useEffect(() => {
    load();
  }, [q, status, filterDate]);

  const getStatusPill = (s) => {
    switch (s) {
      case 'PAID': return <span className="px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 text-xs font-bold">{s}</span>;
      case 'PENDING': return <span className="px-2 py-1 rounded-lg bg-orange-500/10 text-orange-500 text-xs font-bold">{s}</span>;
      case 'CANCELLED': return <span className="px-2 py-1 rounded-lg bg-red-500/10 text-red-500 text-xs font-bold">{s}</span>;
      default: return <span>-</span>;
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
        <div className="relative">
          <input 
            type="text" 
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 w-full pointer-events-none" 
            placeholder="Filter Date (dd-mm-yyyy)" 
            value={filterDate ? filterDate.split('-').reverse().join('-') : ""} 
            readOnly 
          />
          <input 
            type="date" 
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
            value={filterDate} 
            onChange={(e) => setFilterDate(e.target.value)} 
          />
        </div>
      </div>
      <table className="w-full table-fixed text-center divide-y divide-slate-800">
        <thead>
          <tr className="border-b border-slate-700">
            <th className="py-3">No</th>
            <th className="py-3">Vehicle</th>
            <th className="py-3">Type</th>
            <th className="py-3">Entry</th>
            <th className="py-3">Exit</th>
            <th className="py-3">Fee</th>
            <th className="py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, index) => (
            <tr key={r.id} className="border-b border-slate-800/50">
              <td className="py-3 truncate">{index + 1}</td>
              <td className="py-3 truncate">{r.vehicleNumber}</td>
              <td className="py-3 truncate">{r.vehicleType}</td>
              <td className="py-3 truncate">{formatDateTime(r.entryTime)}</td>
              <td className="py-3 truncate">{formatDateTime(r.exitTime)}</td>
              <td className="py-3 truncate">{formatFee(r.parkingFees)}</td>
              <td className="py-3 truncate">{getStatusPill(r.status)}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan="7" className="text-center py-4 text-slate-400">don't have tickets</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
