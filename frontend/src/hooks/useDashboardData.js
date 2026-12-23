
import { useCallback, useEffect, useState } from "react";
import { getDashboardData } from "../services/dashboardService";

export default function useDashboardData(token) {
  const [dashboard, setDashboard] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getDashboardData(token);
      setDashboard(result.data || {});
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return {
    dashboard,
    loading,
    error,
    loadDashboard
  };
}
