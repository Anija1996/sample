
import { NavLink, useNavigate } from "react-router-dom";
import { NAVIGATION } from "../../constants";
import { useAuth } from "../../hooks/useAuth";

const icons = {
  Dashboard: "▦",
  "User Management": "♙",
  Projects: "▣",
  Tasks: "✓",
  Team: "♧",
  Activity: "◷",
  Profile: "◉",
};

function Sidebar({ open = false, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navigation = NAVIGATION[user?.role] || [];

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="sidebar-brand">
        <h2>TeamFlow</h2>
        <span>{user?.role?.toUpperCase() || "WORKSPACE"}</span>
      </div>

      <nav className="sidebar-nav">
        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <span>{icons[item.label] || "•"}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-logout" onClick={handleLogout}>
          <span>↪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
