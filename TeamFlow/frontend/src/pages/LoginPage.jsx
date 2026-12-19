
import { Link } from "react-router-dom";

import Field from "../components/common/Field";
import { useLogin } from "../hooks/useLogin";

function LoginPage() {
  const {
    form,
    updateField,
    handleLogin,
    loading,
    error,
  } = useLogin();

  return (
    <div className="auth-page login-page">
      <div className="auth-decoration">
        <div className="auth-decoration-content">
          <div className="auth-logo-mark">✦</div>

          <h1>TeamFlow</h1>

          <p>
            Bring your projects, people and tasks together
            in one organized workspace.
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
        </div>
      </div>

      <div className="auth-form-area">
        <div className="auth-card login-card">
          <div className="auth-brand">
            <span className="auth-eyebrow">
              TEAMFLOW WORKSPACE
            </span>

            <h2>Welcome</h2>

            <p>
              Sign in to continue to your workspace.
            </p>
          </div>

          <form
            className="form-stack"
            onSubmit={handleLogin}
          >
            <Field
              label="Role"
              name="role"
              type="select"
              value={form.role}
              onChange={updateField}
              options={[
                "Admin",
                "Project Manager",
                "Team Member",
              ]}
              required
            />

            <Field
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder="Enter your email"
              required
            />

            <Field
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              placeholder="Enter your password"
              required
            />

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="auth-footer">
            <Link
              to="/forgot-password"
              className="auth-link"
            >
              Forgot Password?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
