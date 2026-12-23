import { NavLink } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function Sidebar() {
  const { user } = useAuth();

  const links = [
    { label: "Dashboard", path: "/dashboard", icon: "▦" },
    { label: "Projects", path: "/projects", icon: "□" },
    { label: "Tasks", path: "/tasks", icon: "✓" },
    { label: "Activity History", path: "/activity-history", icon: "◷" }
  ];

  if (user?.role === "Admin") {
    links.splice(1, 0, {
      label: "User Management",
      path: "/users",
      icon: "♙"
    });
  }

  return (
    <aside className="teamflow-sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-brand-icon">✦</span>
        <div>
          <strong>TeamFlow</strong>
          <small>PROJECT WORKSPACE</small>
        </div>
      </div>

      <div className="sidebar-heading">WORKSPACE</div>

      <nav className="sidebar-navigation">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-link-icon">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;