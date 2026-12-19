
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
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

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const destination =
    (location.state as { from?: { pathname?: string } } | null)
      ?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      navigate(destination, { replace: true });
    } catch {
      setError("Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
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
    <main className="stem-login-page">
      <div className="stem-background-glow glow-one" />
      <div className="stem-background-glow glow-two" />
      <div className="stem-background-glow glow-three" />

      <section className="stem-login-shell">

        {/* LEFT PROMOTIONAL SECTION */}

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
              Welcome Back 👋
            </span>

            <h2>
              Continue Your
              <br />
              <span>STEM</span> Journey
            </h2>

            <p className="stem-promo-description">
              Access experiments, courses, and interactive
              learning—anytime, anywhere.
            </p>

            <div className="stem-feature-list">
              <div className="stem-feature">
                <span className="stem-feature-icon">
                  <FontAwesomeIcon icon={faFlask} />
                </span>
                <span>Interactive Experiments</span>
              </div>

              <div className="stem-feature">
                <span className="stem-feature-icon">
                  <FontAwesomeIcon icon={faLayerGroup} />
                </span>
                <span>Structured Courses</span>
              </div>

              <div className="stem-feature">
                <span className="stem-feature-icon">
                  <FontAwesomeIcon icon={faChartColumn} />
                </span>
                <span>Track Your Progress</span>
              </div>
            </div>

            {/* STEM DECORATIVE ARTWORK */}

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
            DISCOVER <span>·</span> LEARN <span>·</span> EXPERIMENT
          </div>
        </aside>

        {/* RIGHT LOGIN SECTION */}

        <section className="stem-form-panel">

          <div className="stem-mobile-brand">
            <img src="/images/logo/logo.png" alt="Virtual STEM Lab" />
            <strong>Virtual STEM Lab</strong>
          </div>

          <div className="stem-form-heading">
            <span>WELCOME BACK</span>

            <h1>
              Log <strong>In</strong>
            </h1>

            <p>Welcome back! Sign in to your account.</p>
          </div>

          <form className="stem-login-form" onSubmit={handleSubmit}>

            <label htmlFor="login-email">Email address</label>

            <div className="stem-input-wrapper">
              <FontAwesomeIcon
                icon={faEnvelope}
                className="stem-input-icon"
              />

              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <label htmlFor="login-password">Password</label>

            <div className="stem-input-wrapper">
              <FontAwesomeIcon
                icon={faLock}
                className="stem-input-icon"
              />

              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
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

            <div className="stem-login-options">
              <label className="stem-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            {error && (
              <p className="stem-login-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="stem-login-button"
              disabled={loading || googleLoading}
            >
              {loading ? "Logging in..." : "Log In"}
              {!loading && <span>→</span>}
            </button>

            <div className="stem-divider">
              <span />
              <p>or continue with</p>
              <span />
            </div>

            <button
              type="button"
              className="stem-google-button"
              onClick={handleGoogleLogin}
              disabled={loading || googleLoading}
            >
              <span className="stem-google-icon">
                <FcGoogle />
              </span>
              {googleLoading ? "Connecting..." : "Continue with Google"}
            </button>

          </form>

          <p className="stem-signup-text">
            Don't have an account?
            <Link to="/signup"> Sign Up</Link>
          </p>

          <Link to="/" className="stem-home-link">
            ← Back to homepage
          </Link>

        </section>
      </section>
    </main>
  );
}
