import React, { useEffect, useState } from "react";
import { getAll, getQrImageUrl, exitByQr, getApiErrorMessage } from "../api";
import { Search, Filter, Calendar, QrCode, Printer, CheckCircle2, Clock, X, LogOut } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const formatFee = (value) => `${Number(value ?? 0).toLocaleString()} MMK`;

export default function History() {
  const [searchParams] = useSearchParams();
  const [rows, setRows] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [status, setStatus] = useState("ALL");
  const [filterDate, setFilterDate] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [exitProcessing, setExitProcessing] = useState(false);

  const load = async () => {
    setLoading(true);
    const params = { size: 10000 };
    if (q) params.q = q;
    if (status !== "ALL") params.status = status;
    if (filterDate) params.filterDate = filterDate;

    try {
      const res = await getAll(params);
      const ticketContent = res.content || (Array.isArray(res) ? res : []);
      setRows(ticketContent);
      setTotalElements(res.totalElements || ticketContent.length);
    } catch {
      setRows([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [q, status, filterDate]);

  const handleExit = async (ticket) => {
    if (!ticket?.qr) return;
    setExitProcessing(true);
    try {
      const res = await exitByQr(ticket.qr);
      toast.success(`Vehicle ${res.vehicleNumber} checked out successfully`);
      setSelectedTicket(null);
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Exit processing failed"));
    } finally {
      setExitProcessing(false);
    }
  };

  const getStatusPill = (s) => {
    switch (s) {
      case 'PAID':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold"><CheckCircle2 size={12} /> PAID</span>;
      case 'PENDING':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold"><Clock size={12} /> PENDING</span>;
      case 'CANCELLED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">CANCELLED</span>;
      default:
        return <span>-</span>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">All Tickets &amp; Bookings</h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Search, filter, and inspect facility parking history</p>
        </div>
        <div className="bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Total Records:</span>
          <span className="text-sm font-extrabold text-blue-600">{totalElements}</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs grid gap-3 md:grid-cols-3">
        {/* Search */}
        <div className="relative flex items-center">
          <Search size={16} className="absolute left-3.5 text-slate-400" />
          <input
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
            placeholder="Search vehicle number..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {/* Status Dropdown */}
        <div className="relative flex items-center">
          <Filter size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />
          <select
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium appearance-none cursor-pointer"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">PENDING (Parked)</option>
            <option value="PAID">PAID (Exited)</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>

        {/* Date Filter */}
        <div className="relative flex items-center">
          <Calendar size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />
          <input
            type="date"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium cursor-pointer"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          {filterDate && (
            <button 
              onClick={() => setFilterDate("")}
              className="absolute right-3 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-4">Ticket No</th>
                <th className="px-6 py-4">Vehicle Plate</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Entry Time</th>
                <th className="px-6 py-4">Exit Time</th>
                <th className="px-6 py-4">Fee Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {rows.map((r, index) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-slate-500">#{r.id}</td>
                  <td className="px-6 py-4">
                    <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 font-mono font-bold text-slate-900">
                      {r.vehicleNumber}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-800">
                    {r.vehicleType === 'CAR' ? '🚗 Car' : '🏍️ Bike'}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{formatDateTime(r.entryTime)}</td>
                  <td className="px-6 py-4 text-slate-600">{formatDateTime(r.exitTime)}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">{formatFee(r.parkingFees)}</td>
                  <td className="px-6 py-4">{getStatusPill(r.status)}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setSelectedTicket(r)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold transition-colors"
                    >
                      View Ticket
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && !loading && (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-slate-400">
                    No tickets found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative print-ticket"
          >
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">TICKET DETAILS</p>
                <h3 className="text-lg font-extrabold text-slate-900">#{selectedTicket.id}</h3>
              </div>
              <button 
                onClick={() => setSelectedTicket(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="my-6 space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-400 font-medium">Vehicle Plate</span>
                <span className="font-mono font-extrabold text-slate-900 text-sm">{selectedTicket.vehicleNumber}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-400 font-medium">Category</span>
                <span className="font-bold text-slate-800">{selectedTicket.vehicleType}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-400 font-medium">Entry Timestamp</span>
                <span className="font-semibold text-slate-700">{formatDateTime(selectedTicket.entryTime)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-400 font-medium">Exit Timestamp</span>
                <span className="font-semibold text-slate-700">{formatDateTime(selectedTicket.exitTime)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-400 font-medium">Parking Fee Total</span>
                <span className="font-extrabold text-blue-600 text-sm">{formatFee(selectedTicket.parkingFees)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-400 font-medium">Ticket Status</span>
                <span>{getStatusPill(selectedTicket.status)}</span>
              </div>
            </div>

            {/* QR Image */}
            <div className="text-center bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-6">
              <img
                src={getQrImageUrl(selectedTicket.id)}
                alt="Ticket QR Code"
                className="h-44 w-44 object-contain mx-auto rounded-xl bg-white p-2 border border-slate-200"
              />
              <p className="mt-2 text-[10px] text-slate-400 font-medium">QR CODE IDENTIFIER</p>
            </div>

            <div className="flex gap-2">
              {selectedTicket.status === 'PENDING' && (
                <button
                  onClick={() => handleExit(selectedTicket)}
                  disabled={exitProcessing}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <LogOut size={14} />
                  {exitProcessing ? "Processing..." : "Process Exit"}
                </button>
              )}
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Printer size={14} />
                Print Ticket
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
