
import { useEffect, useState } from "react";
import Field from "../components/common/Field";

function ProfilePage({
  user,
  onChangePassword,
  onUpdateProfile,
}) {
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    designation: user?.designation || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    setProfile({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      designation: user?.designation || "",
    });
  }, [user]);

  const updateProfileField = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updatePasswordField = (event) => {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const submitProfile = async (event) => {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");

    if (!onUpdateProfile) {
      setProfileError("Profile update is currently unavailable.");
      return;
    }

    if (!profile.name.trim() || !profile.email.trim()) {
      setProfileError("Name and email are required.");
      return;
    }

    setProfileLoading(true);

    try {
      await onUpdateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        designation: profile.designation.trim(),
      });

      setProfileMessage("Profile updated successfully.");
    } catch (err) {
      setProfileError(
        err.message || "Unable to update profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const submitPassword = async (event) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!onChangePassword) {
      setPasswordError("Password change is currently unavailable.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (
      passwordForm.newPassword !==
      passwordForm.confirmPassword
    ) {
      setPasswordError(
        "New password and confirmation do not match."
      );
      return;
    }

    setPasswordLoading(true);

    try {
      await onChangePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      setPasswordMessage("Password changed successfully.");

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordError(
        err.message || "Unable to change password."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Profile</h1>
          <p>
            Manage your account information and password.
          </p>
        </div>
      </div>

      <section className="content-section profile-card">
        <h2>Edit Profile</h2>

        <form
          className="form-stack"
          onSubmit={submitProfile}
        >
          <div className="form-grid">
            <Field
              label="Full Name"
              name="name"
              value={profile.name}
              onChange={updateProfileField}
              required
            />

            <Field
              label="Email Address"
              name="email"
              type="email"
              value={profile.email}
              onChange={updateProfileField}
              required
            />

            <Field
              label="Phone Number"
              name="phone"
              type="tel"
              value={profile.phone}
              onChange={updateProfileField}
            />

            <Field
              label="Designation"
              name="designation"
              value={profile.designation}
              onChange={updateProfileField}
            />
          </div>

          <div className="profile-information">
            <div>
              <span>Account Role</span>
              <strong>{user?.role || "—"}</strong>
            </div>
          </div>

          {profileError && (
            <p className="form-error" role="alert">
              {profileError}
            </p>
          )}

          {profileMessage && (
            <p className="form-success" role="status">
              {profileMessage}
            </p>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={profileLoading}
            >
              {profileLoading ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </section>

      <section className="content-section profile-card">
        <h2>Change Password</h2>

        <form
          className="form-stack"
          onSubmit={submitPassword}
        >
          <Field
            label="Current Password"
            name="currentPassword"
            type="password"
            value={passwordForm.currentPassword}
            onChange={updatePasswordField}
            required
          />

          <Field
            label="New Password"
            name="newPassword"
            type="password"
            value={passwordForm.newPassword}
            onChange={updatePasswordField}
            required
          />

          <Field
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            value={passwordForm.confirmPassword}
            onChange={updatePasswordField}
            required
          />

          {passwordError && (
            <p className="form-error" role="alert">
              {passwordError}
            </p>
          )}

          {passwordMessage && (
            <p className="form-success" role="status">
              {passwordMessage}
            </p>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={passwordLoading}
            >
              {passwordLoading
                ? "Updating..."
                : "Change Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ProfilePage;
