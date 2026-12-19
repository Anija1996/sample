
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getId } from "../../utils/helpers";

function Topbar({
  onMenuClick,
  isMenuOpen = false,
  projects = [],
  tasks = [],
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");
  const [showResults, setShowResults] = useState(false);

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

  function openProfile() {
    navigate("/profile");
  }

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

  return (
    <>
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

          <button
            type="button"
            className="topbar-notification"
            aria-label="Notifications"
            title="Notifications"
          >
            ♧
          </button>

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
                {(user?.name || "U").charAt(0).toUpperCase()}
              </span>
            )}

            <span className="topbar-user-details">
              <strong>{user?.name || "User"}</strong>
              <small>{user?.role || ""}</small>
            </span>
          </button>
        </div>
      </header>
    </>
  );
}

export default Topbar;
