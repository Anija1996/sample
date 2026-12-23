
import { useCallback, useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getMyActivities } from "../services/activityLogService";

function ActivityHistoryPage() {
  const { token } = useAuth();

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getMyActivities(token);

      const allActivities = (result.data || []).map((activity) => ({
        ...activity,
        projectName:
          activity.projectId?.projectName || "Deleted project"
      }));

      setActivities(allActivities);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  function formatDate(date) {
    return new Date(date).toLocaleString("en-IN");
  }

  return (
    <div className="container-fluid py-3">
      <div className="mb-4">
        <h3>Activity History</h3>
        <p className="text-muted mb-0">
          View project and task activities.
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <p>Loading activity history...</p>
      ) : activities.length > 0 ? (
        <div className="card p-3">
          {activities.map((activity) => (
            <div
              key={activity._id}
              className="border-bottom py-3"
            >
              <div className="d-flex justify-content-between flex-wrap gap-2">
                <strong>
                  {activity.activityType.replaceAll("_", " ")}
                </strong>

                <small className="text-muted">
                  {formatDate(activity.createdAt)}
                </small>
              </div>

              <p className="mb-1 mt-2">
                {activity.description}
              </p>

              <div className="d-flex justify-content-between flex-wrap gap-2">
                <small className="text-muted">
                  Project: {activity.projectName}
                </small>

                <small className="text-muted">
                  By: {activity.performedBy?.name || "Unknown"}
                </small>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted">
          No activity history available.
        </p>
      )}
    </div>
  );
}

export default ActivityHistoryPage;
