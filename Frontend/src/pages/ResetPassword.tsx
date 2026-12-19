
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "../styles/auth.css";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) {
        setError(updateError.message);
      } else {
        setMessage("Your password has been updated successfully!");

        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page auth-page-simple">
      <section className="auth-shell auth-shell-single">
        <div className="auth-form-panel">

          <Link to="/" className="auth-brand">
            <img
              src="/images/logo/logo.png"
              alt="Virtual STEM Lab logo"
              className="signup-logo"
            />
            <span>
              Virtual <strong>STEM Lab</strong>
              <small>INTERACTIVE LEARNING</small>
            </span>
          </Link>

          <div className="auth-heading">
            <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
            <h1>Create a new <span>password.</span></h1>
            <p>Enter your new password below.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              id="confirm-password"
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            {error && (
              <p className="auth-error" role="alert">{error}</p>
            )}

            {message && (
              <p className="auth-success" role="status">{message}</p>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Password"}
              <span>→</span>
            </button>
          </form>

          <p className="auth-switch">
            <Link to="/login">← Return to login</Link>
          </p>

        </div>
      </section>
    </main>
  );
}
