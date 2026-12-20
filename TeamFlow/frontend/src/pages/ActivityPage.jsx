
import { useMemo, useState } from "react";

import SearchBar from "../components/common/SearchBar";
import EmptyState from "../components/common/EmptyState";
import { formatDateTime } from "../utils/dateUtils";

function getInitial(name) {
  return (name || "U").charAt(0).toUpperCase();
}

function getProjectId(activity) {
  const project = activity.projectId;

  if (!project) return "";

  return typeof project === "object"
    ? project._id || ""
    : project;
}

function getProjectName(activity) {
  const project = activity.projectId;

  if (!project) return "Project";

  return typeof project === "object"
    ? project.projectName || "Project"
    : "Project";
}

function getDateStart(date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function ActivityPage({ activities = [] }) {
  const [search, setSearch] = useState("");
  const [activityType, setActivityType] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");

  const sortedActivities = useMemo(() => {
    return [...activities].sort((a, b) => {
      return (
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
      );
    });
  }, [activities]);

  const activityTypes = useMemo(() => {
    return [
      ...new Set(
        activities
          .map((activity) => activity.activityType)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [activities]);

  const projects = useMemo(() => {
    const projectMap = new Map();

    activities.forEach((activity) => {
      const id = getProjectId(activity);
      const name = getProjectName(activity);

      if (id && name !== "Project") {
        projectMap.set(id, name);
      }
    });

    return Array.from(projectMap, ([id, name]) => ({
      id,
      name,
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();

    const today = getDateStart(new Date());
    const dateLimit = new Date(today);

    if (dateFilter === "Today") {
      dateLimit.setDate(today.getDate());
    } else if (dateFilter === "Last 7 Days") {
      dateLimit.setDate(today.getDate() - 6);
    } else if (dateFilter === "Last 30 Days") {
      dateLimit.setDate(today.getDate() - 29);
    }

    return sortedActivities.filter((activity) => {
      const description = activity.description || "";
      const performer = activity.performedBy?.name || "";
      const project = getProjectName(activity);
      const type = activity.activityType || "";

      const matchesSearch =
        !query ||
        [description, performer, project, type].some((value) =>
          String(value).toLowerCase().includes(query)
        );

      const matchesType =
        activityType === "All" ||
        type === activityType;

      const matchesProject =
        projectFilter === "All" ||
        getProjectId(activity) === projectFilter;

      let matchesDate = true;

      if (dateFilter !== "All") {
        const activityDate = new Date(activity.createdAt || 0);

        matchesDate =
          !Number.isNaN(activityDate.getTime()) &&
          activityDate >= dateLimit &&
          activityDate <= new Date();
      }

      return (
        matchesSearch &&
        matchesType &&
        matchesProject &&
        matchesDate
      );
    });
  }, [
    sortedActivities,
    search,
    activityType,
    projectFilter,
    dateFilter,
  ]);

  const hasActiveFilters =
    search.trim() !== "" ||
    activityType !== "All" ||
    projectFilter !== "All" ||
    dateFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setActivityType("All");
    setProjectFilter("All");
    setDateFilter("All");
  };

  return (
    <div className="page-container activity-page">
      <div className="page-heading">
        <div>
          <span className="dashboard-eyebrow">
            WORKSPACE HISTORY
          </span>
          <h1>Activity</h1>
          <p>
            Review actions and updates recorded across your projects.
          </p>
        </div>
      </div>

      <div className="activity-summary">
        <div>
          <span>Total Activities</span>
          <strong>{activities.length}</strong>
        </div>

        <div>
          <span>Matching Activities</span>
          <strong>{filteredActivities.length}</strong>
        </div>
      </div>

      <div className="activity-filters">
        <div className="activity-filter-search">
          <label>Search Activities</label>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search descriptions, people or projects..."
          />
        </div>

        <div className="activity-filter-field">
          <label htmlFor="activity-type-filter">
            Activity Type
          </label>
          <select
            id="activity-type-filter"
            className="form-select"
            value={activityType}
            onChange={(event) =>
              setActivityType(event.target.value)
            }
          >
            <option value="All">All Activities</option>

            {activityTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="activity-filter-field">
          <label htmlFor="activity-project-filter">
            Project
          </label>
          <select
            id="activity-project-filter"
            className="form-select"
            value={projectFilter}
            onChange={(event) =>
              setProjectFilter(event.target.value)
            }
          >
            <option value="All">All Projects</option>

            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="activity-filter-field">
          <label htmlFor="activity-date-filter">
            Date
          </label>
          <select
            id="activity-date-filter"
            className="form-select"
            value={dateFilter}
            onChange={(event) =>
              setDateFilter(event.target.value)
            }
          >
            <option value="All">All Time</option>
            <option value="Today">Today</option>
            <option value="Last 7 Days">Last 7 Days</option>
            <option value="Last 30 Days">Last 30 Days</option>
          </select>
        </div>

        <button
          type="button"
          className="activity-clear-filters"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
        >
          Clear Filters
        </button>
      </div>

      {filteredActivities.length === 0 ? (
        <EmptyState
          title="No activity found"
          message={
            hasActiveFilters
              ? "No activities match your current search and filters. Try changing or clearing them."
              : "Project activity will appear here when actions are recorded."
          }
        />
      ) : (
        <section className="activity-timeline">
          <div className="activity-timeline-heading">
            <h2>Recent Activity</h2>
            <span>
              {filteredActivities.length} records
            </span>
          </div>

          <div className="activity-timeline-list">
            {filteredActivities.map((activity) => {
              const performer =
                activity.performedBy?.name || "User";

              const project = getProjectName(activity);

              return (
                <article
                  className="activity-timeline-item"
                  key={activity._id}
                >
                  <div className="activity-timeline-avatar">
                    {getInitial(performer)}
                  </div>

                  <div className="activity-timeline-content">
                    <p>
                      {activity.description || "Activity recorded"}
                    </p>

                    <div className="activity-meta">
                      <span>{performer}</span>
                      <span>{project}</span>
                      <span>
                        {formatDateTime(activity.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="activity-timeline-dot" />
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default ActivityPage;
