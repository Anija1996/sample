
import { useState } from "react";

import Field from "../components/common/Field";

function ProfilePage({ user, onChangePassword }) {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const submitForm = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!onChangePassword) {
      setError("Password change is currently unavailable.");
      return;
    }

    if (form.newPassword.length < 8) {
      setError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError(
        "New password and confirmation do not match."
      );
      return;
    }

    setLoading(true);

    try {
      await onChangePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      setMessage("Password changed successfully.");

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(
        err.message || "Unable to change password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Profile</h1>
          <p>
            View your account details and change your password.
          </p>
        </div>
      </div>

      <section className="content-section profile-card">
        <h2>Account Information</h2>

        <div className="profile-information">
          <div>
            <span>Name</span>
            <strong>{user?.name || "—"}</strong>
          </div>

          <div>
            <span>Email</span>
            <strong>{user?.email || "—"}</strong>
          </div>

          <div>
            <span>Role</span>
            <strong>{user?.role || "—"}</strong>
          </div>

          <div>
            <span>Designation</span>
            <strong>{user?.designation || "—"}</strong>
          </div>
        </div>
      </section>

      <section className="content-section profile-card">
        <h2>Change Password</h2>

        <form
          className="form-stack"
          onSubmit={submitForm}
        >
          <Field
            label="Current Password"
            name="currentPassword"
            type="password"
            value={form.currentPassword}
            onChange={updateField}
            required
          />

          <Field
            label="New Password"
            name="newPassword"
            type="password"
            value={form.newPassword}
            onChange={updateField}
            required
          />

          <Field
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={updateField}
            required
          />

          {error && (
            <p className="form-error">{error}</p>
          )}

          {message && (
            <p className="form-success">{message}</p>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Updating..." : "Change Password"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default ProfilePage;
