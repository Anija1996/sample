
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const profileRef = useRef(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfileMenu(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    setShowProfileMenu(false);
  }, [location.pathname]);

  const handleLogout = () => {
    setShowProfileMenu(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="teamflow-topbar d-flex justify-content-between align-items-center px-3 py-3 bg-white">
      <div className="topbar-brand d-flex align-items-center gap-2">
        <span className="topbar-brand-icon">T</span>
        <span className="fw-bold">TeamFlow</span>
      </div>

      <div className="topbar-user d-flex align-items-center gap-3">
        <div className="position-relative" ref={profileRef}>
          <button
            type="button"
            className="btn border-0 p-0"
            onClick={() =>
              setShowProfileMenu((previous) => !previous)
            }
            aria-label="Open profile menu"
            aria-expanded={showProfileMenu}
          >
            <span className="topbar-avatar rounded-circle d-flex align-items-center justify-content-center">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </span>
          </button>

          {showProfileMenu && (
            <div
              className="dropdown-menu dropdown-menu-end show shadow border rounded-3 mt-2 p-2"
              style={{ minWidth: "180px" }}
            >
              <div className="px-2 py-2">
                <div className="fw-semibold">
                  {user?.name || "User"}
                </div>
                <div className="small text-muted">
                  {user?.role}
                </div>
              </div>

              <hr className="dropdown-divider" />

              <button
                type="button"
                className="dropdown-item rounded"
                onClick={() => navigate("/profile")}
              >
                My Profile
              </button>

              <button
                type="button"
                className="dropdown-item text-danger rounded"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>

        <div className="topbar-user-info">
          <div className="fw-semibold">{user?.name}</div>
          <div className="small text-muted">{user?.role}</div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
