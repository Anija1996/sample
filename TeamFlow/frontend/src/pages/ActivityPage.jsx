
import { useMemo, useState } from "react";

import SearchBar from "../components/common/SearchBar";
import EmptyState from "../components/common/EmptyState";
import { formatDateTime } from "../utils/dateUtils";

function getInitial(name) {
  return (name || "U").charAt(0).toUpperCase();
}

function ActivityPage({ activities = [] }) {
  const [search, setSearch] = useState("");

  const sortedActivities = useMemo(() => {
    return [...activities].sort((a, b) => {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return sortedActivities;

    return sortedActivities.filter((activity) => {
      const description = activity.description || "";
      const performer = activity.performedBy?.name || "";
      const project = activity.projectId?.projectName || "";

      return [description, performer, project].some((value) =>
        String(value).toLowerCase().includes(query)
      );
    });
  }, [sortedActivities, search]);

  return (
    <div className="page-container activity-page">
      <div className="page-heading">
        <div>
          <span className="dashboard-eyebrow">WORKSPACE HISTORY</span>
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

      <div className="activity-search">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search descriptions, people or projects..."
        />
      </div>

      {filteredActivities.length === 0 ? (
        <EmptyState
          title="No activity found"
          message="Project activity will appear here when actions are recorded."
        />
      ) : (
        <section className="activity-timeline">
          <div className="activity-timeline-heading">
            <h2>Recent Activity</h2>
            <span>{filteredActivities.length} records</span>
          </div>

          <div className="activity-timeline-list">
            {filteredActivities.map((activity) => {
              const performer = activity.performedBy?.name || "User";
              const project = activity.projectId?.projectName || "Project";

              return (
                <article
                  className="activity-timeline-item"
                  key={activity._id}
                >
                  <div className="activity-timeline-avatar">
                    {getInitial(performer)}
                  </div>

                  <div className="activity-timeline-content">
                    <p>{activity.description || "Activity recorded"}</p>

                    <div className="activity-meta">
                      <span>{performer}</span>
                      <span>{project}</span>
                      <span>{formatDateTime(activity.createdAt)}</span>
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
