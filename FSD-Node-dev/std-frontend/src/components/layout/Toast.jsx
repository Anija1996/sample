import React from "react";

export default function Toast({ notice, onDismiss }) {
  return (
    <div className={`toast ${notice.type}`} role="status">
      <span>{notice.type === "error" ? "!" : "✓"}</span>
      {notice.message}
      <button onClick={onDismiss} aria-label="Dismiss notification">
        ×
      </button>
    </div>
  );
}
