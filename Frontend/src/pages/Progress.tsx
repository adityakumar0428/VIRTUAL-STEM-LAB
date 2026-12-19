import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import {
  faArrowTrendUp,
  faBolt,
  faBookOpen,
  faChartColumn,
  faCheck,
  faClock,
  faFlask,
  faPlay,
  faSeedling,
  faTrophy,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";

type Subject =
  | "Physics"
  | "Chemistry"
  | "Biology"
  | "Mathematics"
  | "Engineering";

type Experiment = {
  id: string;
  title: string;
  slug: string;
  subject: Subject;
};

type ProgressRecord = {
  id: string;
  experiment_id: string;
  status: "started" | "completed";
  started_at: string;
  completed_at: string | null;
};

type ActivityItem = ProgressRecord & {
  experiment: Experiment | null;
};

const subjectIcons = {
  Physics: faBolt,
  Chemistry: faFlask,
  Biology: faSeedling,
  Mathematics: faChartColumn,
  Engineering: faBookOpen,
} satisfies Record<Subject, typeof faBolt>;

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString);
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

function Progress() {
  const { isDark } = useTheme();

  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [progressRecords, setProgressRecords] = useState<ProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProgress() {
      setLoading(true);
      setError("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) {
          throw new Error("Please log in to view your learning progress.");
        }

        const [experimentsResult, progressResult] = await Promise.all([
          supabase
            .from("experiments")
            .select("id, title, slug, subject")
            .eq("status", "published")
            .order("created_at", { ascending: false }),
          supabase
            .from("experiment_progress")
            .select("id, experiment_id, status, started_at, completed_at")
            .eq("user_id", user.id)
            .order("started_at", { ascending: false }),
        ]);

        if (experimentsResult.error) throw experimentsResult.error;
        if (progressResult.error) throw progressResult.error;

        if (isMounted) {
          setExperiments((experimentsResult.data ?? []) as Experiment[]);
          setProgressRecords((progressResult.data ?? []) as ProgressRecord[]);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading your progress.",
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProgress();

    return () => {
      isMounted = false;
    };
  }, []);

  const completedRecords = useMemo(
    () => progressRecords.filter((record) => record.status === "completed"),
    [progressRecords],
  );

  const startedRecords = useMemo(
    () => progressRecords.filter((record) => record.status === "started"),
    [progressRecords],
  );

  const completedCount = completedRecords.length;
  const totalCount = experiments.length;
  const overallPercentage =
    totalCount > 0
      ? Math.min(100, Math.round((completedCount / totalCount) * 100))
      : 0;

  const subjects = useMemo(() => {
    const subjectNames: Subject[] = [
      "Physics",
      "Chemistry",
      "Biology",
      "Mathematics",
      "Engineering",
    ];

    return subjectNames
      .map((name) => {
        const subjectExperiments = experiments.filter(
          (experiment) => experiment.subject === name,
        );
        const subjectIds = new Set(subjectExperiments.map((item) => item.id));
        const completed = completedRecords.filter((record) =>
          subjectIds.has(record.experiment_id),
        ).length;
        const total = subjectExperiments.length;

        return {
          name,
          completed,
          total,
          percentage:
            total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0,
          icon: subjectIcons[name],
        };
      })
      .filter((subject) => subject.total > 0);
  }, [experiments, completedRecords]);

  const activityItems: ActivityItem[] = useMemo(() => {
    const experimentById = new Map(
      experiments.map((experiment) => [experiment.id, experiment]),
    );

    return progressRecords.slice(0, 6).map((record) => ({
      ...record,
      experiment: experimentById.get(record.experiment_id) ?? null,
    }));
  }, [experiments, progressRecords]);

  const performanceItems = useMemo(() => {
    const experimentById = new Map(
      experiments.map((experiment) => [experiment.id, experiment]),
    );

    return progressRecords
      .map((record) => ({
        ...record,
        experiment: experimentById.get(record.experiment_id) ?? null,
      }))
      .filter((item) => item.experiment !== null);
  }, [experiments, progressRecords]);

  const unlockedLabExplorer = completedCount >= 5;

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
                ? "border-blue-950/60 bg-[#06142d]/90"
                : "border-blue-100 bg-white/90"
            }`}
          >
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-400">
                  Learning Analytics
                </p>
                <h1
                  className={`mt-2 text-4xl font-black tracking-tight ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Your Progress
                </h1>
                <p
                  className={`mt-2 max-w-2xl text-sm ${
                    isDark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  Track your STEM learning journey, experiment completion and
                  learning activity.
                </p>
              </div>

              <div
                className={`rounded-2xl border px-5 py-4 ${
                  isDark
                    ? "border-cyan-500/20 bg-[#071a38]"
                    : "border-blue-100 bg-white shadow-sm"
                }`}
              >
                <p className="text-xs uppercase tracking-wider text-slate-500">
                  Overall Progress
                </p>
                <div className="mt-1 flex items-end gap-2">
                  <span className="text-3xl font-black text-cyan-400">
                    {loading ? "—" : `${overallPercentage}%`}
                  </span>
                  <span className="pb-1 text-sm text-slate-500">completed</span>
                </div>
              </div>
            </div>
          </header>

          <div className="space-y-8 p-5 lg:p-8">
            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Overall Performance */}
            <section
              className={`relative overflow-hidden rounded-2xl border p-6 shadow-xl transition-colors duration-300 ${
                isDark
                  ? "border-blue-900/60 bg-gradient-to-br from-[#071936] to-[#06142c] shadow-blue-950/30"
                  : "border-blue-100 bg-gradient-to-br from-white to-blue-50 shadow-blue-100"
              }`}
            >
              <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
              <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                      } text-cyan-400`}
                    >
                      <FontAwesomeIcon icon={faChartColumn} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">
                        Overall Performance
                      </p>
                      <h2
                        className={`text-2xl font-bold ${
                          isDark ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {loading
                          ? "Loading your progress..."
                          : completedCount > 0
                            ? "Great progress so far!"
                            : "Your learning journey starts here"}
                      </h2>
                    </div>
                  </div>

                  <p
                    className={`mt-5 max-w-2xl text-sm leading-6 ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {loading
                      ? "Fetching your experiments and completion records."
                      : `You have completed ${completedCount} of ${totalCount} published experiments. Start another experiment to keep building your STEM skills.`}
                  </p>

                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-slate-500">
                        Experiment completion
                      </span>
                      <span className="font-semibold text-cyan-400">
                        {loading ? "—" : `${completedCount} / ${totalCount}`}
                      </span>
                    </div>
                    <div
                      className={`h-3 overflow-hidden rounded-full ${
                        isDark ? "bg-blue-950/80" : "bg-blue-100"
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500"
                        style={{ width: `${overallPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <div
                    className={`relative flex h-40 w-40 items-center justify-center rounded-full ${
                      isDark ? "bg-[#06142d]" : "bg-white"
                    }`}
                  >
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: `conic-gradient(#22d3ee 0% ${overallPercentage}%, ${
                          isDark ? "#10294c" : "#dbeafe"
                        } ${overallPercentage}% 100%)`,
                      }}
                    />
                    <div
                      className={`absolute inset-[10px] flex flex-col items-center justify-center rounded-full ${
                        isDark ? "bg-[#06142d]" : "bg-white"
                      }`}
                    >
                      <span
                        className={`text-4xl font-black ${
                          isDark ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {loading ? "—" : `${overallPercentage}%`}
                      </span>
                      <span className="text-xs text-slate-500">Complete</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Stats */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <ProgressStat
                isDark={isDark}
                label="Experiments"
                value={loading ? "—" : String(totalCount)}
                description="Published and available"
              />
              <ProgressStat
                isDark={isDark}
                label="Completed"
                value={loading ? "—" : String(completedCount)}
                valueClass="text-cyan-400"
                description={`${overallPercentage}% completion`}
              />
              <ProgressStat
                isDark={isDark}
                label="In Progress"
                value={loading ? "—" : String(startedRecords.length)}
                description="Started, not completed"
                descriptionClass="text-orange-400"
              />
              <ProgressStat
                isDark={isDark}
                label="Not Started"
                value={
                  loading
                    ? "—"
                    : String(
                        Math.max(
                          0,
                          totalCount -
                            new Set(progressRecords.map((item) => item.experiment_id))
                              .size,
                        ),
                      )
                }
                description="Experiments to explore"
              />
            </section>

            {/* Subject Progress */}
            <section>
              <div className="mb-5">
                <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
                  Subject Performance
                </p>
                <h2
                  className={`mt-1 text-2xl font-bold ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Progress by Subject
                </h2>
              </div>

              {loading ? (
                <p className="text-sm text-slate-500">Loading subject progress...</p>
              ) : subjects.length === 0 ? (
                <EmptyState
                  isDark={isDark}
                  message="No published experiments are available yet."
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {subjects.map((subject) => (
                    <div
                      key={subject.name}
                      className={`rounded-2xl border p-5 transition hover:-translate-y-1 ${
                        isDark
                          ? "border-blue-900/60 bg-[#071a38] hover:border-cyan-500/40 hover:shadow-lg hover:shadow-blue-950/30"
                          : "border-blue-100 bg-white shadow-sm hover:border-blue-300 hover:shadow-lg hover:shadow-blue-100"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                              isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                            } text-cyan-400`}
                          >
                            <FontAwesomeIcon icon={subject.icon} />
                          </div>
                          <div>
                            <h3
                              className={`font-bold ${
                                isDark ? "text-white" : "text-slate-900"
                              }`}
                            >
                              {subject.name}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {subject.completed} of {subject.total} completed
                            </p>
                          </div>
                        </div>
                        <span className="text-lg font-black text-cyan-400">
                          {subject.percentage}%
                        </span>
                      </div>
                      <div
                        className={`mt-5 h-2 overflow-hidden rounded-full ${
                          isDark ? "bg-blue-950/80" : "bg-blue-100"
                        }`}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all"
                          style={{ width: `${subject.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Experiment Performance */}
            <section>
              <div className="mb-5">
                <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
                  Experiment Analytics
                </p>
                <h2
                  className={`mt-1 text-2xl font-bold ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Experiment Performance
                </h2>
              </div>

              <div
                className={`overflow-hidden rounded-2xl border ${
                  isDark
                    ? "border-blue-900/60 bg-[#071a38]"
                    : "border-blue-100 bg-white shadow-sm"
                }`}
              >
                <div
                  className={`hidden grid-cols-[1.5fr_1fr_0.8fr] gap-4 border-b px-6 py-4 text-xs font-semibold uppercase tracking-wider md:grid ${
                    isDark ? "border-blue-900/60" : "border-blue-100"
                  } text-slate-500`}
                >
                  <span>Experiment</span>
                  <span>Subject</span>
                  <span>Status</span>
                </div>

                {loading ? (
                  <div className="px-6 py-8 text-sm text-slate-500">
                    Loading experiment records...
                  </div>
                ) : performanceItems.length === 0 ? (
                  <div className="px-6 py-8 text-sm text-slate-500">
                    You have not started any experiments yet. Explore an
                    experiment to see it here.
                  </div>
                ) : (
                  performanceItems.map((item) => (
                    <div
                      key={item.id}
                      className={`grid gap-3 border-b px-5 py-4 last:border-b-0 md:grid-cols-[1.5fr_1fr_0.8fr] md:items-center md:gap-4 md:px-6 ${
                        isDark ? "border-blue-900/40" : "border-blue-100"
                      }`}
                    >
                      <div>
                        <p
                          className={`font-semibold ${
                            isDark ? "text-white" : "text-slate-900"
                          }`}
                        >
                          {item.experiment?.title ?? "Experiment"}
                        </p>
                        <p className="text-xs text-slate-500 md:hidden">
                          {item.experiment?.subject ?? "—"}
                        </p>
                      </div>
                      <span className="hidden text-sm text-slate-500 md:block">
                        {item.experiment?.subject ?? "—"}
                      </span>
                      <span
                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "completed"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-orange-500/10 text-orange-400"
                        }`}
                      >
                        {item.status === "completed" ? "Completed" : "In Progress"}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Scores are not shown because experiment scores are not currently
                stored in the database.
              </p>
            </section>

            {/* Recent Activity + Next Goal */}
            <section className="grid gap-6 lg:grid-cols-2">
              <div
                className={`rounded-2xl border p-6 ${
                  isDark
                    ? "border-blue-900/60 bg-[#071a38]"
                    : "border-blue-100 bg-white shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
                      Activity
                    </p>
                    <h2
                      className={`mt-1 text-2xl font-bold ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      Recent Learning
                    </h2>
                  </div>
                  <FontAwesomeIcon icon={faClock} className="text-cyan-400" />
                </div>

                <div className="mt-6 space-y-4">
                  {loading ? (
                    <p className="text-sm text-slate-500">Loading activity...</p>
                  ) : activityItems.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No activity yet. Start your first experiment to see your
                      learning activity here.
                    </p>
                  ) : (
                    activityItems.map((activity) => {
                      const isCompleted = activity.status === "completed";
                      const eventDate = isCompleted
                        ? activity.completed_at ?? activity.started_at
                        : activity.started_at;
                      const subject = activity.experiment?.subject;
                      const icon = subject
                        ? subjectIcons[subject]
                        : faBookOpen;

                      return (
                        <div
                          key={activity.id}
                          className={`flex items-center gap-4 rounded-xl border p-4 ${
                            isDark
                              ? "border-blue-900/50 bg-[#06142d]"
                              : "border-blue-100 bg-blue-50/50"
                          }`}
                        >
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                              isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                            } text-cyan-400`}
                          >
                            <FontAwesomeIcon icon={icon} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-sm font-semibold ${
                                isDark ? "text-slate-200" : "text-slate-800"
                              }`}
                            >
                              {isCompleted ? "Completed" : "Started"}{" "}
                              {activity.experiment?.title ?? "an experiment"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {subject ?? "STEM"} experiment
                            </p>
                          </div>
                          <span className="shrink-0 text-xs text-slate-500">
                            {formatRelativeTime(eventDate)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div
                className={`relative overflow-hidden rounded-2xl border p-6 ${
                  isDark
                    ? "border-cyan-500/20 bg-gradient-to-br from-[#082448] to-[#06142d]"
                    : "border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50"
                }`}
              >
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-cyan-400/10 blur-2xl" />
                <div className="relative">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                      isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                    } text-cyan-400`}
                  >
                    <FontAwesomeIcon icon={faArrowTrendUp} />
                  </div>
                  <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-cyan-400">
                    Next Goal
                  </p>
                  <h2
                    className={`mt-1 text-2xl font-bold ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {Math.max(0, 5 - completedCount) === 0
                      ? "Keep your momentum going!"
                      : `Complete ${5 - completedCount} more ${
                          5 - completedCount === 1 ? "experiment" : "experiments"
                        }`}
                  </h2>
                  <p
                    className={`mt-3 text-sm leading-6 ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {completedCount >= 5
                      ? "You have reached the first five-experiment milestone. Keep exploring new topics."
                      : "Reach your first milestone by completing five experiments."}
                  </p>
                  <div className="mt-6">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-slate-500">
                        {Math.min(completedCount, 5)} completed
                      </span>
                      <span className="text-cyan-400">5 goal</span>
                    </div>
                    <div
                      className={`h-2 overflow-hidden rounded-full ${
                        isDark ? "bg-blue-950/80" : "bg-blue-100"
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all"
                        style={{
                          width: `${Math.min(100, (completedCount / 5) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Achievements */}
            <section>
              <div className="mb-5">
                <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
                  Milestones
                </p>
                <h2
                  className={`mt-1 text-2xl font-bold ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Achievements
                </h2>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                <AchievementCard
                  isDark={isDark}
                  title="Lab Explorer"
                  description="Complete your first 5 experiments."
                  icon={faTrophy}
                  unlocked={unlockedLabExplorer}
                />
                <AchievementCard
                  isDark={isDark}
                  title="STEM Streak"
                  description="A consecutive-day streak is not tracked yet."
                  icon={faArrowTrendUp}
                  unlocked={false}
                />
                <AchievementCard
                  isDark={isDark}
                  title="Top Performer"
                  description="Experiment scores are not stored yet."
                  icon={faChartColumn}
                  unlocked={false}
                />
              </div>
            </section>

            {/* Explore CTA */}
            <section
              className={`overflow-hidden rounded-2xl border p-6 lg:p-8 ${
                isDark
                  ? "border-blue-900/60 bg-gradient-to-r from-blue-950/80 to-cyan-950/50"
                  : "border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50"
              }`}
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
                    Keep Learning
                  </p>
                  <h2
                    className={`mt-2 text-2xl font-black ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    Ready for your next experiment?
                  </h2>
                  <p
                    className={`mt-2 max-w-2xl text-sm ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    Explore interactive STEM experiments and continue building
                    your practical learning skills.
                  </p>
                </div>
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-[#02101f] transition hover:bg-cyan-400"
                  onClick={() => {
                    window.location.href = "/experiments";
                  }}
                >
                  Explore Experiments
                  <FontAwesomeIcon icon={faPlay} />
                </button>
              </div>
            </section>

            <div
              className={`flex items-center justify-center gap-3 rounded-xl border px-5 py-4 text-center text-sm ${
                isDark
                  ? "border-blue-900/40 bg-[#06142d] text-slate-400"
                  : "border-blue-100 bg-white text-slate-500 shadow-sm"
              }`}
            >
              <FontAwesomeIcon icon={faCheck} className="text-cyan-400" />
              Keep going — consistent learning is the key to mastering STEM.
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

type ProgressStatProps = {
  isDark: boolean;
  label: string;
  value: string;
  description: string;
  valueClass?: string;
  descriptionClass?: string;
};

function ProgressStat({
  isDark,
  label,
  value,
  description,
  valueClass = "",
  descriptionClass = "",
}: ProgressStatProps) {
  return (
    <div
      className={`rounded-2xl border p-5 transition ${
        isDark
          ? "border-blue-900/60 bg-[#071a38] hover:border-cyan-500/40"
          : "border-blue-100 bg-white shadow-sm hover:border-blue-300 hover:shadow-md"
      }`}
    >
      <p className="text-sm text-slate-500">{label}</p>
      <p
        className={`mt-2 text-3xl font-black ${
          valueClass || (isDark ? "text-white" : "text-slate-900")
        }`}
      >
        {value}
      </p>
      <p
        className={`mt-1 text-xs ${
          descriptionClass || "text-slate-500"
        }`}
      >
        {description}
      </p>
    </div>
  );
}

function EmptyState({
  isDark,
  message,
}: {
  isDark: boolean;
  message: string;
}) {
  return (
    <div
      className={`rounded-2xl border p-6 text-sm ${
        isDark
          ? "border-blue-900/60 bg-[#071a38] text-slate-400"
          : "border-blue-100 bg-white text-slate-500"
      }`}
    >
      {message}
    </div>
  );
}

function AchievementCard({
  isDark,
  title,
  description,
  icon,
  unlocked,
}: {
  isDark: boolean;
  title: string;
  description: string;
  icon: typeof faTrophy;
  unlocked: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 transition ${
        isDark
          ? "border-blue-900/60 bg-[#071a38] hover:border-cyan-500/40"
          : "border-blue-100 bg-white shadow-sm hover:border-blue-300 hover:shadow-md"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${
            isDark ? "bg-cyan-500/10" : "bg-cyan-50"
          } text-cyan-400`}
        >
          <FontAwesomeIcon icon={icon} />
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            unlocked
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-slate-500/10 text-slate-500"
          }`}
        >
          {unlocked ? "Unlocked" : "Not tracked"}
        </span>
      </div>
      <h3
        className={`mt-5 font-bold ${
          isDark ? "text-white" : "text-slate-900"
        }`}
      >
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

export default Progress;
