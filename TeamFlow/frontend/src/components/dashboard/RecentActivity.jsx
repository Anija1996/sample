
import EmptyState from "../common/EmptyState";
import { formatDateTime } from "../../utils/dateUtils";

function RecentActivity({ activities = [] }) {
  return (
    <section className="dashboard-section recent-activity-section">
      <style>{`
        .recent-activity-section {
          min-width: 0;
        }
        .recent-activity-section .activity-item {
          min-width: 0;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .recent-activity-section .activity-details {
          min-width: 0;
        }
        .recent-activity-section .activity-details p {
          overflow-wrap: anywhere;
          line-height: 1.5;
        }
        .recent-activity-section .activity-details span {
          display: block;
          overflow-wrap: anywhere;
        }
        .recent-activity-section .activity-indicator {
          flex-shrink: 0;
        }
        @media (max-width: 600px) {
          .recent-activity-section .activity-item {
            gap: 10px;
            padding: 12px 0;
          }
        }
      `}</style>

      <div className="section-heading">
        <h2>Recent Activity</h2>
      </div>

      {activities.length === 0 ? (
        <EmptyState
          title="No recent activity"
          message="Workspace activity will appear here."
        />
      ) : (
        <div className="activity-list">
          {activities.map((activity) => (
            <div className="activity-item" key={activity._id}>
              <div className="activity-indicator" />
              <div className="activity-details">
                <p>{activity.description}</p>
                <span>
                  {activity.performedBy?.name || "User"} ·{" "}
                  {formatDateTime(activity.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecentActivity;
