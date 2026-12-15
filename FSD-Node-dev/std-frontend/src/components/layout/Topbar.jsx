import React from "react";
import { getInitials } from "../../utils/formatters.js";

export default function Topbar({ title, user, onRefresh, onLogin, onLogout }) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        Workspace <span>/</span> {title}
      </div>
      <div className="topbar-actions">
        <button
          className="icon-button refresh-button"
          onClick={onRefresh}
          title="Refresh data"
          aria-label="Refresh data"
        >
          ↻
        </button>
        {user ? (
          <div className="user-menu">
            <div className="avatar">{getInitials(user.name)}</div>
            <div className="user-copy">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
            <button className="logout-button" onClick={onLogout}>
              Log out
            </button>
          </div>
        ) : (
          <button className="button button-outline top-login" onClick={onLogin}>
            Log in <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>
    </header>
  );
}
