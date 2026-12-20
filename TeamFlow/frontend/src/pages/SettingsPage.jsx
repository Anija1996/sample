
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, LockKeyhole, Save, X } from "lucide-react";
import Field from "../components/common/Field";

function SettingsPage({ user, onUpdateProfile }) {
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    designation: user?.designation || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setProfile({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      designation: user?.designation || "",
    });
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    setProfile({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      designation: user?.designation || "",
    });
    setEditing(false);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!onUpdateProfile) {
      setError("Profile update is currently unavailable.");
      return;
    }

    if (!profile.name.trim() || !profile.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    setLoading(true);

    try {
      await onUpdateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        designation: profile.designation.trim(),
      });

      setMessage("Profile updated successfully.");
      setEditing(false);
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container settings-page">
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your personal account information.</p>
        </div>
      </div>

      <section className="content-section settings-profile-card">
        <div className="settings-profile-heading">
          <div>
            <h2>Profile Details</h2>
            <p>View and manage your personal information.</p>
          </div>

          <div className="settings-profile-actions">
            <button
              type="button"
              className={`settings-icon-button ${editing ? "active" : ""}`}
              onClick={() => {
                setEditing(true);
                setError("");
                setMessage("");
              }}
              title="Edit Profile"
              aria-label="Edit Profile"
              disabled={editing}
            >
              <Pencil size={18} />
            </button>

            <button
              type="button"
              className="settings-icon-button"
              onClick={() => navigate("/change-password")}
              title="Change Password"
              aria-label="Change Password"
            >
              <LockKeyhole size={18} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {editing ? (
            <div className="form-grid settings-profile-fields">
              <Field
                label="Full Name"
                name="name"
                value={profile.name}
                onChange={handleChange}
                required
              />

              <Field
                label="Email Address"
                name="email"
                type="email"
                value={profile.email}
                onChange={handleChange}
                required
              />

              <Field
                label="Phone Number"
                name="phone"
                type="tel"
                value={profile.phone}
                onChange={handleChange}
              />

              <Field
                label="Designation"
                name="designation"
                value={profile.designation}
                onChange={handleChange}
              />
            </div>
          ) : (
            <div className="settings-profile-details">
              <div>
                <span>Full Name</span>
                <strong>{profile.name || "—"}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{profile.email || "—"}</strong>
              </div>

              <div>
                <span>Phone Number</span>
                <strong>{profile.phone || "—"}</strong>
              </div>

              <div>
                <span>Designation</span>
                <strong>{profile.designation || "—"}</strong>
              </div>

              <div>
                <span>Account Role</span>
                <strong>{user?.role || "—"}</strong>
              </div>
            </div>
          )}

          {error && (
            <p className="form-error" role="alert">{error}</p>
          )}

          {message && (
            <p className="form-success" role="status">{message}</p>
          )}

          {editing && (
            <div className="settings-profile-form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancel}
                disabled={loading}
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                <Save size={16} />
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}

export default SettingsPage;
