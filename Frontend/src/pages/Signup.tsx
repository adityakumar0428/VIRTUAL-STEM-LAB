
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faEnvelope,
  faLock,
  faEye,
  faEyeSlash,
  faFlask,
  faLayerGroup,
  faChartColumn,
} from "@fortawesome/free-solid-svg-icons";
import { FcGoogle } from "react-icons/fc";
import { supabase } from "../lib/supabase";

export default function Signup() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("student");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Password must contain at least one letter and one number.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: signUpError } =
        await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: {
              full_name: fullName.trim(),
              requested_role: role,
            },
          },
        });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        navigate("/dashboard", { replace: true });
      } else {
        setMessage(
          "Account created! Please check your email and verify your account before logging in."
        );
      }
    } catch {
      setError("Unable to create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setError("");
    setGoogleLoading(true);

    try {
      const { error: oauthError } =
        await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/dashboard`,
          },
        });

      if (oauthError) {
        setError(oauthError.message);
        setGoogleLoading(false);
      }
    } catch {
      setError("Unable to connect with Google. Please try again.");
      setGoogleLoading(false);
    }
  }

  return (
    <main className="stem-login-page stem-signup-page">
      <div className="stem-background-glow glow-one" />
      <div className="stem-background-glow glow-two" />
      <div className="stem-background-glow glow-three" />

      <section className="stem-login-shell stem-signup-shell">

        {/* LEFT PROMOTIONAL PANEL */}

        <aside className="stem-promo-panel">
          <Link to="/" className="stem-brand">
            <img
              src="/images/logo/logo.png"
              alt="Virtual STEM Lab logo"
            />

            <span>
              Virtual <strong>STEM Lab</strong>
              <small>INTERACTIVE LEARNING</small>
            </span>
          </Link>

          <div className="stem-promo-content">
            <span className="stem-welcome-badge">
              Join the Lab ✨
            </span>

            <h2>
              Create Your
              <br />
              <span>STEM</span> Lab Account
            </h2>

            <p className="stem-promo-description">
              Join a hands-on learning space for STEM exploration.
              Discover, experiment, and build your knowledge.
            </p>

            <div className="stem-feature-list">
              <div className="stem-feature">
                <span className="stem-feature-icon">
                  <FontAwesomeIcon icon={faFlask} />
                </span>
                <span>Run Virtual Experiments</span>
              </div>

              <div className="stem-feature">
                <span className="stem-feature-icon">
                  <FontAwesomeIcon icon={faLayerGroup} />
                </span>
                <span>Learn at Your Own Pace</span>
              </div>

              <div className="stem-feature">
                <span className="stem-feature-icon">
                  <FontAwesomeIcon icon={faChartColumn} />
                </span>
                <span>Build Real STEM Understanding</span>
              </div>
            </div>

            {/* DECORATIVE STEM ARTWORK */}

            <div className="stem-artwork" aria-hidden="true">
              <div className="art-atom">⚛</div>
              <div className="art-dna">〰</div>

              <div className="art-microscope">
                <div className="microscope-top" />
                <div className="microscope-body" />
                <div className="microscope-base" />
              </div>

              <div className="art-flask">
                <div className="flask-neck" />
                <div className="flask-liquid" />
              </div>

              <div className="art-books">
                <div>SCIENCE</div>
                <div>ENGINEERING</div>
                <div>MATHEMATICS</div>
              </div>

              <div className="art-laptop">
                <div className="laptop-screen">
                  <span>⚛</span>
                  <small>VIRTUAL LAB</small>
                </div>
                <div className="laptop-base" />
              </div>

              <div className="art-molecule">
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>

          <div className="stem-promo-footer">
            VIRTUAL STEM LAB <span>·</span> LEARN BY DOING
          </div>
        </aside>

        {/* RIGHT SIGNUP FORM */}

        <section className="stem-form-panel stem-signup-form-panel">

          <div className="stem-mobile-brand">
            <img src="/images/logo/logo.png" alt="Virtual STEM Lab" />
            <strong>Virtual STEM Lab</strong>
          </div>

          <div className="stem-form-heading">
            <span>GET STARTED</span>

            <h1>
              Sign <strong>Up</strong>
            </h1>

            <p>Create an account to start exploring.</p>
          </div>

          <form className="stem-login-form stem-signup-form" onSubmit={handleSubmit}>

            {/* FULL NAME */}

            <label htmlFor="signup-name">Full Name</label>

            <div className="stem-input-wrapper">
              <FontAwesomeIcon
                icon={faUser}
                className="stem-input-icon"
              />

              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
              />
            </div>

            {/* EMAIL */}

            <label htmlFor="signup-email">Email Address</label>

            <div className="stem-input-wrapper">
              <FontAwesomeIcon
                icon={faEnvelope}
                className="stem-input-icon"
              />

              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            {/* ROLE */}

            <label htmlFor="signup-role">I am a</label>

            <div className="stem-input-wrapper stem-select-wrapper">
              <FontAwesomeIcon
                icon={faUser}
                className="stem-input-icon"
              />

              <select
                id="signup-role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher (request)</option>
              </select>
            </div>

            {/* PASSWORD */}

            <label htmlFor="signup-password">Password</label>

            <div className="stem-input-wrapper">
              <FontAwesomeIcon
                icon={faLock}
                className="stem-input-icon"
              />

              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                placeholder="Create a password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <button
                type="button"
                className="stem-password-toggle"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <FontAwesomeIcon
                  icon={showPassword ? faEyeSlash : faEye}
                />
              </button>
            </div>

            <div className="stem-password-hint">
              <span>✓ At least 8 characters</span>
              <span>✓ One number</span>
              <span>✓ One letter</span>
            </div>

            {/* CONFIRM PASSWORD */}

            <label htmlFor="signup-confirm">Confirm Password</label>

            <div className="stem-input-wrapper">
              <FontAwesomeIcon
                icon={faLock}
                className="stem-input-icon"
              />

              <input
                id="signup-confirm"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />

              <button
                type="button"
                className="stem-password-toggle"
                onClick={() => setShowConfirm((current) => !current)}
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                <FontAwesomeIcon
                  icon={showConfirm ? faEyeSlash : faEye}
                />
              </button>
            </div>

            {/* FEEDBACK */}

            {error && (
              <p className="stem-login-error" role="alert">
                {error}
              </p>
            )}

            {message && (
              <p className="stem-signup-success" role="status">
                {message}
              </p>
            )}

            {/* CREATE ACCOUNT */}

            <button
              type="submit"
              className="stem-login-button"
              disabled={loading || googleLoading}
            >
              {loading ? "Creating account..." : "Create Account"}
              {!loading && <span>→</span>}
            </button>

            {/* GOOGLE SIGNUP */}

            <div className="stem-divider">
              <span />
              <p>or sign up with</p>
              <span />
            </div>

            <button
              type="button"
              className="stem-google-button"
              onClick={handleGoogleSignup}
              disabled={loading || googleLoading}
            >
              <span className="stem-google-icon">
                <FcGoogle />
              </span>
              {googleLoading ? "Connecting..." : "Sign Up with Google"}
            </button>

          </form>

          <p className="stem-signup-text">
            Already have an account?
            <Link to="/login"> Log In</Link>
          </p>

          <Link to="/" className="stem-home-link">
            ← Back to homepage
          </Link>

        </section>
      </section>
    </main>
  );
}
