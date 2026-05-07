import React from "react";

export default function Reports() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="glass rounded-2xl p-5">
        <h3 className="text-xl">Weekly Parking Statistics</h3>
        <p className="text-slate-300">Use dashboard charts for live analytics from backend ticket data.</p>
      </div>
      <div className="glass rounded-2xl p-5">
        <h3 className="text-xl">Monthly Revenue Analytics</h3>
        <p className="text-slate-300">Export options can be added when backend report endpoints are available.</p>
      </div>
    </div>
  );
}
