import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faArrowRight,
  faBolt,
  faBookOpen,
  faChartLine,
  faCheckCircle,
  faClock,
  faFlask,
  faMagnifyingGlass,
  faSeedling,
  faVial,
} from "@fortawesome/free-solid-svg-icons";

type Subject =
  | "Physics"
  | "Chemistry"
  | "Biology"
  | "Mathematics"
  | "Engineering";

type LabStatus = "In Progress" | "Completed" | "Not Started";

type ExperimentRow = {
  id: string;
  title: string;
  slug: string;
  subject: Subject;
  description: string;
  duration_minutes: number;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
};

type ProgressRow = {
  id: string;
  experiment_id: string;
  status: "started" | "completed";
  started_at: string;
  completed_at: string | null;
};

type LabItem = {
  id: string;
  title: string;
  subject: Subject;
  type: "Experiment";
  progress: number;
  duration: string;
  status: LabStatus;
  icon: IconDefinition;
  gradient: string;
  route: string;
  description: string;
  difficulty: string;
  startedAt: string | null;
  completedAt: string | null;
};

const filters = [
  "All",
  "Experiments",
  "Courses",
  "In Progress",
  "Completed",
  "Saved",
] as const;

type Filter = (typeof filters)[number];

const subjectConfig: Record<
  Subject,
  { icon: IconDefinition; gradient: string }
> = {
  Physics: {
    icon: faBolt,
    gradient: "from-blue-600 to-cyan-500",
  },
  Chemistry: {
    icon: faVial,
    gradient: "from-purple-600 to-pink-500",
  },
  Biology: {
    icon: faSeedling,
    gradient: "from-emerald-600 to-green-400",
  },
  Mathematics: {
    icon: faChartLine,
    gradient: "from-indigo-600 to-violet-500",
  },
  Engineering: {
    icon: faFlask,
    gradient: "from-orange-600 to-yellow-400",
  },
};

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString);
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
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

function MyLab() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const [experiments, setExperiments] = useState<ExperimentRow[]>([]);
  const [progressRows, setProgressRows] = useState<ProgressRow[]>([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadMyLab() {
      setLoading(true);
      setError("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) {
          throw new Error("Please log in to view your personal lab.");
        }

        const [experimentsResult, progressResult] = await Promise.all([
          supabase
            .from("experiments")
            .select(
              "id, title, slug, subject, description, duration_minutes, difficulty",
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
              : "Unable to load your lab data.",
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadMyLab();

    return () => {
      isMounted = false;
    };
  }, []);

  const labItems = useMemo<LabItem[]>(() => {
    const progressByExperiment = new Map(
      progressRows.map((row) => [row.experiment_id, row]),
    );

    return experiments.map((experiment) => {
      const progress = progressByExperiment.get(experiment.id);
      const config = subjectConfig[experiment.subject];

      const status: LabStatus = progress
        ? progress.status === "completed"
          ? "Completed"
          : "In Progress"
        : "Not Started";

      return {
        id: experiment.id,
        title: experiment.title,
        subject: experiment.subject,
        type: "Experiment",
        progress: status === "Completed" ? 100 : status === "In Progress" ? 50 : 0,
        duration: `${experiment.duration_minutes} min`,
        status,
        icon: config.icon,
        gradient: config.gradient,
        route: `/experiments/${experiment.slug}`,
        description: experiment.description,
        difficulty: experiment.difficulty,
        startedAt: progress?.started_at ?? null,
        completedAt: progress?.completed_at ?? null,
      };
    });
  }, [experiments, progressRows]);

  const filteredItems = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return labItems.filter((item) => {
      const matchesSearch =
        searchText === "" ||
        item.title.toLowerCase().includes(searchText) ||
        item.subject.toLowerCase().includes(searchText) ||
        item.description.toLowerCase().includes(searchText);

      let matchesFilter = true;

      if (activeFilter === "Experiments") {
        matchesFilter = item.type === "Experiment";
      } else if (activeFilter === "Courses" || activeFilter === "Saved") {
        // Courses and saved items do not have database tables yet.
        matchesFilter = false;
      } else if (activeFilter === "In Progress") {
        matchesFilter = item.status === "In Progress";
      } else if (activeFilter === "Completed") {
        matchesFilter = item.status === "Completed";
      }

      return matchesSearch && matchesFilter;
    });
  }, [labItems, search, activeFilter]);

  const totalItems = labItems.length;
  const experimentCount = labItems.length;
  const courseCount = 0;
  const completedCount = labItems.filter(
    (item) => item.status === "Completed",
  ).length;

  const overallProgress =
    totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  const continueItem =
    labItems.find((item) => item.status === "In Progress") ??
    labItems.find((item) => item.status === "Not Started") ??
    labItems.find((item) => item.status === "Completed") ??
    null;

  const subjectProgress = useMemo(() => {
    const subjects: Subject[] = [
      "Physics",
      "Chemistry",
      "Biology",
      "Mathematics",
      "Engineering",
    ];

    return subjects
      .map((subject) => {
        const subjectItems = labItems.filter(
          (item) => item.subject === subject,
        );
        const completed = subjectItems.filter(
          (item) => item.status === "Completed",
        ).length;

        return {
          subject,
          total: subjectItems.length,
          completed,
          progress:
            subjectItems.length > 0
              ? Math.round((completed / subjectItems.length) * 100)
              : 0,
          color:
            subject === "Physics"
              ? "from-blue-500 to-cyan-400"
              : subject === "Chemistry"
                ? "from-purple-500 to-pink-400"
                : subject === "Biology"
                  ? "from-emerald-500 to-green-400"
                  : subject === "Mathematics"
                    ? "from-indigo-500 to-violet-400"
                    : "from-orange-500 to-yellow-400",
        };
      })
      .filter((subject) => subject.total > 0);
  }, [labItems]);

  const recentActivities = useMemo(() => {
    return labItems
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
  }, [labItems]);

  const handleOpen = (item: LabItem) => {
    navigate(item.route);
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

          {/* PAGE HEADER */}
          <header
            className={`border-b px-5 py-6 backdrop-blur-xl transition-colors duration-300 lg:px-8 ${
              isDark
                ? "border-blue-950/60 bg-[#06142d]/90"
                : "border-blue-100 bg-white/90"
            }`}
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
                  Personal Workspace
                </p>
                <h1
                  className={`mt-2 text-4xl font-black tracking-tight ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  My Lab
                </h1>
                <p
                  className={`mt-2 text-sm ${
                    isDark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  Manage your experiments, courses and learning activities.
                </p>
              </div>

              <div
                className={`flex items-center gap-4 rounded-2xl border px-5 py-4 ${
                  isDark
                    ? "border-blue-900/60 bg-[#071936]"
                    : "border-blue-100 bg-white shadow-sm"
                }`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                    isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                  }`}
                >
                  <FontAwesomeIcon
                    icon={faChartLine}
                    className="text-xl text-cyan-400"
                  />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Overall Progress</p>
                  <p className="mt-1 text-2xl font-black text-cyan-400">
                    {loading ? "—" : `${overallProgress}%`}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl p-5 lg:p-8">
            {error && (
              <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* STATS */}
            <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatBox
                isDark={isDark}
                label="Total Items"
                value={loading ? "—" : totalItems}
                icon={faFlask}
                iconClass="text-cyan-400"
                iconBackground={isDark ? "bg-cyan-500/10" : "bg-cyan-50"}
              />
              <StatBox
                isDark={isDark}
                label="Experiments"
                value={loading ? "—" : experimentCount}
                icon={faBolt}
                iconClass="text-blue-400"
                iconBackground={isDark ? "bg-blue-500/10" : "bg-blue-50"}
              />
              <StatBox
                isDark={isDark}
                label="Courses"
                value={loading ? "—" : courseCount}
                icon={faBookOpen}
                iconClass="text-purple-400"
                iconBackground={isDark ? "bg-purple-500/10" : "bg-purple-50"}
              />
              <StatBox
                isDark={isDark}
                label="Completed"
                value={loading ? "—" : completedCount}
                icon={faCheckCircle}
                iconClass="text-emerald-400"
                iconBackground={
                  isDark ? "bg-emerald-500/10" : "bg-emerald-50"
                }
              />
            </section>

            {/* CONTINUE LEARNING */}
            <section className="mb-8">
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                  Pick Up Where You Left Off
                </p>
                <h2
                  className={`mt-2 text-2xl font-bold ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Continue Learning
                </h2>
              </div>

              <div
                className={`overflow-hidden rounded-2xl border ${
                  isDark
                    ? "border-blue-900/60 bg-[#071936]"
                    : "border-blue-100 bg-white shadow-sm"
                }`}
              >
                {loading ? (
                  <div className="p-8 text-sm text-slate-500">
                    Loading your lab...
                  </div>
                ) : continueItem ? (
                  <div className="flex flex-col lg:flex-row">
                    <div
                      className={`relative flex min-h-[220px] flex-1 items-center overflow-hidden bg-gradient-to-br ${continueItem.gradient} p-7`}
                    >
                      <div className="absolute inset-0 bg-black/10" />
                      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
                      <div className="relative z-10">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
                          {continueItem.type}
                        </p>
                        <div className="mt-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-2xl text-white backdrop-blur-md">
                          <FontAwesomeIcon icon={continueItem.icon} />
                        </div>
                        <h3 className="mt-4 text-3xl font-black text-white">
                          {continueItem.title}
                        </h3>
                        <p className="mt-2 text-sm text-white/75">
                          {continueItem.subject} • {continueItem.duration}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-center p-7 lg:p-8">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            Current Status
                          </p>
                          <p className="mt-1 text-3xl font-black text-cyan-400">
                            {continueItem.status === "Completed"
                              ? "100%"
                              : continueItem.status === "In Progress"
                                ? "Started"
                                : "Not Started"}
                          </p>
                        </div>
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                            isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                          }`}
                        >
                          <FontAwesomeIcon
                            icon={faChartLine}
                            className="text-xl text-cyan-400"
                          />
                        </div>
                      </div>

                      <p className="mt-3 text-sm text-slate-500">
                        Difficulty: {continueItem.difficulty}
                      </p>

                      <div
                        className={`mt-6 h-2 overflow-hidden rounded-full ${
                          isDark ? "bg-blue-950/80" : "bg-blue-100"
                        }`}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500"
                          style={{ width: `${continueItem.progress}%` }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpen(continueItem)}
                        className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                      >
                        {continueItem.status === "Completed"
                          ? "Review Experiment"
                          : continueItem.status === "In Progress"
                            ? "Continue Experiment"
                            : "Start Experiment"}
                        <FontAwesomeIcon icon={faArrowRight} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-sm text-slate-500">
                    No published experiments are available yet. Explore
                    experiments to add them to your lab.
                  </div>
                )}
              </div>
            </section>

            {/* SEARCH + FILTERS */}
            <section className="mb-8">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div
                  className={`flex w-full max-w-xl items-center gap-3 rounded-2xl border px-5 py-4 ${
                    isDark
                      ? "border-blue-900/60 bg-[#071936]"
                      : "border-blue-100 bg-white shadow-sm"
                  }`}
                >
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    className={isDark ? "text-slate-500" : "text-slate-400"}
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search your lab..."
                    className={`w-full bg-transparent text-sm outline-none ${
                      isDark
                        ? "text-white placeholder:text-slate-500"
                        : "text-slate-800 placeholder:text-slate-400"
                    }`}
                  />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                  {filters.map((filter) => {
                    const active = activeFilter === filter;
                    return (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setActiveFilter(filter)}
                        className={`whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                          active
                            ? "border-cyan-400 bg-cyan-500 text-[#02101f]"
                            : isDark
                              ? "border-blue-900/60 bg-[#071936] text-slate-300 hover:border-cyan-400 hover:text-cyan-400"
                              : "border-blue-100 bg-white text-slate-600 shadow-sm hover:border-blue-400 hover:text-blue-600"
                        }`}
                      >
                        {filter}
                      </button>
                    );
                  })}
                </div>
              </div>
              {(activeFilter === "Courses" || activeFilter === "Saved") && (
                <p className="mt-3 text-xs text-slate-500">
                  {activeFilter === "Courses"
                    ? "Course enrollment is not connected to the database yet."
                    : "A separate saved-items feature is not connected yet."}
                </p>
              )}
            </section>

            {/* LEARNING ITEMS */}
            <section className="mb-8">
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <h2
                    className={`text-2xl font-bold ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    My Learning Items
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your published experiments and their current status.
                  </p>
                </div>
                <span className="hidden text-sm text-slate-500 sm:block">
                  {loading ? "Loading..." : `${filteredItems.length} items`}
                </span>
              </div>

              {loading ? (
                <div
                  className={`rounded-2xl border p-10 text-center text-sm text-slate-500 ${
                    isDark
                      ? "border-blue-900/60 bg-[#071936]"
                      : "border-blue-100 bg-white shadow-sm"
                  }`}
                >
                  Loading your learning items...
                </div>
              ) : filteredItems.length === 0 ? (
                <div
                  className={`rounded-2xl border px-6 py-16 text-center ${
                    isDark
                      ? "border-blue-900/60 bg-[#071936]"
                      : "border-blue-100 bg-white shadow-sm"
                  }`}
                >
                  <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-xl ${
                      isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                    }`}
                  >
                    <FontAwesomeIcon
                      icon={faMagnifyingGlass}
                      className="text-xl text-cyan-400"
                    />
                  </div>
                  <h3
                    className={`mt-4 text-lg font-bold ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    No items found
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Try another search term or select a different filter.
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredItems.map((item) => (
                    <article
                      key={item.id}
                      className={`group overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1 ${
                        isDark
                          ? "border-blue-900/60 bg-[#071936] hover:border-cyan-500/50 hover:shadow-xl hover:shadow-blue-950/40"
                          : "border-blue-100 bg-white shadow-sm hover:border-blue-300 hover:shadow-xl hover:shadow-blue-100"
                      }`}
                    >
                      <div
                        className={`relative h-40 overflow-hidden bg-gradient-to-br ${item.gradient} p-6`}
                      >
                        <div className="absolute inset-0 bg-black/10" />
                        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
                        <div className="relative flex h-full items-center justify-between">
                          <div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-xl text-white backdrop-blur-md">
                              <FontAwesomeIcon icon={item.icon} />
                            </div>
                            <h3 className="mt-3 text-xl font-black text-white">
                              {item.title}
                            </h3>
                          </div>
                          <div className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-right backdrop-blur-md">
                            <p className="text-xs text-white/70">{item.type}</p>
                            <p className="mt-1 text-sm font-bold text-white">
                              {item.subject}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-5">
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                              item.status === "Completed"
                                ? isDark
                                  ? "bg-emerald-500/10 text-emerald-400"
                                  : "bg-emerald-50 text-emerald-600"
                                : item.status === "Not Started"
                                  ? isDark
                                    ? "bg-orange-500/10 text-orange-400"
                                    : "bg-orange-50 text-orange-600"
                                  : isDark
                                    ? "bg-cyan-500/10 text-cyan-400"
                                    : "bg-cyan-50 text-cyan-600"
                            }`}
                          >
                            {item.status}
                          </span>
                          <span className="flex items-center gap-2 text-xs text-slate-500">
                            <FontAwesomeIcon icon={faClock} />
                            {item.duration}
                          </span>
                        </div>

                        <p className="mt-3 text-xs text-slate-500">
                          Difficulty: {item.difficulty}
                        </p>

                        <div className="mt-5">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">
                              Completion status
                            </span>
                            <span className="text-xs font-bold text-cyan-400">
                              {item.progress}%
                            </span>
                          </div>
                          <div
                            className={`h-2 overflow-hidden rounded-full ${
                              isDark ? "bg-blue-950/80" : "bg-blue-100"
                            }`}
                          >
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500"
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpen(item)}
                          className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                            isDark
                              ? "border-cyan-500/40 bg-cyan-500/5 text-cyan-400 hover:bg-cyan-500 hover:text-[#02101f]"
                              : "border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                          }`}
                        >
                          <FontAwesomeIcon icon={faBookOpen} />
                          <span>
                            {item.status === "Completed"
                              ? "Review Activity"
                              : item.status === "In Progress"
                                ? "Continue Learning"
                                : "Start Experiment"}
                          </span>
                          <FontAwesomeIcon
                            icon={faArrowRight}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* SUBJECT PROGRESS + RECENT ACTIVITY */}
            <section className="grid gap-6 lg:grid-cols-2">
              <div
                className={`rounded-2xl border p-6 ${
                  isDark
                    ? "border-blue-900/60 bg-[#071936]"
                    : "border-blue-100 bg-white shadow-sm"
                }`}
              >
                <div className="mb-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                    Performance
                  </p>
                  <h2
                    className={`mt-2 text-xl font-bold ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    Progress by Subject
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Completed experiments across each STEM subject.
                  </p>
                </div>

                {subjectProgress.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Subject progress will appear when published experiments are
                    available.
                  </p>
                ) : (
                  <div className="space-y-6">
                    {subjectProgress.map((subject) => (
                      <div key={subject.subject}>
                        <div className="mb-2 flex items-center justify-between">
                          <span
                            className={`text-sm font-medium ${
                              isDark ? "text-slate-300" : "text-slate-700"
                            }`}
                          >
                            {subject.subject}
                            <span className="ml-2 text-xs text-slate-500">
                              ({subject.completed}/{subject.total})
                            </span>
                          </span>
                          <span className="text-sm font-bold text-cyan-400">
                            {subject.progress}%
                          </span>
                        </div>
                        <div
                          className={`h-2 overflow-hidden rounded-full ${
                            isDark ? "bg-blue-950/80" : "bg-blue-100"
                          }`}
                        >
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${subject.color}`}
                            style={{ width: `${subject.progress}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div
                className={`rounded-2xl border p-6 ${
                  isDark
                    ? "border-blue-900/60 bg-[#071936]"
                    : "border-blue-100 bg-white shadow-sm"
                }`}
              >
                <div className="mb-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                    Activity
                  </p>
                  <h2
                    className={`mt-2 text-xl font-bold ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    Recent Activity
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your latest learning activities.
                  </p>
                </div>

                <div className="space-y-3">
                  {recentActivities.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Start an experiment to see your recent activity here.
                    </p>
                  ) : (
                    recentActivities.map((activity) => {
                      const completed = activity.status === "Completed";
                      const activityDate = completed
                        ? activity.completedAt ?? activity.startedAt
                        : activity.startedAt;

                      return (
                        <div
                          key={activity.id}
                          className={`flex items-center justify-between rounded-xl border p-4 transition ${
                            isDark
                              ? "border-blue-900/50 bg-blue-950/20 hover:border-cyan-500/30"
                              : "border-blue-100 bg-blue-50/50 hover:border-blue-300"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                                isDark ? "bg-cyan-500/10" : "bg-cyan-50"
                              }`}
                            >
                              <FontAwesomeIcon
                                icon={completed ? faCheckCircle : activity.icon}
                                className="text-cyan-400"
                              />
                            </div>
                            <div>
                              <p
                                className={`text-sm font-semibold ${
                                  isDark ? "text-slate-200" : "text-slate-800"
                                }`}
                              >
                                {activity.title}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {completed ? "Completed" : "Started"} •{" "}
                                {activity.type}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs text-slate-500">
                            {activityDate
                              ? formatRelativeTime(activityDate)
                              : ""}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </section>

            {/* BOTTOM CTA */}
            <section
              className={`relative mt-8 overflow-hidden rounded-2xl border p-6 lg:p-8 ${
                isDark
                  ? "border-blue-900/60 bg-gradient-to-r from-blue-950/80 to-cyan-950/50"
                  : "border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50"
              }`}
            >
              <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-400">
                    Your Virtual Lab
                  </p>
                  <h2
                    className={`mt-2 text-2xl font-black ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    Learn. Experiment. Discover.
                  </h2>
                  <p
                    className={`mt-2 max-w-2xl text-sm ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    Continue your experiments and explore practical STEM
                    activities.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/experiments")}
                  className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <FontAwesomeIcon icon={faFlask} />
                  Explore Experiments
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
              <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />
              <div className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

type StatBoxProps = {
  isDark: boolean;
  label: string;
  value: number | string;
  icon: IconDefinition;
  iconClass: string;
  iconBackground: string;
};

function StatBox({
  isDark,
  label,
  value,
  icon,
  iconClass,
  iconBackground,
}: StatBoxProps) {
  return (
    <div
      className={`rounded-2xl border p-5 transition duration-300 hover:-translate-y-0.5 ${
        isDark
          ? "border-blue-900/60 bg-[#071936] hover:border-cyan-500/40"
          : "border-blue-100 bg-white shadow-sm hover:border-blue-300 hover:shadow-md"
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p
            className={`mt-2 text-3xl font-black ${
              isDark ? "text-white" : "text-slate-900"
            }`}
          >
            {value}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBackground}`}
        >
          <FontAwesomeIcon icon={icon} className={iconClass} />
        </div>
      </div>
    </div>
  );
}

export default MyLab;
