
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

      <style>{`
        .topbar {
          min-height: 82px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 14px 30px;
          background: #ffffff;
          border-bottom: 1px solid #eee9e2;
          position: relative;
          z-index: 20;
        }

        .topbar-left,
        .topbar-right {
          display: flex;
          align-items: center;
        }

        .topbar-left {
          gap: 18px;
          min-width: 0;
        }

        .topbar-page-title {
          margin: 0;
          color: #242424;
          font-size: 30px;
          font-weight: 600;
          white-space: nowrap;
        }

        .topbar-right {
          gap: 12px;
        }

        .topbar-search-wrapper {
          position: relative;
          width: min(350px, 32vw);
        }

        .topbar-search {
          width: 100%;
          height: 46px;
          padding: 0 18px 0 42px;
          border: 1px solid #eee9e2;
          border-radius: 25px;
          background: #f9f8f6;
          color: #292929;
          outline: none;
          font-size: 13px;
        }

        .topbar-search:focus {
          border-color: #df8a42;
        }

        .topbar-search-icon {
          position: absolute;
          left: 16px;
          top: 9px;
          z-index: 1;
          color: #555;
          font-size: 23px;
        }

        .topbar-search-results {
          position: absolute;
          top: 54px;
          left: 0;
          right: 0;
          max-height: 300px;
          overflow-y: auto;
          padding: 7px;
          border: 1px solid #eee9e2;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 8px 24px rgba(0,0,0,.12);
        }

        .topbar-search-result {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 11px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          text-align: left;
          cursor: pointer;
        }

        .topbar-search-result:hover {
          background: #f7f2ec;
        }

        .topbar-search-result span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: #292929;
        }

        .topbar-search-result small {
          color: #df8239;
          flex-shrink: 0;
        }

        .topbar-no-results {
          margin: 0;
          padding: 12px;
          color: #777;
          font-size: 13px;
        }

        .topbar-notification {
          width: 44px;
          height: 44px;
          border: 1px solid #eee9e2;
          border-radius: 50%;
          background: #fff;
          color: #333;
          font-size: 20px;
          cursor: pointer;
        }

        .topbar-profile {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 5px 12px 5px 6px;
          border: 1px solid #eee9e2;
          border-radius: 25px;
          background: #fff;
          cursor: pointer;
          text-align: left;
        }

        .topbar-profile img,
        .topbar-profile > span:first-child {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 50%;
          object-fit: cover;
          background: #f3e6d8;
          color: #a85d27;
          font-weight: 700;
        }

        .topbar-user-details {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .topbar-user-details strong {
          color: #292929;
          font-size: 12px;
          font-weight: 600;
        }

        .topbar-user-details small {
          color: #888;
          font-size: 11px;
        }

        @media (max-width: 760px) {
          .topbar {
            padding: 12px 16px;
            flex-wrap: wrap;
          }

          .topbar-page-title {
            font-size: 23px;
          }

          .topbar-right {
            flex: 1;
            justify-content: flex-end;
          }

          .topbar-search-wrapper {
            width: min(100%, 240px);
          }
        }

        @media (max-width: 520px) {
          .topbar {
            gap: 12px;
          }

          .topbar-right {
            width: 100%;
          }

          .topbar-search-wrapper {
            flex: 1;
            width: auto;
          }

          .topbar-user-details {
            display: none;
          }
        }
      `}</style>
    </>
  );
}

export default Topbar;
