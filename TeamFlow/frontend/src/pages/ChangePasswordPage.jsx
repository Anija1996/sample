
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, ArrowLeft, Check, X } from "lucide-react";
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

  const passwordChecks = useMemo(() => {
    const password = passwordForm.newPassword;

    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };
  }, [passwordForm.newPassword]);

  const passedChecks = Object.values(passwordChecks).filter(Boolean).length;
  const isStrongPassword = passedChecks === 5;

  const strengthLabel = (() => {
    if (!passwordForm.newPassword) return "Not entered";
    if (passedChecks <= 2) return "Weak";
    if (passedChecks === 3) return "Fair";
    if (passedChecks === 4) return "Good";
    return "Strong";
  })();

  const handleChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!onChangePassword) {
      setError("Password change is currently unavailable.");
      return;
    }

    if (!passwordForm.currentPassword) {
      setError("Please enter your current password.");
      return;
    }

    if (!isStrongPassword) {
      setError("Please satisfy all password strength requirements.");
      return;
    }

    if (
      passwordForm.newPassword !== passwordForm.confirmPassword
    ) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (
      passwordForm.currentPassword === passwordForm.newPassword
    ) {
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

  const strengthColor =
    passedChecks <= 2
      ? "weak"
      : passedChecks === 3
        ? "fair"
        : passedChecks === 4
          ? "good"
          : "strong";

  const requirements = [
    { key: "length", label: "At least 8 characters" },
    { key: "uppercase", label: "One uppercase letter (A–Z)" },
    { key: "lowercase", label: "One lowercase letter (a–z)" },
    { key: "number", label: "One number (0–9)" },
    { key: "special", label: "One special character (!@#$ etc.)" },
  ];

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
            <p>Create a strong new password for your account.</p>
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
            autoComplete="current-password"
            required
          />

          <Field
            label="New Password"
            name="newPassword"
            type="password"
            value={passwordForm.newPassword}
            onChange={handleChange}
            placeholder="Enter your new password"
            autoComplete="new-password"
            required
          />

          {passwordForm.newPassword && (
            <div className="password-strength-panel">
              <div className="password-strength-heading">
                <span>Password Strength</span>
                <strong className={`strength-label ${strengthColor}`}>
                  {strengthLabel}
                </strong>
              </div>

              <div className="password-strength-meter">
                {[1, 2, 3, 4, 5].map((step) => (
                  <span
                    key={step}
                    className={
                      step <= passedChecks
                        ? `strength-segment ${strengthColor}`
                        : "strength-segment"
                    }
                  />
                ))}
              </div>

              <div className="password-requirements">
                {requirements.map((requirement) => {
                  const passed = passwordChecks[requirement.key];

                  return (
                    <div
                      key={requirement.key}
                      className={passed ? "requirement-passed" : ""}
                    >
                      {passed ? (
                        <Check size={15} />
                      ) : (
                        <X size={15} />
                      )}
                      <span>{requirement.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <Field
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            value={passwordForm.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            required
          />

          {passwordForm.confirmPassword && (
            <p
              className={
                passwordForm.newPassword === passwordForm.confirmPassword
                  ? "password-match-success"
                  : "password-match-error"
              }
            >
              {passwordForm.newPassword === passwordForm.confirmPassword
                ? "Passwords match."
                : "Passwords do not match."}
            </p>
          )}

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
              onClick={() => navigate("/profile")}
              disabled={loading}
            >
              <ArrowLeft size={16} />
              Back to Profile
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                loading ||
                !isStrongPassword ||
                !passwordForm.currentPassword ||
                passwordForm.newPassword !== passwordForm.confirmPassword ||
                !passwordForm.confirmPassword
              }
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
