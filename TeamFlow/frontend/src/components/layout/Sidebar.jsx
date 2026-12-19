
import { NavLink, useNavigate } from "react-router-dom";
import { NAVIGATION } from "../../constants";
import { useAuth } from "../../hooks/useAuth";

function Sidebar({ isOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navigation = NAVIGATION[user?.role] || [];

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
    onClose?.();
  }

  return (
    <aside
      id="teamflow-sidebar"
      className={`sidebar ${isOpen ? "open" : ""}`}
      aria-label="Main navigation"
    >
      <div className="sidebar-brand">
        <div className="sidebar-brand-logo">✦</div>

        <div>
          <h2>TeamFlow</h2>
          <span>PROJECT WORKSPACE</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <span className="sidebar-section-label">
          WORKSPACE
        </span>

        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              isActive ? "active" : ""
            }
          >
            <span className="sidebar-nav-icon">
              {item.icon}
            </span>

            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) =>
            `sidebar-bottom-link ${isActive ? "active" : ""}`
          }
        >
          <span className="sidebar-nav-icon">⚙</span>
          <span>Settings</span>
        </NavLink>

        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <span className="sidebar-nav-icon">↪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
