import { useState } from "react";
import { Link } from "react-router-dom";

import { registerUser } from "../../services/authService";
import "../../assets/styles/forms.css";

const initialForm = {
  name: "",
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function validateForm(form) {
  const errors = {};
  const name = form.name.trim();
  const username = form.username.trim();
  const email = form.email.trim();

  if (!name) {
    errors.name = "Name is required.";
  } else if (!/^[A-Za-z ]+$/.test(name)) {
    errors.name = "Name can contain letters and spaces only.";
  } else if (name.length < 6) {
    errors.name = "Name must be at least 6 characters.";
  }

  if (!username) {
    errors.username = "Username is required.";
  } else if (username.length < 3 || username.length > 50) {
    errors.username = "Username must contain 3 to 50 characters.";
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!form.password) {
    errors.password = "Password is required.";
  } else if (form.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (
    !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/.test(
      form.password,
    )
  ) {
    errors.password =
      "Use uppercase, lowercase, number, and special character.";
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (form.confirmPassword !== form.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

function RegisterPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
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
    setSuccessMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateForm(form);
    setErrors(validationErrors);
    setServerError("");
    setSuccessMessage("");

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      await registerUser({
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      setSuccessMessage(
        "Registration successful. You can now log in.",
      );
      setForm(initialForm);
      setErrors({});
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Registration failed.";

      setServerError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetForm() {
    setForm(initialForm);
    setErrors({});
    setServerError("");
    setSuccessMessage("");
  }

  return (
    <section className="auth-page">
      <div className="form-card">
        <p className="eyebrow">Create an account</p>

        <h1>Register</h1>

        <p className="form-introduction">
          Create your shopping account to start shopping online.
        </p>

        <p className="form-switch">
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name">Name</label>

            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your name"
            />

            {errors.name && (
              <p className="form-error">{errors.name}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="username">Username</label>

            <input
              id="username"
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              placeholder="Choose a username"
            />

            {errors.username && (
              <p className="form-error">{errors.username}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>

            <input
              id="email"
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
            <label htmlFor="password">Password</label>

            <input
              id="password"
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

          <div className="form-group">
            <label htmlFor="confirmPassword">
              Confirm password
            </label>

            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
            />

            {errors.confirmPassword && (
              <p className="form-error">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <div className="form-actions">
            <button
              className="primary-button"
              type="submit"
              disabled={!isFormValid || isSubmitting}
            >
              {isSubmitting ? "Registering..." : "Register"}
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

          {successMessage && (
            <p className="form-success">{successMessage}</p>
          )}
        </form>
      </div>
    </section>
  );
}

export default RegisterPage;