
import { useAuth } from "../../hooks/useAuth";

function Topbar({ onMenuClick }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <button
        type="button"
        className="menu-toggle"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        ☰
      </button>

      <div className="topbar-welcome">
        <span>Welcome, {user?.name || "User"}</span>
        <small>{user?.role || ""}</small>
      </div>

      <div className="topbar-profile">
        {user?.profileImage ? (
          <img src={user.profileImage} alt={user.name} />
        ) : (
          <span>
            {(user?.name || "U").charAt(0).toUpperCase()}
          </span>
        )}
      </div>
    </header>
  );
}

export default Topbar;
