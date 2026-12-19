import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "../styles/auth.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage(""); setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (resetError) setError(resetError.message);
    else setMessage("If an account exists for that email, a password reset link will be sent.");
  }

  return (
    <main className="auth-page auth-page-simple">
      <section className="auth-shell auth-shell-single">
        <div className="auth-form-panel">
          <Link to="/" className="auth-brand"><span className="">

            <img src="/images/logo/logo.png"
              alt="Virtual STEM Lab logo"
              className="signup-logo" />

          </span><span>Virtual <strong>STEM Lab</strong><small>INTERACTIVE LEARNING</small></span></Link>
          <div className="auth-heading"><span className="auth-eyebrow">ACCOUNT RECOVERY</span><h1>Reset your <span>password.</span></h1><p>Enter the email address associated with your account.</p></div>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="reset-email">Email address</label>
            <input id="reset-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            {error && <p className="auth-error" role="alert">{error}</p>}
            {message && <p className="auth-success" role="status">{message}</p>}
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Sending…" : "Send reset link"}<span>→</span></button>
          </form>
          <p className="auth-switch"><Link to="/login">← Return to login</Link></p>
        </div>
      </section>
    </main>
  );
}
