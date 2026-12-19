
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth";
import { loginUser } from "../services/authService";
import { validateLoginForm } from "../utils/validators";

export function useLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    role: "Team Member",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    const validationError = validateLoginForm(form);

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const result = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });

      if (!result?.token || !result?.data) {
        throw new Error("The server returned an invalid login response.");
      }

      if (result.data.role !== form.role) {
        throw new Error("The selected role does not match this account.");
      }

      login({
        token: result.token,
        user: result.data,
      });

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    updateField,
    handleLogin,
    loading,
    error,
  };
}
