
import { useMemo, useState } from "react";

import SearchBar from "../components/common/SearchBar";
import EmptyState from "../components/common/EmptyState";
import { formatDateTime } from "../utils/dateUtils";

function getInitial(name) {
  return (name || "U").charAt(0).toUpperCase();
}

function ActivityPage({ activities = [] }) {
  const [search, setSearch] = useState("");

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return activities;

    return activities.filter((activity) => {
      const description = activity.description || "";
      const performer = activity.performedBy?.name || "";
      const project = activity.projectId?.projectName || "";

      return [description, performer, project].some((value) =>
        String(value).toLowerCase().includes(query)
      );
    });
  }, [activities, search]);

  return (
    <div className="page-container activity-page">
      <style>{`
        @media (max-width: 600px) {
          .activity-page {
            min-width: 0;
          }

          .activity-page .page-heading h1 {
            font-size: 27px;
          }

          .activity-page .activity-summary {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .activity-page .activity-summary > div {
            min-width: 0;
            padding: 14px;
          }

          .activity-page .activity-summary strong {
            font-size: 22px;
          }

          .activity-page .activity-search {
            width: 100%;
          }

          .activity-page .activity-timeline-item {
            gap: 10px;
            padding: 14px 0;
          }

          .activity-page .activity-timeline-avatar {
            flex-shrink: 0;
          }

          .activity-page .activity-timeline-content {
            min-width: 0;
          }

          .activity-page .activity-timeline-content p {
            overflow-wrap: anywhere;
            line-height: 1.5;
          }

          .activity-page .activity-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 6px 10px;
          }
        }

        @media (max-width: 360px) {
          .activity-page .activity-summary {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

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
                    <p>{activity.description}</p>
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
