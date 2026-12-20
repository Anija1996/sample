
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Field from "../components/common/Field";
import { resetPassword } from "../services/authService";

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [form, setForm] = useState({
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError(
        "This password reset link is invalid or incomplete. Please request a new link."
      );
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await resetPassword({
        token,
        password: form.password,
      });

      setMessage(
        result?.message || "Your password has been reset successfully."
      );

      setForm({
        password: "",
        confirmPassword: "",
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err.message ||
          "Unable to reset your password. The link may have expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page login-page teamflow-login">
      <div className="auth-decoration">
        <div className="auth-decoration-content">
          <Link to="/" className="login-brand">
            <span className="login-brand-icon">T</span>
            <span>TeamFlow</span>
          </Link>

          <span className="login-eyebrow">
            YOUR WORKSPACE. YOUR TEAM. YOUR PROGRESS.
          </span>

          <h1>
            Work better.
            <br />
            Achieve <span>together.</span>
          </h1>

          <p className="login-description">
            Bring your projects, people and tasks together
            in one organized workspace. Stay focused,
            stay connected, and move every project forward.
          </p>

          <div className="auth-feature-list">
            <div>
              <span>✓</span>
              <p>Manage projects with clarity</p>
            </div>

            <div>
              <span>✓</span>
              <p>Stay on top of every task</p>
            </div>

            <div>
              <span>✓</span>
              <p>Keep your team aligned</p>
            </div>
          </div>

          <div className="login-decoration-footer">
            Organize better. Achieve more.
          </div>
        </div>
      </div>

      <div className="auth-form-area">
        <div className="auth-card login-card">
          <div className="auth-brand">
            <span className="auth-eyebrow">
              TEAMFLOW WORKSPACE
            </span>

            <h2>
              {success ? "Password Updated" : "Reset Password"}
            </h2>

            <p>
              {success
                ? "Your password has been changed successfully."
                : "Create a new password to securely access your workspace."}
            </p>
          </div>

          {success ? (
            <>
              <p className="form-success" role="status">
                {message}
              </p>

              <Link
                to="/login"
                className="btn btn-primary login-submit"
              >
                Go to Login
                <span>→</span>
              </Link>
            </>
          ) : (
            <>
              {!token && (
                <p className="form-error" role="alert">
                  This reset link is invalid or incomplete.
                  Please request a new reset link.
                </p>
              )}

              <form className="form-stack" onSubmit={submitForm}>
                <Field
                  label="New Password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={updateField}
                  placeholder="Enter your new password"
                  required
                  disabled={!token || loading}
                />

                <Field
                  label="Confirm New Password"
                  name="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={updateField}
                  placeholder="Re-enter your new password"
                  required
                  disabled={!token || loading}
                />

                <p className="auth-password-hint">
                  Your password must contain at least 8 characters.
                </p>

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary login-submit"
                  disabled={loading || !token}
                >
                  {loading ? "Resetting..." : "Update Password"}
                  {!loading && <span>→</span>}
                </button>
              </form>

              <div className="auth-footer">
                <Link to="/forgot-password" className="auth-link">
                  Request a New Reset Link
                </Link>
              </div>
            </>
          )}

          <div className="auth-footer">
            <Link to="/login" className="auth-link">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
