import React, { useEffect, useState } from "react";
import { getAll, getDashboardStats, exitByQr, getQrImageUrl, getApiErrorMessage } from "../api";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Building2, Car, AlertTriangle, X, QrCode, LogOut, Printer, 
  RotateCw, PlusCircle, CheckCircle2, DollarSign, Clock
} from "lucide-react";
import { toast } from "sonner";

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const calculateDuration = (entryTime) => {
  if (!entryTime) return "0 Mins";
  const diffMs = new Date() - new Date(entryTime);
  const mins = Math.floor(diffMs / (1000 * 60));
  if (mins < 60) return `${mins} Mins`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hours}h ${remMins}m`;
};

export default function ParkingOverview() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpot, setSelectedSpot] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [exitProcessing, setExitProcessing] = useState(false);

  const [stats, setStats] = useState({
    totalVehicles: 0,
    pendingVehicles: 0,
    exitedVehicles: 0,
    totalRevenue: 0,
    totalCapacity: 50,
    availableSpots: 50,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [tickets, dashboardStats] = await Promise.all([getAll({ size: 1000 }), getDashboardStats()]);
      const ticketList = Array.isArray(tickets) ? tickets : (tickets?.content || []);
      setRows(ticketList);
      setStats(dashboardStats || {
        totalVehicles: 0,
        pendingVehicles: 0,
        exitedVehicles: 0,
        totalRevenue: 0,
        totalCapacity: 50,
        availableSpots: 50,
      });

      if (selectedSpot?.ticket) {
        const updatedTicket = ticketList.find(t => t.id === selectedSpot.ticket.id);
        if (updatedTicket) {
          setSelectedSpot(prev => ({ ...prev, ticket: updatedTicket }));
        }
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load parking layout"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pendingTickets = rows.filter(r => r.status === 'PENDING');
  const capacity = Number(stats.totalCapacity || 50);
  const pendingCount = Number(stats.pendingVehicles || pendingTickets.length);
  const availableCount = Math.max(0, capacity - pendingCount);
  const occupancyRate = capacity ? Math.round((pendingCount / capacity) * 100) : 0;

  // Build 50 Parking Spots layout mapping
  const parkingSpots = Array.from({ length: capacity }, (_, i) => {
    const zone = i < 25 ? 'A' : 'B';
    const spotNum = (i % 25) + 1;
    const spotCode = `#${zone}${spotNum.toString().padStart(2, '0')}`;
    const ticket = pendingTickets[i] || null;
    
    let isExpiredOrWarning = false;
    if (ticket?.entryTime) {
      const durationMs = new Date() - new Date(ticket.entryTime);
      isExpiredOrWarning = durationMs > 2 * 60 * 60 * 1000;
    }

    return {
      index: i,
      spotCode,
      zone,
      spotNum,
      isOccupied: !!ticket,
      ticket,
      isWarning: isExpiredOrWarning
    };
  });

  const handleProcessExit = async (ticket) => {
    if (!ticket?.qr) return;
    setExitProcessing(true);
    try {
      const result = await exitByQr(ticket.qr);
      toast.success(`Vehicle ${result.vehicleNumber} checked out! Fee: ${Number(result.parkingFees).toLocaleString()} MMK`);
      await loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to process exit"));
    } finally {
      setExitProcessing(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-6rem)] pb-12">
      {/* Top Header & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Parking Space Overview</h1>
          <p className="text-sm font-medium text-slate-500 mt-0.5">View real-time free and occupied parking spaces</p>
        </div>

        <div className="flex items-center gap-3">
          <Link 
            to="/entry" 
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all"
          >
            <PlusCircle size={15} />
            New Entry
          </Link>

          <Link 
            to="/scanner" 
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all"
          >
            <QrCode size={15} />
            Process Exit
          </Link>

          <button 
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-all shadow-xs"
            title="Refresh Layout"
          >
            <RotateCw size={16} className={loading ? "animate-spin text-blue-600" : ""} />
          </button>
        </div>
      </div>

      {/* Main Floor Map and Detail Drawer Container */}
      <div className="flex gap-6 items-start">
        {/* Visual Map Area */}
        <div className="flex-1 min-w-0 space-y-6">
          
          {/* Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Available Spots</p>
                <p className="text-xl font-extrabold text-slate-900 mt-0.5">{availableCount} <span className="text-xs text-slate-400 font-normal">/ {capacity}</span></p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Car size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Occupied Spots</p>
                <p className="text-xl font-extrabold text-slate-900 mt-0.5">{pendingCount} <span className="text-xs text-blue-600 font-medium">({occupancyRate}% Full)</span></p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <DollarSign size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Total Revenue</p>
                <p className="text-xl font-extrabold text-slate-900 mt-0.5">{Number(stats.totalRevenue || 0).toLocaleString()} <span className="text-xs text-slate-400 font-normal">MMK</span></p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Clock size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Total Capacity</p>
                <p className="text-xl font-extrabold text-slate-900 mt-0.5">{capacity} <span className="text-xs text-slate-400 font-normal">Spaces</span></p>
              </div>
            </div>
          </div>

          {/* Interactive Parking Floor Map Card (EXACT REFERENCE DESIGN) */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 lg:p-8 shadow-xs relative overflow-hidden">
            
            {/* Map Legends */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 rounded-full bg-blue-600" />
                <span className="text-xs font-bold text-slate-700">Occupied</span>
                <div className="h-3 w-3 rounded-full bg-slate-200/80 ml-3" />
                <span className="text-xs font-bold text-slate-600">Free</span>
                <div className="h-3 w-3 rounded-full bg-amber-500 ml-3" />
                <span className="text-xs font-bold text-slate-600">Lease Warning (&gt;2h)</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">ZONE - A &amp; B</span>
            </div>

            {/* Visual Floor Container */}
            <div className="relative min-h-[500px] rounded-2xl bg-slate-50/60 p-6 border border-slate-200/60 flex flex-col justify-between">
              
              {/* Office Entrance Visual Card */}
              <div className="flex items-center justify-between mb-8">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3 w-48">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">Office</h4>
                    <p className="text-[10px] text-slate-400 font-medium">Entrance Gate</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">ZONE - A</span>
                </div>
              </div>

              {/* 50 Parking Spots Grid */}
              <div className="grid grid-cols-5 md:grid-cols-10 gap-3 py-2 my-auto">
                {parkingSpots.map((spot) => {
                  const isSelected = selectedSpot?.spotCode === spot.spotCode;

                  return (
                    <div key={spot.spotCode} className="relative group">
                      <button
                        onClick={() => setSelectedSpot(spot)}
                        className={`w-full h-14 rounded-lg flex flex-col items-center justify-between py-1.5 px-1 transition-all duration-200 relative ${
                          isSelected 
                            ? "ring-2 ring-blue-600 ring-offset-2 scale-105 z-20 shadow-md" 
                            : ""
                        } ${
                          spot.isOccupied
                            ? "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                            : "bg-slate-200/70 hover:bg-blue-200/60 text-slate-400 hover:text-blue-600"
                        }`}
                      >
                        <span className={`text-[9px] font-extrabold tracking-tight ${spot.isOccupied ? "text-blue-100" : "text-slate-500"}`}>
                          {spot.spotCode}
                        </span>

                        {spot.isOccupied ? (
                          <Car size={16} strokeWidth={2.5} className="text-white my-auto" />
                        ) : (
                          <div className="h-2 w-2 rounded-full bg-slate-300 my-auto group-hover:bg-blue-500 transition-colors" />
                        )}

                        {spot.isOccupied && spot.isWarning && (
                          <div className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white rounded-full p-0.5 shadow-sm animate-pulse z-10">
                            <AlertTriangle size={10} />
                          </div>
                        )}
                      </button>

                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-30 w-44 bg-slate-900 text-white rounded-xl p-2.5 text-xs shadow-xl pointer-events-none">
                        <div className="font-bold flex items-center justify-between">
                          <span>Space {spot.spotCode}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${spot.isOccupied ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300"}`}>
                            {spot.isOccupied ? "Occupied" : "Free"}
                          </span>
                        </div>
                        {spot.isOccupied && spot.ticket && (
                          <div className="mt-1.5 pt-1.5 border-t border-slate-800 text-[11px] space-y-1">
                            <p className="font-mono font-bold text-blue-300">{spot.ticket.vehicleNumber}</p>
                            <p className="text-slate-400 text-[10px]">Entry: {formatDateTime(spot.ticket.entryTime)}</p>
                            {spot.isWarning && (
                              <p className="text-amber-400 text-[10px] font-semibold flex items-center gap-1">
                                <AlertTriangle size={10} /> Parked over 2 hours
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Zone B Footer */}
              <div className="flex justify-between items-center mt-6">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">ZONE - B</span>
                <p className="text-xs text-slate-400 font-medium">Click any parking space to view details &amp; quick actions</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT DETAIL SLIDE-OVER PANEL */}
        <AnimatePresence>
          {selectedSpot && (
            <motion.aside
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.25 }}
              className="w-full lg:w-96 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xl sticky top-20 z-40 shrink-0"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 className="text-base font-extrabold text-slate-900">
                  Parking Space - {selectedSpot.spotCode}
                </h3>
                <button 
                  onClick={() => setSelectedSpot(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Vehicle Top Image Showcase */}
              <div className="mt-4 rounded-2xl bg-slate-50 p-4 border border-slate-100 text-center relative overflow-hidden">
                <img 
                  src="/car_illustration.jpg" 
                  alt="Vehicle Preview" 
                  className="h-32 object-contain mx-auto transition-transform hover:scale-105"
                />
                {!selectedSpot.isOccupied && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center">
                    <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      SPOT AVAILABLE
                    </span>
                  </div>
                )}
              </div>

              {/* Title & Details */}
              {selectedSpot.isOccupied && selectedSpot.ticket ? (
                <div className="mt-5 space-y-5">
                  <div className="text-center">
                    <h4 className="text-lg font-extrabold text-slate-900">
                      {selectedSpot.ticket.vehicleType === 'BIKE' ? 'Motorcycle' : 'Standard Vehicle'}
                    </h4>
                    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1 rounded-lg bg-blue-600 text-white font-mono font-extrabold text-sm tracking-widest shadow-xs">
                      <span className="text-xs">🇸🇪</span>
                      <span>{selectedSpot.ticket.vehicleNumber}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center">
                    <div>
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">ELAPSED TIME</p>
                      <p className="text-sm font-extrabold text-slate-800 mt-0.5">
                        {calculateDuration(selectedSpot.ticket.entryTime)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">AMOUNT PAYABLE</p>
                      <p className="text-sm font-extrabold text-blue-600 mt-0.5">
                        {selectedSpot.ticket.parkingFees ? `${selectedSpot.ticket.parkingFees.toLocaleString()} MMK` : "Pending Exit"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-blue-600" />
                      Details
                    </p>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1.5 border-b border-slate-100">
                        <span className="text-slate-400 font-medium">VEHICLE TYPE</span>
                        <span className="font-bold text-slate-800">{selectedSpot.ticket.vehicleType}</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-slate-100">
                        <span className="text-slate-400 font-medium">PLATE NUMBER</span>
                        <span className="font-bold font-mono text-slate-800">{selectedSpot.ticket.vehicleNumber}</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-slate-100">
                        <span className="text-slate-400 font-medium">ENTRY TIME</span>
                        <span className="font-bold text-slate-800">{formatDateTime(selectedSpot.ticket.entryTime)}</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-slate-100">
                        <span className="text-slate-400 font-medium">TICKET ID</span>
                        <span className="font-bold font-mono text-slate-800">#{selectedSpot.ticket.id}</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-slate-100">
                        <span className="text-slate-400 font-medium">STATUS</span>
                        <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded text-[10px]">
                          {selectedSpot.ticket.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Actions &amp; Services
                    </p>

                    <button
                      onClick={() => handleProcessExit(selectedSpot.ticket)}
                      disabled={exitProcessing}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all disabled:opacity-50"
                    >
                      <LogOut size={15} />
                      {exitProcessing ? "Processing Exit..." : "Checkout & Process Exit"}
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setShowQrModal(true)}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
                      >
                        <QrCode size={14} />
                        View QR Code
                      </button>
                      <button
                        onClick={() => window.print()}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
                      >
                        <Printer size={14} />
                        Print Ticket
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 text-center space-y-4 py-4">
                  <div className="h-12 w-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900">Space is Unoccupied</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-[200px] mx-auto">
                      Parking spot {selectedSpot.spotCode} is available for immediate entry.
                    </p>
                  </div>
                  <Link
                    to="/entry"
                    className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all"
                  >
                    <PlusCircle size={15} />
                    Register New Entry
                  </Link>
                </div>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* QR Code Preview Modal */}
      {showQrModal && selectedSpot?.ticket && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl border border-slate-200"
          >
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-base font-extrabold text-slate-900">Digital QR Code</h4>
              <button onClick={() => setShowQrModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-4 font-mono">Ticket #{selectedSpot.ticket.id} - {selectedSpot.ticket.vehicleNumber}</p>
            
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 inline-block mb-4">
              <img 
                src={getQrImageUrl(selectedSpot.ticket.id)} 
                alt="Ticket QR Code" 
                className="h-48 w-48 object-contain rounded-xl bg-white p-2 border border-slate-200"
              />
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                Print
              </button>
              <button 
                onClick={() => setShowQrModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
