import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginUser } from "../../services/authService";
import "../../assets/styles/forms.css";

const initialForm = {
  email: "",
  password: "",
};

function validateForm(form) {
  const errors = {};
  const email = form.email.trim();

  if (!email) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!form.password) {
    errors.password = "Password is required.";
  }

  return errors;
}

function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentErrors = validateForm(form);
  const isFormValid = Object.keys(currentErrors).length === 0;

  function handleChange(event) {
    const { name, value } = event.target;

    const updatedForm = {
      ...form,
      [name]: value,
    };

    setForm(updatedForm);
    setErrors(validateForm(updatedForm));
    setServerError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateForm(form);

    setErrors(validationErrors);
    setServerError("");

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const loginData = await loginUser(
        form.email.trim(),
        form.password,
      );

      onLoginSuccess(loginData);

      setForm(initialForm);
      setErrors({});

      navigate("/products", { replace: true });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Login failed.";

      setServerError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetForm() {
    setForm(initialForm);
    setErrors({});
    setServerError("");
  }

  return (
    <section className="auth-page">
      <div className="form-card">
        <p className="eyebrow">Welcome back</p>

        <h1>Login</h1>

        <p className="form-introduction">
          Sign in to manage your cart and view your orders.
        </p>

        <p className="form-switch">
          Don&apos;t have an account?{" "}
          <Link to="/register">Register</Link>
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>

            <input
              id="login-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
            />

            {errors.email && (
              <p className="form-error">{errors.email}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>

            <input
              id="login-password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
            />

            {errors.password && (
              <p className="form-error">{errors.password}</p>
            )}
          </div>

          <div className="form-actions">
            <button
              className="primary-button"
              type="submit"
              disabled={!isFormValid || isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </button>

            <button
              className="secondary-button"
              type="button"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              Reset
            </button>
          </div>

          {serverError && (
            <p className="form-error">{serverError}</p>
          )}
        </form>
      </div>
    </section>
  );
}

export default LoginPage;