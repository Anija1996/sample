import React from "react";

const navigation = [
  { id: "overview", label: "Overview", icon: "◫" },
  { id: "students", label: "Students", icon: "♙" },
  { id: "courses", label: "Courses", icon: "▤" },
  { id: "reports", label: "Reports", icon: "▥" },
];

export default function Sidebar({
  activePage,
  onNavigate,
  studentCount,
  hasApiError,
}) {
  return (
    <aside className="sidebar">
      <button
        className="brand"
        onClick={() => onNavigate("overview")}
        aria-label="Go to overview"
      >
        <span className="brand-mark">C</span>
        <span>
          <strong>classroom</strong>
          <small>STUDENT MANAGER</small>
        </span>
      </button>

      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map((item) => (
          <button
            className={`nav-item ${activePage === item.id ? "active" : ""}`}
            key={item.id}
            onClick={() => onNavigate(item.id)}
            aria-current={activePage === item.id ? "page" : undefined}
          >
            <span className="nav-icon" aria-hidden="true">
              {item.icon}
            </span>
            {item.label}
            {item.id === "students" && (
              <span className="nav-count">{studentCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="help-card">
          <span className="help-spark">✦</span>
          <strong>Keep learning</strong>
          <p>A little progress each day adds up to big results.</p>
          <span className="help-decoration">✳</span>
        </div>
        <div className="sidebar-api">
          <span className={`status-dot ${hasApiError ? "offline" : ""}`} />
          <span>{hasApiError ? "API connection issue" : "API connected"}</span>
        </div>
      </div>
    </aside>
  );
}
