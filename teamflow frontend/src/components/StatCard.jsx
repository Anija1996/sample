import React from "react";

export default function StatCard({ label, value, icon: Icon, tone = "violet" }) {
  return (
    <article className="stat">
      <div className={`stat-icon ${tone}`}><Icon size={19} /></div>
      <div><span>{label}</span><strong>{value}</strong></div>
    </article>
  );
}
