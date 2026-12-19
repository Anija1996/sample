
import EmptyState from "../common/EmptyState";
import { formatDateTime } from "../../utils/dateUtils";

function RecentActivity({ activities = [] }) {
  return (
    <section className="dashboard-section">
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
            <div
              className="activity-item"
              key={activity._id}
            >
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
