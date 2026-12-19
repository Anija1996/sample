
import { useEffect, useState } from "react";
import Field from "../components/common/Field";

function ProfilePage({ user, onUpdateProfile }) {
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    designation: user?.designation || "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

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
    } catch (err) {
      setError(
        err.message || "Unable to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container profile-page">
      <div className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>
            View and update your personal account information.
          </p>
        </div>
      </div>

      <section className="content-section profile-card">
        <div className="profile-header">
          <div className="profile-avatar-large">
            {(user?.name || "U")
              .charAt(0)
              .toUpperCase()}
          </div>

          <div>
            <h2>{user?.name || "User"}</h2>
            <p>{user?.role || "TeamFlow User"}</p>
          </div>
        </div>

        <form
          className="form-stack"
          onSubmit={handleSubmit}
        >
          <div className="form-grid">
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

          <div className="profile-information">
            <div>
              <span>Account Role</span>
              <strong>{user?.role || "—"}</strong>
            </div>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="form-success" role="status">
              {message}
            </p>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ProfilePage;
