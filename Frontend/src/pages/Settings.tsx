import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBell,
  faCheck,
  faChevronRight,
  faGlobe,
  faLock,
  faPalette,
  faRotateLeft,
  faSave,
  faUser,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";

import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";

const defaults = {
  displayName: "STEM Learner",
  semester: "BCA Semester 3",
  language: "English",
  emailNotifications: true,
  assignmentReminders: true,
  progressUpdates: false,
};

function Settings() {
  const { isDark, toggleTheme } = useTheme();

  const [displayName, setDisplayName] = useState(defaults.displayName);
  const [semester, setSemester] = useState(defaults.semester);
  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState(defaults.language);
  const [emailNotifications, setEmailNotifications] = useState(defaults.emailNotifications);
  const [assignmentReminders, setAssignmentReminders] = useState(defaults.assignmentReminders);
  const [progressUpdates, setProgressUpdates] = useState(defaults.progressUpdates);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadSettings() {
      setLoading(true);
      setError("");

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) throw new Error("Please log in to manage your settings.");

        const metadata = user.user_metadata ?? {};

        if (!mounted) return;

        setEmail(user.email ?? "");
        setDisplayName(
          metadata.display_name ??
            metadata.full_name ??
            metadata.name ??
            user.email?.split("@")[0] ??
            defaults.displayName,
        );
        setSemester(metadata.stem_semester ?? defaults.semester);
        setLanguage(metadata.stem_language ?? defaults.language);
        setEmailNotifications(
          metadata.stem_email_notifications ?? defaults.emailNotifications,
        );
        setAssignmentReminders(
          metadata.stem_assignment_reminders ?? defaults.assignmentReminders,
        );
        setProgressUpdates(
          metadata.stem_progress_updates ?? defaults.progressUpdates,
        );
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Unable to load your settings.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadSettings();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async () => {
    const name = displayName.trim();
    const studentSemester = semester.trim();

    if (!name) {
      setError("Display name cannot be empty.");
      setSaved(false);
      return;
    }

    if (!studentSemester) {
      setError("Semester / Class cannot be empty.");
      setSaved(false);
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");
    setSaved(false);

    try {
      const { data, error: updateError } = await supabase.auth.updateUser({
        data: {
          display_name: name,
          stem_semester: studentSemester,
          stem_language: language,
          stem_email_notifications: emailNotifications,
          stem_assignment_reminders: assignmentReminders,
          stem_progress_updates: progressUpdates,
        },
      });

      if (updateError) throw updateError;
      if (!data.user) throw new Error("Settings could not be saved.");

      setDisplayName(name);
      setSemester(studentSemester);
      setSaved(true);
      setMessage("Your profile and preferences have been saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save your settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setDisplayName(email ? email.split("@")[0] : defaults.displayName);
    setSemester(defaults.semester);
    setLanguage(defaults.language);
    setEmailNotifications(defaults.emailNotifications);
    setAssignmentReminders(defaults.assignmentReminders);
    setProgressUpdates(defaults.progressUpdates);
    setSaved(false);
    setError("");
    setMessage("Default values loaded. Select Save Changes to store them.");
  };

  const handleChangePassword = async () => {
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The new password and confirmation do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const { error: passwordError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (passwordError) throw passwordError;

      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);
      setMessage("Your password has been updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update your password.");
    } finally {
      setChangingPassword(false);
    }
  };

  const cardClass = isDark
    ? "border-blue-900/60 bg-[#071a38]"
    : "border-blue-100 bg-white shadow-sm";

  const inputClass = isDark
    ? "border-blue-900/60 bg-[#06142d] text-white placeholder:text-slate-600"
    : "border-blue-200 bg-slate-50 text-slate-900 placeholder:text-slate-400";

  const nestedClass = isDark
    ? "border-blue-900/50 bg-[#06142d]"
    : "border-blue-100 bg-slate-50";

  const secondaryText = isDark ? "text-slate-400" : "text-slate-500";
  const labelText = isDark ? "text-slate-300" : "text-slate-700";

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? "bg-[#020b1c] text-white" : "bg-[#f4f8ff] text-slate-900"
      }`}
    >
      <div className="flex min-h-screen">
        <Sidebar />

        <main className="min-w-0 flex-1">
          <TopNav />

          <header
            className={`border-b px-5 py-6 backdrop-blur-xl transition-colors duration-300 lg:px-8 ${
              isDark
                ? "border-blue-950/60 bg-[#06142d]/80"
                : "border-blue-100 bg-white/90"
            }`}
          >
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-500">
              Preferences
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">Settings</h1>
            <p className={`mt-2 max-w-2xl text-sm ${secondaryText}`}>
              Manage your profile, notifications, appearance and learning preferences.
            </p>
          </header>

          <div className="space-y-7 p-5 lg:p-8">
            {error && (
              <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {message && !error && (
              <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500">
                {message}
              </div>
            )}

            {/* Profile Information */}
            <section className={`rounded-2xl border p-6 transition-colors duration-300 ${cardClass}`}>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                  <FontAwesomeIcon icon={faUser} />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-cyan-500">Account</p>
                  <h2 className="mt-1 text-2xl font-bold">Profile Information</h2>
                  <p className={`mt-1 text-sm ${secondaryText}`}>
                    Update the information displayed on your STEM Lab profile.
                  </p>
                </div>
              </div>

              {loading ? (
                <p className={`mt-6 text-sm ${secondaryText}`}>Loading account information...</p>
              ) : (
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="display-name" className={`mb-2 block text-sm font-semibold ${labelText}`}>
                      Display Name
                    </label>
                    <input
                      id="display-name"
                      type="text"
                      value={displayName}
                      onChange={(event) => {
                        setDisplayName(event.target.value);
                        setSaved(false);
                      }}
                      className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-cyan-500/60 ${inputClass}`}
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className={`mb-2 block text-sm font-semibold ${labelText}`}>
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      readOnly
                      className={`w-full cursor-not-allowed rounded-xl border px-4 py-3 text-sm opacity-75 outline-none ${inputClass}`}
                    />
                    <p className={`mt-2 text-xs ${secondaryText}`}>
                      Your login email is read-only here.
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="semester" className={`mb-2 block text-sm font-semibold ${labelText}`}>
                      Semester / Class
                    </label>
                    <input
                      id="semester"
                      type="text"
                      value={semester}
                      onChange={(event) => {
                        setSemester(event.target.value);
                        setSaved(false);
                      }}
                      placeholder="e.g. BCA Semester 3"
                      className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-cyan-500/60 ${inputClass}`}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Notifications */}
            <section className={`rounded-2xl border p-6 transition-colors duration-300 ${cardClass}`}>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                  <FontAwesomeIcon icon={faBell} />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-cyan-500">Notifications</p>
                  <h2 className="mt-1 text-2xl font-bold">Notification Preferences</h2>
                </div>
              </div>

              <div className={`mt-6 divide-y ${isDark ? "divide-blue-900/50" : "divide-blue-100"}`}>
                <PreferenceToggle
                  title="Email Notifications"
                  description="Save whether you want important learning updates through email."
                  checked={emailNotifications}
                  onChange={setEmailNotifications}
                  isDark={isDark}
                />
                <PreferenceToggle
                  title="Assignment Reminders"
                  description="Save your preference for assignment deadline reminders."
                  checked={assignmentReminders}
                  onChange={setAssignmentReminders}
                  isDark={isDark}
                />
                <PreferenceToggle
                  title="Progress Updates"
                  description="Save your preference for periodic learning progress summaries."
                  checked={progressUpdates}
                  onChange={setProgressUpdates}
                  isDark={isDark}
                />
              </div>

              <p className={`mt-3 text-xs ${secondaryText}`}>
                These switches store your preferences; email delivery must be configured separately.
              </p>
            </section>

            {/* Appearance and Language */}
            <section className="grid gap-6 lg:grid-cols-2">
              <div className={`rounded-2xl border p-6 transition-colors duration-300 ${cardClass}`}>
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                    <FontAwesomeIcon icon={faPalette} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-500">Interface</p>
                    <h2 className="mt-1 text-xl font-bold">Appearance</h2>
                  </div>
                </div>

                <div className={`mt-6 flex items-center justify-between rounded-xl border p-4 ${nestedClass}`}>
                  <div>
                    <h3 className="font-semibold">Dark Mode</h3>
                    <p className={`mt-1 text-xs ${secondaryText}`}>Use the dark STEM Lab interface.</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Toggle dark mode"
                    aria-pressed={isDark}
                    onClick={toggleTheme}
                    className={`relative h-7 w-12 rounded-full transition ${isDark ? "bg-cyan-500" : "bg-slate-300"}`}
                  >
                    <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${isDark ? "left-6" : "left-1"}`} />
                  </button>
                </div>
                <p className={`mt-3 text-xs ${secondaryText}`}>
                  Theme is controlled by your existing app theme provider.
                </p>
              </div>

              <div className={`rounded-2xl border p-6 transition-colors duration-300 ${cardClass}`}>
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                    <FontAwesomeIcon icon={faGlobe} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-500">Localization</p>
                    <h2 className="mt-1 text-xl font-bold">Language</h2>
                  </div>
                </div>

                <div className="mt-6">
                  <label htmlFor="language" className={`mb-2 block text-sm font-semibold ${labelText}`}>
                    Interface Language
                  </label>
                  <select
                    id="language"
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-cyan-500/60 ${inputClass}`}
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                  </select>
                  <p className={`mt-3 text-xs ${secondaryText}`}>
                    Your language preference is saved, but visible translations are not yet implemented.
                  </p>
                </div>
              </div>
            </section>

            {/* Security */}
            <section className={`rounded-2xl border p-6 transition-colors duration-300 ${cardClass}`}>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                  <FontAwesomeIcon icon={faLock} />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-cyan-500">Security</p>
                  <h2 className="mt-1 text-2xl font-bold">Privacy & Security</h2>
                  <p className={`mt-1 text-sm ${secondaryText}`}>
                    Manage account security and privacy preferences.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordForm((current) => !current);
                    setError("");
                    setMessage("");
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition hover:border-cyan-500/40 ${nestedClass}`}
                >
                  <div>
                    <h3 className="font-semibold">Change Password</h3>
                    <p className={`mt-1 text-xs ${secondaryText}`}>Update your account password.</p>
                  </div>
                  <FontAwesomeIcon icon={faChevronRight} className={secondaryText} />
                </button>

                {showPasswordForm && (
                  <div className={`space-y-4 rounded-xl border p-4 ${nestedClass}`}>
                    <div>
                      <label htmlFor="new-password" className={`mb-2 block text-sm font-semibold ${labelText}`}>
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          id="new-password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(event) => setNewPassword(event.target.value)}
                          placeholder="At least 8 characters"
                          className={`w-full rounded-xl border px-4 py-3 pr-12 text-sm outline-none focus:border-cyan-500/60 ${inputClass}`}
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword((value) => !value)}
                          className={`absolute right-4 top-1/2 -translate-y-1/2 ${secondaryText}`}
                        >
                          <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="confirm-password" className={`mb-2 block text-sm font-semibold ${labelText}`}>
                        Confirm New Password
                      </label>
                      <input
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        placeholder="Re-enter new password"
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-cyan-500/60 ${inputClass}`}
                      />
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setShowPasswordForm(false);
                          setNewPassword("");
                          setConfirmPassword("");
                        }}
                        className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${nestedClass}`}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleChangePassword}
                        disabled={changingPassword}
                        className="rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-[#02101f] transition hover:bg-cyan-400 disabled:opacity-60"
                      >
                        {changingPassword ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </div>
                )}

                <div className={`rounded-xl border p-4 ${nestedClass}`}>
                  <h3 className="font-semibold">Privacy Preferences</h3>
                  <p className={`mt-1 text-xs ${secondaryText}`}>
                    Your experiment progress is associated with your signed-in account and protected by your Supabase authentication and database policies.
                  </p>
                </div>
              </div>
            </section>

            {/* Save Preferences */}
            <section className={`overflow-hidden rounded-2xl border p-6 ${
              isDark
                ? "border-blue-900/60 bg-gradient-to-r from-blue-950/80 to-cyan-950/50"
                : "border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50"
            }`}>
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-cyan-500">Settings</p>
                  <h2 className="mt-1 text-xl font-black">Save your preferences</h2>
                  <p className={`mt-1 text-sm ${secondaryText}`}>
                    Profile and preferences are stored in your Supabase Auth user metadata.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={loading || saving}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold transition disabled:opacity-50 ${
                      isDark
                        ? "border-blue-900/60 bg-[#06142d] text-slate-300 hover:border-cyan-500/40 hover:text-white"
                        : "border-blue-200 bg-white text-slate-700 hover:border-cyan-400 hover:text-slate-900"
                    }`}
                  >
                    <FontAwesomeIcon icon={faRotateLeft} />
                    Reset
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={loading || saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-[#02101f] transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FontAwesomeIcon icon={saved ? faCheck : faSave} />
                    {saving ? "Saving..." : saved ? "Saved!" : "Save Changes"}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

type PreferenceToggleProps = {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  isDark: boolean;
};

function PreferenceToggle({
  title,
  description,
  checked,
  onChange,
  isDark,
}: PreferenceToggleProps) {
  return (
    <div className="flex items-center justify-between gap-5 py-5 first:pt-0 last:pb-0">
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className={`mt-1 text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
          {description}
        </p>
      </div>
      <button
        type="button"
        aria-label={`Toggle ${title.toLowerCase()}`}
        aria-pressed={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          checked ? "bg-cyan-500" : isDark ? "bg-blue-950" : "bg-slate-300"
        }`}
      >
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
          checked ? "left-6" : "left-1"
        }`} />
      </button>
    </div>
  );
}

export default Settings;
