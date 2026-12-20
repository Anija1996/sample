
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getId } from "../../utils/helpers";

function Topbar({
  onMenuClick,
  isMenuOpen = false,
  projects = [],
  tasks = [],
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  const pageTitles = {
    "/dashboard": "Dashboard",
    "/projects": "Projects",
    "/tasks": "Tasks",
    "/team": "Team",
    "/activity": "Activity",
    "/profile": "Profile",
    "/settings": "Settings",
    "/users": "User Management",
  };

  const pageTitle = location.pathname.startsWith("/projects/")
    ? "Project Details"
    : pageTitles[location.pathname] || "Dashboard";

  const results = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return [];

    const projectResults = projects
      .filter((project) =>
        [
          project.projectName,
          project.description,
          project.status,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          )
      )
      .map((project) => ({
        id: getId(project),
        title: project.projectName,
        type: "Project",
        path: `/projects/${getId(project)}`,
      }));

    const taskResults = tasks
      .filter((task) =>
        [
          task.title,
          task.description,
          task.status,
          task.priority,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          )
      )
      .map((task) => ({
        id: getId(task),
        title: task.title,
        type: "Task",
        path: "/tasks",
      }));

    return [...projectResults, ...taskResults].slice(0, 8);
  }, [search, projects, tasks]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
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
    setShowResults(false);
  }, [location.pathname]);

  function openResult(path) {
    navigate(path);
    setSearch("");
    setShowResults(false);
  }

  function handleSearchKeyDown(event) {
    if (event.key === "Enter" && results.length > 0) {
      openResult(results[0].path);
    }

    if (event.key === "Escape") {
      setShowResults(false);
    }
  }

  function openMenuPage(path) {
    navigate(path);
    setShowProfileMenu(false);
  }

  function handleLogout() {
    setShowProfileMenu(false);
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={isMenuOpen}
          aria-controls="teamflow-sidebar"
        >
          ☰
        </button>

        <h1 className="topbar-page-title">{pageTitle}</h1>
      </div>

      <div className="topbar-right">
        <div className="topbar-search-wrapper">
          <span className="topbar-search-icon">⌕</span>

          <input
            type="search"
            className="topbar-search"
            placeholder="Search for anything..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
            onKeyDown={handleSearchKeyDown}
          />

          {showResults && search.trim() && (
            <div className="topbar-search-results">
              {results.length > 0 ? (
                results.map((result) => (
                  <button
                    type="button"
                    key={`${result.type}-${result.id}`}
                    className="topbar-search-result"
                    onClick={() => openResult(result.path)}
                  >
                    <span>{result.title || "Untitled"}</span>
                    <small>{result.type}</small>
                  </button>
                ))
              ) : (
                <p className="topbar-no-results">
                  No matching projects or tasks found.
                </p>
              )}
            </div>
          )}
        </div>

        <div
          className="topbar-profile-wrapper"
          ref={profileMenuRef}
        >
          <button
            type="button"
            className="topbar-profile"
            onClick={() =>
              setShowProfileMenu((previous) => !previous)
            }
            aria-label="Open account menu"
            aria-expanded={showProfileMenu}
            title="Account menu"
          >
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name || "Profile"}
              />
            ) : (
              <span>
                {(user?.name || "U").charAt(0).toUpperCase()}
              </span>
            )}
          </button>

          {showProfileMenu && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header">
                <div className="profile-dropdown-avatar">
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.name || "Profile"}
                    />
                  ) : (
                    <span>
                      {(user?.name || "U").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="profile-dropdown-user">
                  <strong>{user?.name || "User"}</strong>
                  <span>
                    {user?.designation || user?.role || "TeamFlow User"}
                  </span>
                </div>
              </div>

              <div className="profile-dropdown-links">
                <button
                  type="button"
                  onClick={() => openMenuPage("/profile")}
                >
                  <span className="profile-dropdown-icon">♙</span>
                  <span>Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => openMenuPage("/change-password")}
                >
                  <span className="profile-dropdown-icon">♧</span>
                  <span>Change Password</span>
                </button>
              </div>

              <div className="profile-dropdown-bottom">
                <button
                  type="button"
                  onClick={handleLogout}
                >
                  <span className="profile-dropdown-icon">↪</span>
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
