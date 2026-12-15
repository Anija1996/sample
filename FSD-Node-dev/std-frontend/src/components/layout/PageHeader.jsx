import React from "react";

export default function PageHeader({ title, subtitle }) {
  const date = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <section className="page-heading">
      <div>
        <div className="eyebrow">
          <span /> STUDENT MANAGEMENT
        </div>
        <h1>
          {title}
          <span className="heading-period">.</span>
        </h1>
        <p>{subtitle}</p>
      </div>
      <div className="heading-date">
        <span className="date-icon">▦</span>
        <span>{date}</span>
      </div>
    </section>
  );
}
