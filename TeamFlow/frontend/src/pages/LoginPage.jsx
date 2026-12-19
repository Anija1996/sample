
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
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <h1>TeamFlow</h1>
          <p>Sign in to your workspace.</p>
        </div>

        <form className="form-stack" onSubmit={handleLogin}>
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

          {error && <p className="form-error">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <Link to="/forgot-password" className="auth-link">
          Forgot Password?
        </Link>
      </div>
    </div>
  );
}

export default LoginPage;
