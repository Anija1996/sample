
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
        "The password reset link is invalid or incomplete. Please request a new reset link."
      );
      return;
    }

    if (form.password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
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
        err.message || "Unable to reset your password. The link may have expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <h1>Reset Password</h1>
          <p>
            {success
              ? "Your account password has been updated."
              : "Enter your new password below."}
          </p>
        </div>

        {success ? (
          <>
            <p className="form-success" role="status">
              {message}
            </p>

            <Link
              to="/login"
              className="btn btn-primary"
            >
              Go to Login
            </Link>
          </>
        ) : (
          <>
            <form
              className="form-stack"
              onSubmit={submitForm}
            >
              <Field
                label="New Password"
                name="password"
                type="password"
                value={form.password}
                onChange={updateField}
                required
                disabled={!token || loading}
              />

              <Field
                label="Confirm New Password"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={updateField}
                required
                disabled={!token || loading}
              />

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || !token}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>

            <Link to="/forgot-password" className="auth-link">
              Request a New Reset Link
            </Link>
          </>
        )}

        <Link to="/login" className="auth-link">
          Back to Login
        </Link>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
