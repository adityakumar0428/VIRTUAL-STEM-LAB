import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faArrowRight,
  faBolt,
  faBookOpen,
  faChartLine,
  faCheck,
  faCircleCheck,
  faClock,
  faDna,
  faFlask,
  faMagnifyingGlass,
  faMicrochip,
  faPlay,
  faRotateLeft,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";

type AssignmentStatus = "Pending" | "In Progress" | "Completed";
type Subject =
  | "Physics"
  | "Chemistry"
  | "Biology"
  | "Mathematics"
  | "Engineering";

type ExperimentRow = {
  id: string;
  title: string;
  slug: string;
  subject: Subject;
  description: string;
  duration_minutes: number;
  materials: string[] | null;
  procedure: string[] | null;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
};

type ProgressRow = {
  id: string;
  experiment_id: string;
  status: "started" | "completed";
  started_at: string;
  completed_at: string | null;
};

interface Assignment {
  id: string;
  title: string;
  subject: Subject;
  duration: string;
  description: string;
  dueDate: string | null;
  status: AssignmentStatus;
  icon: IconDefinition;
  materials: string[];
  procedure: string[];
  slug: string;
  difficulty: string;
  startedAt: string | null;
  completedAt: string | null;
}

const subjectIcons: Record<Subject, IconDefinition> = {
  Physics: faBolt,
  Chemistry: faFlask,
  Biology: faDna,
  Mathematics: faChartLine,
  Engineering: faMicrochip,
};

const filters = ["All", "Pending", "In Progress", "Completed"] as const;
type Filter = (typeof filters)[number];

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString);
  const diffMinutes = Math.floor((Date.now() - date.getTime()) / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes} min ago`;
  if (diffHours < 24) return `${diffHours} hr ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

function Assignments() {
  const { isDark } = useTheme();

  const [experiments, setExperiments] = useState<ExperimentRow[]>([]);
  const [progressRows, setProgressRows] = useState<ProgressRow[]>([]);
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadAssignments() {
      setLoading(true);
      setError("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) throw new Error("Please log in to view your assignments.");

        const [experimentsResult, progressResult] = await Promise.all([
          supabase
            .from("experiments")
            .select(
              "id, title, slug, subject, description, duration_minutes, materials, procedure, difficulty",
            )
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
          setExperiments((experimentsResult.data ?? []) as ExperimentRow[]);
          setProgressRows((progressResult.data ?? []) as ProgressRow[]);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load assignments right now.",
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadAssignments();

    return () => {
      isMounted = false;
    };
  }, []);

  const assignments = useMemo<Assignment[]>(() => {
    const progressByExperiment = new Map(
      progressRows.map((row) => [row.experiment_id, row]),
    );

    return experiments.map((experiment) => {
      const progress = progressByExperiment.get(experiment.id);

      return {
        id: experiment.id,
        title: experiment.title,
        subject: experiment.subject,
        duration: `${experiment.duration_minutes} min`,
        description: experiment.description,
        // The current schema has no due-date field.
        dueDate: null,
        status: progress
          ? progress.status === "completed"
            ? "Completed"
            : "In Progress"
          : "Pending",
        icon: subjectIcons[experiment.subject] ?? faBookOpen,
        materials: experiment.materials ?? [],
        procedure: experiment.procedure ?? [],
        slug: experiment.slug,
        difficulty: experiment.difficulty,
        startedAt: progress?.started_at ?? null,
        completedAt: progress?.completed_at ?? null,
      };
    });
  }, [experiments, progressRows]);

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return assignments.filter((assignment) => {
      const matchesFilter =
        activeFilter === "All" || assignment.status === activeFilter;
      const matchesSearch =
        query === "" ||
        assignment.title.toLowerCase().includes(query) ||
        assignment.subject.toLowerCase().includes(query) ||
        assignment.description.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [assignments, activeFilter, searchQuery]);

  const completedCount = assignments.filter(
    (assignment) => assignment.status === "Completed",
  ).length;
  const inProgressCount = assignments.filter(
    (assignment) => assignment.status === "In Progress",
  ).length;
  const pendingCount = assignments.filter(
    (assignment) => assignment.status === "Pending",
  ).length;
  const completionPercentage =
    assignments.length > 0
      ? Math.round((completedCount / assignments.length) * 100)
      : 0;

  const recentActivity = useMemo(() => {
    return assignments
      .filter((item) => item.startedAt)
      .sort((a, b) => {
        const dateA = new Date(
          a.completedAt ?? a.startedAt ?? 0,
        ).getTime();
        const dateB = new Date(
          b.completedAt ?? b.startedAt ?? 0,
        ).getTime();
        return dateB - dateA;
      })
      .slice(0, 5);
  }, [assignments]);

  const weeklyCompletions = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 4 }, (_, index) => {
      const weekEnd = new Date(now);
      weekEnd.setDate(now.getDate() - (3 - index) * 7);
      weekEnd.setHours(23, 59, 59, 999);

      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekEnd.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);

      const count = progressRows.filter((row) => {
        if (row.status !== "completed" || !row.completed_at) return false;
        const completedAt = new Date(row.completed_at).getTime();
        return (
          completedAt >= weekStart.getTime() &&
          completedAt <= weekEnd.getTime()
        );
      }).length;

      return {
        label: `Week ${index + 1}`,
        count,
      };
    });
  }, [progressRows]);

  const maxWeeklyCount = Math.max(1, ...weeklyCompletions.map((week) => week.count));

  const getStatusStyle = (status: AssignmentStatus) => {
    if (status === "Completed") return "bg-emerald-500/10 text-emerald-400";
    if (status === "In Progress") return "bg-cyan-500/10 text-cyan-400";
    return "bg-orange-500/10 text-orange-400";
  };

  const getButtonLabel = (status: AssignmentStatus) => {
    if (status === "Completed") return "Review Experiment";
    if (status === "In Progress") return "Continue Experiment";
    return "Start Experiment";
  };

  const resetFilters = () => {
    setActiveFilter("All");
    setSearchQuery("");
  };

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
            className={`border-b px-5 py-6 backdrop-blur-xl lg:px-8 ${
              isDark
                ? "border-blue-950/60 bg-[#06142d]/90"
                : "border-blue-100 bg-white/90"
            }`}
          >
            <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
                  Learning Tasks
                </p>
                <h1
                  className={`mt-2 text-4xl font-black tracking-tight ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Assignments
                </h1>
                <p
                  className={`mt-2 max-w-2xl text-sm ${
                    isDark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  Explore your STEM experiments, track completion and continue
                  your practical learning journey.
                </p>
              </div>

              <div
                className={`rounded-2xl border px-6 py-4 shadow-lg ${
                  isDark
                    ? "border-cyan-500/20 bg-[#071a38] shadow-blue-950/20"
                    : "border-blue-100 bg-white shadow-blue-100"
                }`}
              >
                <p className="text-xs uppercase tracking-wider text-slate-500">
                  Completion
                </p>
                <div className="mt-1 flex items-end gap-2">
                  <span className="text-3xl font-black text-cyan-400">
                    {loading ? "—" : `${completionPercentage}%`}
                  </span>
                  <span className="pb-1 text-sm text-slate-500">completed</span>
                </div>
              </div>
            </div>
          </header>

          <div className="space-y-7 p-5 lg:p-8">
            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Stats */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AssignmentStat
                isDark={isDark}
                label="Total Assignments"
                value={loading ? "—" : assignments.length}
                description="Published experiments"
                icon={faBookOpen}
                iconClass="text-blue-400"
              />
              <AssignmentStat
                isDark={isDark}
                label="Completed"
                value={loading ? "—" : completedCount}
                description="Successfully finished"
                icon={faCircleCheck}
                iconClass="text-emerald-400"
                valueClass="text-emerald-400"
              />
              <AssignmentStat
                isDark={isDark}
                label="In Progress"
                value={loading ? "—" : inProgressCount}
                description="Currently being worked on"
                icon={faChartLine}
                iconClass="text-cyan-400"
                valueClass="text-cyan-400"
              />
              <AssignmentStat
                isDark={isDark}
                label="Pending"
                value={loading ? "—" : pendingCount}
                description="Not started yet"
                icon={faTriangleExclamation}
                iconClass="text-orange-400"
                valueClass="text-orange-400"
              />
            </section>

            {/* Recent Activity / Updates */}
            <section
              className={`overflow-hidden rounded-2xl border ${
                isDark
                  ? "border-blue-900/60 bg-[#06142d]"
                  : "border-blue-100 bg-white shadow-sm"
              }`}
            >
              <div className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                <h2
                  className={`text-lg font-bold ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Recent Activity / Updates
                </h2>
                <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    Completed
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                    In progress
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
                    Pending
                  </span>
                  <span className="text-slate-500">
                    Status from your account
                  </span>
                </div>
              </div>
            </section>

            {/* Library Header */}
            <section>
              <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
                    Your Tasks
                  </p>
                  <h2
                    className={`mt-1 text-2xl font-black ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    Assignment Library
                  </h2>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="flex flex-wrap gap-2">
                    {filters.map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setActiveFilter(filter)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                          activeFilter === filter
                            ? "bg-cyan-500 text-[#02101f]"
                            : isDark
                              ? "border border-blue-900/60 bg-[#071a38] text-slate-400 hover:border-cyan-500/40 hover:text-white"
                              : "border border-blue-100 bg-white text-slate-600 shadow-sm hover:border-blue-300 hover:text-blue-600"
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={resetFilters}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                        isDark
                          ? "border-blue-900/60 bg-[#071a38] text-slate-400 hover:border-cyan-500/40 hover:text-white"
                          : "border-blue-100 bg-white text-slate-600 shadow-sm hover:border-blue-300 hover:text-blue-600"
                      }`}
                    >
                      <FontAwesomeIcon icon={faRotateLeft} className="mr-2" />
                      Clear / Reset
                    </button>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <FontAwesomeIcon
                      icon={faMagnifyingGlass}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="text"
                      placeholder="Search assignments..."
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none transition ${
                        isDark
                          ? "border-blue-900/60 bg-[#071a38] text-white placeholder:text-slate-600 focus:border-cyan-500/60"
                          : "border-blue-100 bg-white text-slate-800 placeholder:text-slate-400 shadow-sm focus:border-blue-400"
                      }`}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Assignment Grid */}
            {loading ? (
              <div
                className={`rounded-2xl border p-10 text-center text-sm text-slate-500 ${
                  isDark
                    ? "border-blue-900/60 bg-[#071a38]"
                    : "border-blue-100 bg-white"
                }`}
              >
                Loading your experiments...
              </div>
            ) : filteredAssignments.length > 0 ? (
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {filteredAssignments.map((assignment) => (
                  <article
                    key={assignment.id}
                    className={`group overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1 ${
                      isDark
                        ? "border-blue-900/60 bg-[#071a38] hover:border-cyan-500/50 hover:shadow-xl hover:shadow-blue-950/30"
                        : "border-blue-100 bg-white shadow-sm hover:border-blue-300 hover:shadow-xl hover:shadow-blue-100"
                    }`}
                  >
                    <div className="relative h-16 overflow-hidden bg-gradient-to-br from-blue-800/80 to-cyan-950/70 px-4 py-3">
                      <div className="absolute -right-5 -top-8 h-20 w-20 rounded-full bg-cyan-400/10 blur-2xl" />
                      <div className="relative flex items-start justify-between">
                        <span className="rounded-full border border-cyan-400/20 bg-[#06142d]/60 px-2.5 py-1 text-[10px] font-semibold text-cyan-400">
                          {assignment.subject}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-slate-300">
                          <FontAwesomeIcon icon={faClock} />
                          {assignment.duration}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            isDark ? "bg-blue-900/70" : "bg-blue-50"
                          } text-cyan-400`}
                        >
                          <FontAwesomeIcon icon={assignment.icon} />
                        </div>
                        <div className="min-w-0">
                          <h3
                            className={`truncate text-base font-bold ${
                              isDark ? "text-white" : "text-slate-900"
                            }`}
                          >
                            {assignment.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-slate-500">
                            {assignment.description}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`mt-4 flex items-center justify-between rounded-lg px-3 py-2 ${
                          isDark ? "bg-[#06142d]" : "bg-blue-50"
                        }`}
                      >
                        <span className="text-[10px] font-semibold text-slate-500">
                          Difficulty
                        </span>
                        <span className="text-[10px] font-semibold text-cyan-400">
                          {assignment.difficulty}
                        </span>
                      </div>

                      {assignment.materials.length > 0 && (
                        <div
                          className={`mt-3 rounded-lg p-3 ${
                            isDark ? "bg-[#06142d]" : "bg-blue-50"
                          }`}
                        >
                          <p
                            className={`text-xs font-bold ${
                              isDark ? "text-slate-300" : "text-slate-700"
                            }`}
                          >
                            Materials
                          </p>
                          <div className="mt-2 space-y-1.5">
                            {assignment.materials.slice(0, 3).map((material, index) => (
                              <div
                                key={`${assignment.id}-material-${index}`}
                                className="flex items-center gap-2 text-[10px] text-slate-500"
                              >
                                <FontAwesomeIcon
                                  icon={faCircleCheck}
                                  className="text-cyan-400"
                                />
                                <span>{material}</span>
                              </div>
                            ))}
                            {assignment.materials.length > 3 && (
                              <p className="text-[10px] text-slate-500">
                                +{assignment.materials.length - 3} more
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {assignment.procedure.length > 0 && (
                        <div className="mt-3">
                          <p className="text-[10px] font-semibold text-slate-500">
                            {assignment.procedure.length} procedure steps
                          </p>
                        </div>
                      )}

                      <div className="mt-4">
                        <div className="flex items-center justify-between">
                          <span
                            className={`rounded-full px-2 py-1 text-[10px] font-semibold ${getStatusStyle(
                              assignment.status,
                            )}`}
                          >
                            {assignment.status}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {assignment.status === "Completed"
                              ? "100% complete"
                              : assignment.status === "In Progress"
                                ? "Started"
                                : "Not started"}
                          </span>
                        </div>
                        <div
                          className={`mt-2 h-1.5 overflow-hidden rounded-full ${
                            isDark ? "bg-blue-950/80" : "bg-blue-100"
                          }`}
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                            style={{
                              width:
                                assignment.status === "Completed"
                                  ? "100%"
                                  : assignment.status === "In Progress"
                                    ? "50%"
                                    : "0%",
                            }}
                          />
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <p className="text-[9px] uppercase tracking-wider text-slate-500">
                            Deadline
                          </p>
                          <p
                            className={`text-[11px] font-semibold ${
                              isDark ? "text-slate-300" : "text-slate-700"
                            }`}
                          >
                            Not set
                          </p>
                        </div>
                        {assignment.status === "Pending" && (
                          <FontAwesomeIcon
                            icon={faTriangleExclamation}
                            className="text-xs text-orange-400"
                          />
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          window.location.href = `/experiments/${assignment.slug}`;
                        }}
                        className={`mt-3 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-[11px] font-bold transition ${
                          assignment.status === "Completed"
                            ? isDark
                              ? "border border-blue-900/60 bg-[#06142d] text-slate-300 hover:border-cyan-500/40 hover:text-white"
                              : "border border-blue-100 bg-blue-50 text-slate-700 hover:border-blue-300 hover:text-blue-600"
                            : "bg-gradient-to-r from-cyan-500 to-blue-500 text-[#02101f] hover:from-cyan-400 hover:to-blue-400"
                        }`}
                      >
                        <FontAwesomeIcon
                          icon={
                            assignment.status === "Completed" ? faBookOpen : faPlay
                          }
                        />
                        {getButtonLabel(assignment.status)}
                        <FontAwesomeIcon
                          icon={faArrowRight}
                          className="text-[9px]"
                        />
                      </button>
                    </div>
                  </article>
                ))}
              </section>
            ) : (
              <div
                className={`rounded-2xl border px-6 py-16 text-center ${
                  isDark
                    ? "border-blue-900/60 bg-[#071a38]"
                    : "border-blue-100 bg-white shadow-sm"
                }`}
              >
                <div
                  className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                    isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                  } text-cyan-400`}
                >
                  <FontAwesomeIcon icon={faMagnifyingGlass} />
                </div>
                <h3
                  className={`mt-4 text-xl font-bold ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  {assignments.length === 0
                    ? "No published experiments yet"
                    : "No assignments found"}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                  {assignments.length === 0
                    ? "Published experiments will appear here when they are added to your lab."
                    : "Try another search term or select a different filter."}
                </p>
              </div>
            )}

            {/* Learning Performance */}
            <section
              className={`overflow-hidden rounded-2xl border p-5 ${
                isDark
                  ? "border-blue-900/60 bg-[#071a38]"
                  : "border-blue-100 bg-white shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    Analytics
                  </p>
                  <h2
                    className={`mt-1 text-lg font-bold ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    Completed Experiments Over Recent Weeks
                  </h2>
                </div>
                <FontAwesomeIcon icon={faChartLine} className="text-cyan-400" />
              </div>

              <div
                className={`mt-5 overflow-hidden rounded-xl p-4 ${
                  isDark ? "bg-[#06142d]" : "bg-blue-50"
                }`}
              >
                {progressRows.some((row) => row.completed_at) ? (
                  <>
                    <div className="flex h-40 items-end gap-3">
                      {weeklyCompletions.map((week) => (
                        <div
                          key={week.label}
                          className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                        >
                          <span className="text-[10px] text-slate-500">
                            {week.count}
                          </span>
                          <div
                            className="w-full rounded-t bg-gradient-to-t from-blue-600/50 to-cyan-400"
                            style={{
                              height: `${Math.max(
                                week.count > 0 ? 8 : 2,
                                (week.count / maxWeeklyCount) * 100,
                              )}%`,
                            }}
                          />
                          <span className="text-[9px] text-slate-500">
                            {week.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex h-40 items-center justify-center text-center text-sm text-slate-500">
                    Completed experiment activity will appear here once you
                    finish experiments.
                  </div>
                )}
              </div>
            </section>

            {/* Recent Learning Activity */}
            <section
              className={`overflow-hidden rounded-2xl border p-5 ${
                isDark
                  ? "border-blue-900/60 bg-[#071a38]"
                  : "border-blue-100 bg-white shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    Your Activity
                  </p>
                  <h2
                    className={`mt-1 text-lg font-bold ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    Recent Learning Activity
                  </h2>
                </div>
                <FontAwesomeIcon icon={faClock} className="text-cyan-400" />
              </div>

              <div className="mt-5 space-y-3">
                {loading ? (
                  <p className="text-sm text-slate-500">Loading activity...</p>
                ) : recentActivity.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Your started and completed experiments will appear here.
                  </p>
                ) : (
                  recentActivity.map((item) => {
                    const isCompleted = item.status === "Completed";
                    const activityDate = isCompleted
                      ? item.completedAt ?? item.startedAt
                      : item.startedAt;

                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-3 rounded-xl border p-3 ${
                          isDark
                            ? "border-blue-900/50 bg-[#06142d]"
                            : "border-blue-100 bg-blue-50/50"
                        }`}
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                          } text-cyan-400`}
                        >
                          <FontAwesomeIcon
                            icon={isCompleted ? faCheck : faPlay}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-sm font-semibold ${
                              isDark ? "text-slate-200" : "text-slate-800"
                            }`}
                          >
                            {isCompleted ? "Completed" : "Started"}{" "}
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.subject} experiment
                          </p>
                        </div>
                        {activityDate && (
                          <span className="shrink-0 text-xs text-slate-500">
                            {formatRelativeTime(activityDate)}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* Bottom CTA */}
            <section
              className={`overflow-hidden rounded-2xl border p-6 ${
                isDark
                  ? "border-blue-900/60 bg-gradient-to-r from-blue-950/80 to-cyan-950/50"
                  : "border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50"
              }`}
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    Keep Learning
                  </p>
                  <h2
                    className={`mt-1.5 text-xl font-black ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    Continue your STEM journey.
                  </h2>
                  <p
                    className={`mt-1.5 max-w-2xl text-xs ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    Complete your experiments and strengthen your practical
                    skills.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = "/experiments";
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-bold text-[#02101f] transition hover:bg-cyan-400"
                >
                  Explore Experiments
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

type AssignmentStatProps = {
  isDark: boolean;
  label: string;
  value: number | string;
  description: string;
  icon: IconDefinition;
  iconClass: string;
  valueClass?: string;
};

function AssignmentStat({
  isDark,
  label,
  value,
  description,
  icon,
  iconClass,
  valueClass,
}: AssignmentStatProps) {
  return (
    <div
      className={`rounded-2xl border px-5 py-4 transition hover:-translate-y-0.5 ${
        isDark
          ? "border-blue-900/60 bg-[#071a38] hover:border-cyan-500/40"
          : "border-blue-100 bg-white shadow-sm hover:border-blue-300 hover:shadow-md"
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <FontAwesomeIcon icon={icon} className={iconClass} />
      </div>
      <p
        className={`mt-2 text-3xl font-black ${
          valueClass || (isDark ? "text-white" : "text-slate-900")
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

export default Assignments;
