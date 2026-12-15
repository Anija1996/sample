import React from "react";

export default function AuthModal({
  mode,
  form,
  busy,
  onChange,
  onModeChange,
  onSubmit,
  onClose,
}) {
  const isLogin = mode === "login";

  function updateField(event) {
    onChange((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close dialog"
        >
          ×
        </button>
        <span className="brand-mark modal-brand">C</span>
        <div className="eyebrow">
          <span /> YOUR CLASSROOM
        </div>
        <h2 id="auth-title">
          {isLogin ? "Welcome back" : "Create your account"}
        </h2>
        <p className="modal-subtitle">
          {isLogin
            ? "Log in to manage your student workspace."
            : "Get started with your student workspace."}
        </p>

        <form className="stack-form" onSubmit={onSubmit}>
          {!isLogin && (
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={updateField}
                required
                minLength={2}
                autoComplete="name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              required
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              required
              minLength={isLogin ? undefined : 8}
              autoComplete={isLogin ? "current-password" : "new-password"}
            />
          </label>
          <button
            className="button button-primary form-submit"
            type="submit"
            disabled={busy}
          >
            {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? "New to Classroom?" : "Already have an account?"}
          <button onClick={() => onModeChange(isLogin ? "signup" : "login")}>
            {isLogin ? "Create an account" : "Log in"}
          </button>
        </p>
      </section>
    </div>
  );
}
