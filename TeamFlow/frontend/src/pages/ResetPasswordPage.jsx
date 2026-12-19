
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

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("The password reset link is invalid or incomplete.");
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

      setMessage(result.message || "Your password has been reset.");
      setForm({ password: "", confirmPassword: "" });
    } catch (err) {
      setError(err.message || "Unable to reset your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Reset Password</h1>
        <p>Enter your new password below.</p>

        <form className="form-stack" onSubmit={submitForm}>
          <Field
            label="New Password"
            name="password"
            type="password"
            value={form.password}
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

          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !token}
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <Link to="/login" className="auth-link">
          Back to Login
        </Link>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
