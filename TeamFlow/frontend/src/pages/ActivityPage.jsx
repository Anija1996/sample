import { useMemo, useState } from "react";

import SearchBar from "../components/common/SearchBar";
import EmptyState from "../components/common/EmptyState";

import { formatDateTime } from "../utils/dateUtils";

function ActivityPage({ activities = [] }) {
  const [search, setSearch] = useState("");

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return activities;

    return activities.filter((activity) => {
      const description = activity.description || "";
      const performer = activity.performedBy?.name || "";
      const project = activity.projectId?.projectName || "";

      return [
        description,
        performer,
        project,
      ].some((value) =>
        value.toLowerCase().includes(query)
      );
    });
  }, [activities, search]);

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Activity</h1>
          <p>
            Review activity recorded across your projects.
          </p>
        </div>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search activity..."
      />

      {filteredActivities.length === 0 ? (
        <EmptyState
          title="No activity found"
          message="Project activity will appear here."
        />
      ) : (
        <div className="activity-list activity-page-list">
          {filteredActivities.map((activity) => (
            <article
              className="activity-item"
              key={activity._id}
            >
              <div className="activity-indicator" />

              <div className="activity-details">
                <p>{activity.description}</p>

                <span>
                  {activity.performedBy?.name || "User"}
                  {" · "}
                  {activity.projectId?.projectName || "Project"}
                  {" · "}
                  {formatDateTime(activity.createdAt)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ActivityPage;