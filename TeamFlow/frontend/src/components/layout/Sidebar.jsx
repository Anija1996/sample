
import { NavLink } from "react-router-dom";
import { NAVIGATION } from "../../constants";
import { useAuth } from "../../hooks/useAuth";

function Sidebar({ isOpen = false, onClose }) {
  const { user } = useAuth();

  const navigation = NAVIGATION[user?.role] || [];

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
        <span className="sidebar-section-label">WORKSPACE</span>

        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              isActive ? "active" : ""
            }
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
