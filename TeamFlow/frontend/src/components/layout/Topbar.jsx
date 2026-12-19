
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function Topbar({ onMenuClick, isMenuOpen = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  function openProfile() {
    navigate("/profile");
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label={
            isMenuOpen
              ? "Navigation menu is open"
              : "Open navigation menu"
          }
          aria-expanded={isMenuOpen}
          aria-controls="teamflow-sidebar"
        >
          ☰
        </button>

        <div className="topbar-welcome">
          <span>Welcome, {user?.name || "User"}</span>
          <small>{user?.role || ""}</small>
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="topbar-profile"
          onClick={openProfile}
          aria-label="Open profile"
          title="My Profile"
        >
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt={user.name || "Profile"}
            />
          ) : (
            <span>
              {(user?.name || "U")
                .charAt(0)
                .toUpperCase()}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

export default Topbar;
