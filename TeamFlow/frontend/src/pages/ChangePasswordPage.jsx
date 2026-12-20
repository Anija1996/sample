
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, ArrowLeft } from "lucide-react";
import Field from "../components/common/Field";

function ChangePasswordPage({ onChangePassword }) {
  const navigate = useNavigate();

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!onChangePassword) {
      setError("Password change is currently unavailable.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setLoading(true);

    try {
      await onChangePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      setMessage("Your password has been changed successfully.");

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.message || "Unable to change password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container change-password-page">
      <div className="page-heading">
        <div>
          <h1>Change Password</h1>
          <p>Update your password to keep your account secure.</p>
        </div>
      </div>

      <section className="content-section change-password-card">
        <div className="change-password-heading">
          <div className="change-password-icon">
            <LockKeyhole size={22} />
          </div>

          <div>
            <h2>Account Security</h2>
            <p>Create a new password for your account.</p>
          </div>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <Field
            label="Current Password"
            name="currentPassword"
            type="password"
            value={passwordForm.currentPassword}
            onChange={handleChange}
            placeholder="Enter your current password"
            required
          />

          <Field
            label="New Password"
            name="newPassword"
            type="password"
            value={passwordForm.newPassword}
            onChange={handleChange}
            placeholder="Enter your new password"
            required
          />

          <Field
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            value={passwordForm.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your new password"
            required
          />

          <p className="change-password-hint">
            Your new password must contain at least 8 characters.
          </p>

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

          <div className="change-password-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/settings")}
              disabled={loading}
            >
              <ArrowLeft size={16} />
              Back to Settings
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Updating..." : "Change Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ChangePasswordPage;
