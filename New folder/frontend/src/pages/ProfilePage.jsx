
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { getCurrentUser } from "../services/authService";

function ProfilePage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      const result = await getCurrentUser(token);
      setProfile(result.data || {});
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) {
    return <p className="p-4">Loading profile...</p>;
  }

  const details = [
    { label: "FULL NAME", value: profile.name },
    { label: "EMAIL ADDRESS", value: profile.email },
    { label: "PHONE NUMBER", value: profile.phone },
    { label: "DESIGNATION", value: profile.designation },
    { label: "ACCOUNT ROLE", value: profile.role }
  ];

  return (
    <div className="container-fluid py-4 px-3">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-7 col-xl-6">
          <div className="dashboard-panel shadow-lg p-4">
            {error ? (
              <div className="alert alert-danger mb-0">{error}</div>
            ) : (
              <>
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <h5 className="fw-semibold mb-0">My Profile</h5>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => navigate("/edit-profile")}
                    >
                      <i className="bi bi-pencil-square me-1"></i>
                      Edit Profile
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => navigate("/change-password")}
                    >
                      <i className="bi bi-lock me-1"></i>
                      Change Password
                    </button>
                  </div>
                </div>

                <hr className="my-3" />

                <div className="d-flex align-items-center gap-3 py-2">
                  <div className="topbar-avatar flex-shrink-0">
                    {(profile.name || "U").charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h6 className="fw-semibold mb-1">
                      {profile.name || "User"}
                    </h6>

                    <p className="dashboard-muted mb-0">
                      {profile.designation || profile.role || "TeamFlow User"}
                    </p>
                  </div>
                </div>

                <hr className="my-3" />

                <h6 className="fw-semibold mb-3">Profile Details</h6>

                <div className="row g-3 px-2">
                  {details.map((item) => (
                    <div className="col-12 col-md-6" key={item.label}>
                      <div className="py-1">
                        <p className="dashboard-muted mb-1 small">
                          {item.label}
                        </p>

                        <p className="fw-semibold mb-0 text-break">
                          {item.value || "—"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
