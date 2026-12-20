
import { useEffect, useState } from "react";
import { Pencil, LockKeyhole, Save, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Field from "../components/common/Field";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function ProfilePage({ user, onUpdateProfile }) {
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    designation: user?.designation || "",
  });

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

    const updatedValue =
      name === "phone"
        ? value.replace(/\D/g, "").slice(0, 10)
        : value;

    setProfile((previous) => ({
      ...previous,
      [name]: updatedValue,
    }));

    setError("");
    setMessage("");
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const name = profile.name.trim();
    const email = profile.email.trim().toLowerCase();
    const phone = profile.phone.trim();

    if (!name || !email) {
      setError("Name and email are required.");
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (!onUpdateProfile) {
      setError("Profile update is currently unavailable.");
      return;
    }

    setLoading(true);

    try {
      await onUpdateProfile({
        name,
        email,
        phone,
        designation: profile.designation.trim(),
      });

      setEditing(false);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setLoading(false);
    }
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

  const profileFields = [
    { label: "Full Name", name: "name" },
    { label: "Email Address", name: "email" },
    { label: "Phone Number", name: "phone" },
    { label: "Designation", name: "designation" },
  ];

  return (
    <div className="page-container profile-page">
      <div className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>View and manage your personal account information.</p>
        </div>
      </div>

      <section className="content-section profile-card">
        <div className="profile-header">
          <div className="profile-avatar-large">
            {user?.profileImage ? (
              <img src={user.profileImage} alt="Profile" />
            ) : (
              (user?.name || "U").charAt(0).toUpperCase()
            )}
          </div>

          <div className="profile-user-info">
            <h2>{user?.name || "User"}</h2>
            <p>{user?.designation || user?.role || "TeamFlow User"}</p>
          </div>

          <div className="profile-header-actions">
            <button
              type="button"
              className="settings-icon-button profile-action-button"
              onClick={() => {
                setEditing(true);
                setError("");
                setMessage("");
              }}
              disabled={editing}
            >
              <Pencil size={17} />
              <span>Edit Profile</span>
            </button>

            <button
              type="button"
              className="settings-icon-button profile-action-button"
              onClick={() => navigate("/change-password")}
            >
              <LockKeyhole size={17} />
              <span>Change Password</span>
            </button>
          </div>
        </div>

        <div className="profile-details-heading">
          <h3>Profile Details</h3>
          <p>Your personal information and account details.</p>
        </div>

        <form onSubmit={handleSave}>
          <div className="profile-details-grid">
            {profileFields.map((field) => (
              <div className="profile-detail-item" key={field.name}>
                <label htmlFor={`profile-${field.name}`}>
                  {field.label}
                </label>

                {editing ? (
                  <Field
                    name={field.name}
                    type={
                      field.name === "email"
                        ? "email"
                        : field.name === "phone"
                          ? "tel"
                          : "text"
                    }
                    value={profile[field.name]}
                    onChange={handleChange}
                    placeholder={
                      field.name === "phone"
                        ? "Enter 10-digit phone number"
                        : `Enter ${field.label.toLowerCase()}`
                    }
                    required={
                      ["name", "email", "phone"].includes(field.name)
                    }
                    maxLength={
                      field.name === "phone" ? 10 : undefined
                    }
                    inputMode={
                      field.name === "phone" ? "numeric" : undefined
                    }
                    autoComplete={
                      field.name === "email"
                        ? "email"
                        : field.name === "phone"
                          ? "tel"
                          : "off"
                    }
                  />
                ) : (
                  <strong>{profile[field.name] || "—"}</strong>
                )}

                {editing && field.name === "phone" && (
                  <small className="profile-field-hint">
                    {profile.phone.length}/10 digits
                  </small>
                )}
              </div>
            ))}

            <div className="profile-detail-item">
              <label>Account Role</label>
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

          {editing && (
            <div className="profile-edit-actions">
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

export default ProfilePage;
