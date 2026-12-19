import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useCalculator } from "../context/CalculatorContext";
import { useEffect, useState } from "react";

import {
  faArrowRight,
  faBolt,
  faBookOpen,
  faCalculator,
  faChartLine,
  faClock,
  faFlask,
  faMicroscope,
  faRobot,
  faSeedling,
  faVial,
} from "@fortawesome/free-solid-svg-icons";

import FloatingSimulationTools from "../components/FloatingSimulationTools";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";

const labs = [
  {
    title: "Physics Lab",
    description: "Explore motion, force, energy and more.",
    image: "/images/labs/physics.png",
    accent: "blue",
  },
  {
    title: "Chemistry Lab",
    description: "Mix, observe, and create reactions.",
    image: "/images/labs/chemistry.png",
    accent: "cyan",
  },
  {
    title: "Biology Lab",
    description: "Explore life, cells and ecosystems.",
    image: "/images/labs/biology.png",
    accent: "emerald",
  },
  {
    title: "Mathematics Lab",
    description: "Visualize concepts and solve problems.",
    image: "/images/labs/mathematics.png",
    accent: "orange",
  },
  {
    title: "Computer Science Lab",
    description: "Code, build and simulate.",
    image: "/images/labs/computer-science.png",
    accent: "violet",
  },
];

const popularExperiments = [
  {
    title: "Ohm's Law",
    subject: "Physics",
    description:
      "Study the relationship between voltage, current and resistance.",
    time: "15 min",
    difficulty: "Medium",
    image: "/images/experiments/ohms-law.png",
    icon: faBolt,
    accent: "blue",
  },
  {
    title: "Chemical Reactions",
    subject: "Chemistry",
    description:
      "Observe different types of chemical reactions.",
    time: "20 min",
    difficulty: "Medium",
    image: "/images/experiments/chemical-reactions.png",
    icon: faVial,
    accent: "purple",
  },
  {
    title: "Plant Cell Structure",
    subject: "Biology",
    description:
      "Explore the structure of plant cells in detail.",
    time: "15 min",
    difficulty: "Easy",
    image: "/images/experiments/plant-biology.png",
    icon: faSeedling,
    accent: "emerald",
  },
  {
    title: "Pendulum Motion",
    subject: "Physics",
    description:
      "Study the effect of length on time period.",
    time: "18 min",
    difficulty: "Medium",
    image: "/images/experiments/pendulum-motion.png",
    icon: faClock,
    accent: "cyan",
  },
];

type RecentActivityRecord = {
  experiment_id: string;
  status: string;
  started_at: string;
  completed_at: string | null;
  experiments: { title: string; subject: string } | null;
};

function Dashboard() {
  const [isSimulationToolsOpen, setIsSimulationToolsOpen] =
    useState(false);

  const [progressData, setProgressData] = useState({
    total: 0,
    completed: 0,
    started: 0,
    percentage: 0,
  });
  const [progressLoading, setProgressLoading] = useState(true);
  const [progressError, setProgressError] = useState("");
  const [recentActivities, setRecentActivities] = useState<RecentActivityRecord[]>([]);

  const navigate = useNavigate();
  const { isDark } = useTheme();
  const { openCalculator } = useCalculator();

  useEffect(() => {
    let isMounted = true;

    async function fetchStudentProgress() {
      setProgressLoading(true);
      setProgressError("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          if (isMounted) {
            setProgressError("Please log in to view your progress.");
          }
          return;
        }

        const [
          { count: totalExperiments, error: experimentsError },
          { data: records, error: progressQueryError },
        ] = await Promise.all([
          supabase
            .from("experiments")
            .select("id", { count: "exact", head: true }),

          supabase
            .from("experiment_progress")
            .select(`
              experiment_id,
              status,
              started_at,
              completed_at,
              experiments ( title, subject )
            `)
            .eq("user_id", user.id)
            .order("started_at", { ascending: false }),
        ]);

        if (experimentsError) throw experimentsError;
        if (progressQueryError) throw progressQueryError;

        const activityRecords = (records ?? []) as unknown as RecentActivityRecord[];

        const completed = activityRecords.filter(
          (record) => record.status === "completed"
        ).length;

        const started = activityRecords.filter(
          (record) => record.status === "started"
        ).length;

        const total = totalExperiments ?? 0;

        if (isMounted) {
          setProgressData({
            total,
            completed,
            started,
            percentage:
              total > 0
                ? Math.min(100, Math.round((completed / total) * 100))
                : 0,
          });
          setRecentActivities(activityRecords.slice(0, 5));
        }
      } catch (error) {
        console.error("Dashboard progress error:", error);
        if (isMounted) {
          setProgressError("Unable to load your progress. Please try again.");
        }
      } finally {
        if (isMounted) {
          setProgressLoading(false);
        }
      }
    }

    fetchStudentProgress();

    return () => {
      isMounted = false;
    };
  }, []);

   const pageBackground = isDark
  ? "bg-[#020817] text-white"
  : "bg-gradient-to-br from-purple-200 via-indigo-50 to-pink-100 text-slate-900";

  const cardBackground = isDark
    ? "bg-[#071936]"
    : "bg-white";

  const secondaryBackground = isDark
    ? "bg-[#06142d]"
    : "bg-white";

  const borderColor = isDark
    ? "border-blue-900/60"
    : "border-slate-200";

  const mutedText = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const handleStartExploring = () => {
    navigate("/experiments");
  };

  const handleSimulationTools = () => {
    setIsSimulationToolsOpen(true);
  };

  const handleQuickTool = (title: string) => {
    if (title === "Simulation Tools") {
      handleSimulationTools();
      return;
    }

    if (title === "Calculator") {
      openCalculator();
      return;
    }

    if (title === "Lab Manuals") {
      navigate("/lab-manuals");
      return;
    }

    if (title === "Notes & Resources") {
      navigate("/courses");
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${pageBackground}`}
    >
      <div className="flex min-h-screen">
        <Sidebar />

        <main className="min-w-0 flex-1">
          <TopNav />

          {/* =========================================================
              DASHBOARD CONTENT
          ========================================================== */}

          <div className="mx-auto w-full max-w-[1800px] p-5 lg:p-8">
            <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_330px]">

              {/* =====================================================
                  LEFT COLUMN
              ====================================================== */}

              <div className="min-w-0">

                {/* ================= HERO ================= */}

                <section className="group relative min-h-[390px] overflow-hidden rounded-[28px] bg-[#061a38] shadow-2xl shadow-blue-950/20">

                  {/* Background image */}

                  <img
                    src="/images/hero/stem-lab.png"
                    alt="Virtual STEM Laboratory"
                    className="absolute inset-0 h-full w-full object-cover transition duration-1000 ease-out group-hover:scale-[1.035]"
                  />

                  {/* Cyan glow */}

                  <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl transition duration-700 group-hover:scale-125" />

                  {/* Blue glow */}

                  <div className="absolute -bottom-28 right-10 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl transition duration-700 group-hover:scale-125" />

                  {/* Hero content */}

                  <div className="relative z-10 flex min-h-[390px] items-center p-7 sm:p-10 lg:p-12">
                    <div className="max-w-2xl">

                      {/* Label */}

                      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-pink-400/20 bg-purple-400/10 px-3 py-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />

                        <span className="text-[10px] font-bold uppercase tracking-[0.25em] !bg-gradient-to-r from-blue-600 via-cyan-600 to-purple-700 bg-clip-text text-transparent">
                          Virtual Laboratory  
                        </span>
                      </div>

                      {/* Heading */}

                      <h1 className="max-w-2xl text-4xl font-black leading-[1.05] tracking-tight !text-black sm:text-5xl lg:text-6xl">
                        Explore.
                        <br />

                        <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-purple-700 bg-clip-text text-transparent">
                          Experiment.
                        </span>

                        <br />

                        Learn STEM.
                      </h1>

                      {/* Description */}

                      <p className="mt-6 max-w-xl text-sm leading-7 !text-black-100/75 sm:text-base">
                        Perform real-world experiments, build practical
                        skills, and explore Science, Technology, Engineering
                        and Mathematics — directly from your browser. 
                      </p>

                      {/* Buttons */}

                      <div className="mt-7 flex flex-wrap items-center gap-3">

                        {/* START EXPLORING */}

                        <button
                          type="button"
                          onClick={handleStartExploring}
                          className="group/start inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-pink-500 px-5 py-3.5 text-sm font-bold !text-[#02101f] shadow-lg shadow-cyan-950/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-cyan-500/20"
                        >
                          Start Exploring

                          <FontAwesomeIcon
                            icon={faArrowRight}
                            className="transition duration-300 group-hover/start:translate-x-1"
                          />
                        </button>

                        {/* BROWSE COURSES */}

                        <button
                          type="button"
                          onClick={() => navigate("/courses")}
                          className="inline-flex items-center gap-2 rounded-xl border border-black/50 bg-white/5 px-5 py-3.5 text-sm font-semibold !text-black backdrop-blur transition duration-300 hover:border-pink-400/40 hover:bg-white/10"
                        >
                          <FontAwesomeIcon icon={faBookOpen} />

                          Browse Courses
                        </button>

                      </div>
                    </div>
                  </div>
                </section>

                {/* ================= LABS ================= */}

                <section className="mt-10">

                  <div className="mb-5 flex items-end justify-between gap-4">

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-cyan-400">
                        Explore Subjects
                      </p>

                      <h2 className="mt-2 text-2xl font-black tracking-tight">
                        Select a Lab
                      </h2>

                      <p className={`mt-1 text-sm ${mutedText}`}>
                        Choose a subject and start exploring.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate("/experiments")}
                      className="hidden items-center gap-2 text-sm font-semibold text-cyan-400 transition hover:text-cyan-300 sm:flex"
                    >
                      View All

                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="text-xs"
                      />
                    </button>

                  </div>

                  <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">

                    {labs.map((lab) => (
                      <button
                        key={lab.title}
                        type="button"
                        onClick={() => navigate("/lab-manuals")}
                        className={`group relative overflow-hidden rounded-2xl border ${borderColor} ${cardBackground} p-2 text-left shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-cyan-400/50 hover:shadow-xl hover:shadow-cyan-950/20`}
                      >

                        <div className="relative h-32 overflow-hidden rounded-xl">

                          <img
                            src={lab.image}
                            alt={lab.title}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                          />

                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                          <div className="absolute bottom-3 left-3 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/30 !text-white backdrop-blur">

                            <FontAwesomeIcon
                              icon={
                                lab.title === "Physics Lab"
                                  ? faBolt
                                  : lab.title === "Chemistry Lab"
                                    ? faFlask
                                    : lab.title === "Biology Lab"
                                      ? faSeedling
                                      : lab.title === "Mathematics Lab"
                                        ? faCalculator
                                        : faRobot
                              }
                              className="text-xs"
                            />

                          </div>
                        </div>

                        <div className="p-3">

                          <h3 className="text-sm font-bold transition group-hover:text-cyan-400">
                            {lab.title}
                          </h3>

                          <p
                            className={`mt-1.5 text-xs leading-5 ${mutedText}`}
                          >
                            {lab.description}
                          </p>

                          <div className="mt-4 flex items-center justify-between">

                            <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                              Explore
                            </span>

                            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-current/10 bg-cyan-400/5 text-cyan-400 transition group-hover:bg-cyan-400 group-hover:text-[#02101f]">
                              <FontAwesomeIcon
                                icon={faArrowRight}
                                className="text-[10px]"
                              />
                            </span>

                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* ================= POPULAR EXPERIMENTS ================= */}

                <section className="mt-11">

                  <div className="mb-5 flex items-end justify-between gap-4">

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-cyan-400">
                        Hands-on Learning
                      </p>

                      <h2 className="mt-2 text-2xl font-black tracking-tight">
                        Popular Experiments
                      </h2>

                      <p className={`mt-1 text-sm ${mutedText}`}>
                        Continue with experiments students love.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate("/experiments")}
                      className="hidden items-center gap-2 text-sm font-semibold text-cyan-400 transition hover:text-cyan-300 sm:flex"
                    >
                      View All

                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="text-xs"
                      />
                    </button>

                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    {popularExperiments.map((experiment) => (
                      <button
                        key={experiment.title}
                        type="button"
                        onClick={() => {
                          if (experiment.title === "Ohm's Law") {
                            navigate("/experiments/ohms-law");
                          } else {
                            navigate("/experiments");
                          }
                        }}
                        className={`group overflow-hidden rounded-2xl border ${borderColor} ${cardBackground} text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-xl hover:shadow-blue-950/20`}
                      >

                        <div className="relative h-48 overflow-hidden">

                          <img
                            src={experiment.image}
                            alt={experiment.title}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />

                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                          <div className="absolute left-4 top-4 flex items-center gap-2">

                            <span className="rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider !text-white backdrop-blur">
                              {experiment.subject}
                            </span>

                            <span className="rounded-full border border-white/10 bg-black/25 px-2.5 py-1 text-[10px] font-semibold !text-white/80 backdrop-blur">
                              {experiment.difficulty}
                            </span>

                          </div>

                          <div className="absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/30 !text-cyan-300 backdrop-blur">
                            <FontAwesomeIcon icon={experiment.icon} />
                          </div>
                        </div>

                        <div className="p-5">

                          <div className="flex items-start justify-between gap-3">

                            <h3 className="text-lg font-bold transition group-hover:text-cyan-400">
                              {experiment.title}
                            </h3>

                            <FontAwesomeIcon
                              icon={faArrowRight}
                              className="mt-1 text-sm text-slate-500 transition duration-300 group-hover:translate-x-1 group-hover:text-cyan-400"
                            />
                          </div>

                          <p
                            className={`mt-2 text-sm leading-6 ${mutedText}`}
                          >
                            {experiment.description}
                          </p>

                          <div
                            className={`mt-5 flex items-center gap-4 border-t pt-4 text-xs ${
                              isDark
                                ? "border-blue-900/50 text-slate-500"
                                : "border-slate-200 text-slate-500"
                            }`}
                          >

                            <span className="flex items-center gap-2">
                              <FontAwesomeIcon icon={faClock} />

                              {experiment.time}
                            </span>

                            <span className="h-1 w-1 rounded-full bg-slate-500" />

                            <span>
                              {experiment.difficulty} level
                            </span>

                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              {/* =====================================================
                  RIGHT COLUMN
              ====================================================== */}

              <aside className="space-y-5">

                {/* ================= QUICK TOOLS ================= */}

                <section
                  className={`rounded-2xl border ${borderColor} ${secondaryBackground} p-5 shadow-sm`}
                >

                  <div className="flex items-center justify-between">

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-400">
                        Shortcuts
                      </p>

                      <h2 className="mt-1 text-lg font-black">
                        Quick Tools
                      </h2>
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-300/10 text-cyan-400">
                      <FontAwesomeIcon icon={faCalculator} />
                    </div>

                  </div>

                  <div className="mt-5 space-y-2.5">

                    {[
                      {
                        title: "Simulation Tools",
                        description: "Open interactive simulators",
                        icon: faMicroscope,
                      },
                      {
                        title: "Lab Manuals",
                        description: "View experiment guides",
                        icon: faBookOpen,
                      },
                      {
                        title: "Calculator",
                        description: "Scientific & graphing tools",
                        icon: faCalculator,
                      },
                      {
                        title: "Notes & Resources",
                        description: "Study material & references",
                        icon: faBookOpen,
                      },
                    ].map((tool) => (
                      <button
                        key={tool.title}
                        type="button"
                        onClick={() => handleQuickTool(tool.title)}
                        className={`group flex w-full items-center gap-4 rounded-xl border ${
                          isDark
                            ? "border-blue-900/50 bg-white-950/40 hover:border-purple-600/60 hover:bg-blue-900/40"
                            : "border-blue-100 bg-white-50/60 hover:border-pink-300 hover:bg-gradient-to-b from-pink-300 to-purple-100 text-slate-800"
                        } p-3 text-left transition`}
                      >

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-400/10 text-cyan-400 transition group-hover:bg-cyan-400/10 group-hover:text-cyan-400">
                          <FontAwesomeIcon
                            icon={tool.icon}
                            className="text-sm"
                          />
                        </div>

                        <div className="min-w-0 flex-1">

                          <p className="text-sm font-semibold">
                            {tool.title}
                          </p>

                          <p
                            className={`mt-0.5 truncate text-[11px] ${mutedText}`}
                          >
                            {tool.description}
                          </p>

                        </div>

                        <FontAwesomeIcon
                          icon={faArrowRight}
                          className={`text-[10px] transition duration-300 group-hover:translate-x-1 ${
                            isDark
                              ? "text-slate-600 group-hover:text-cyan-400"
                              : "text-slate-400 group-hover:text-cyan-500"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </section>

                {/* ================= REAL STUDENT PROGRESS ================= */}

                <section
                  className={`rounded-2xl border ${borderColor} ${cardBackground} p-5 shadow-sm`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-pink-400">
                        Learning Overview
                      </p>
                      <h2 className="mt-1 text-lg font-black">
                        Your Progress
                      </h2>
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                      <FontAwesomeIcon icon={faChartLine} />
                    </div>
                  </div>

                  {progressLoading ? (
                    <p className={`mt-6 text-sm ${mutedText}`}>
                      Loading your progress...
                    </p>
                  ) : progressError ? (
                    <p className="mt-6 text-sm text-red-400" role="alert">
                      {progressError}
                    </p>
                  ) : (
                    <>
                      <div className="mt-6 flex items-center gap-5">
                        <div
                          className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full"
                          style={{
                            background: `conic-gradient(#22d3ee ${progressData.percentage}%, #172b4f ${progressData.percentage}% 100%)`,
                          }}
                        >
                          <div
                            className={`flex h-20 w-20 items-center justify-center rounded-full ${
                              isDark ? "bg-[#071936]" : "bg-white"
                            }`}
                          >
                            <span className="text-2xl font-black">
                              {progressData.percentage}%
                            </span>
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className={`text-xs ${mutedText}`}>
                            Experiments Completed
                          </p>
                          <p className="mt-1 text-2xl font-black">
                            {progressData.completed}
                            <span className={`text-sm font-normal ${mutedText}`}>
                              {" "}/ {progressData.total}
                            </span>
                          </p>

                          <div
                            className={`mt-4 h-1.5 overflow-hidden rounded-full ${
                              isDark ? "bg-blue-950" : "bg-slate-200"
                            }`}
                          >
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-pink-400 to-cyan-400 transition-all duration-700"
                              style={{ width: `${progressData.percentage}%` }}
                            />
                          </div>

                          <p className={`mt-2 text-[10px] ${mutedText}`}>
                            Keep going — you're making progress!
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-cyan-400/10 p-3">
                          <p className={`text-xs ${mutedText}`}>Completed</p>
                          <p className="mt-1 text-xl font-bold text-cyan-400">
                            {progressData.completed}
                          </p>
                        </div>

                        <div className="rounded-xl bg-purple-400/10 p-3">
                          <p className={`text-xs ${mutedText}`}>In Progress</p>
                          <p className="mt-1 text-xl font-bold text-purple-400">
                            {progressData.started}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </section>

                {/* ================= RECENT ACTIVITY ================= */}

                <section
                  className={`rounded-2xl border ${borderColor} ${secondaryBackground} p-5 shadow-sm`}
                >

                  <div className="flex items-center justify-between">

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                        Timeline
                      </p>

                      <h2 className="mt-1 text-lg font-black">
                        Recent Activity
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate("/progress")}
                      className="text-xs font-semibold text-cyan-400 transition hover:text-pink-300"
                    >
                      View All
                    </button>

                  </div>

                  <div className="mt-5 space-y-4">
                    {progressLoading ? (
                      <p className={`text-sm ${mutedText}`}>Loading recent activity...</p>
                    ) : progressError ? (
                      <p className="text-sm text-red-400" role="alert">{progressError}</p>
                    ) : recentActivities.length === 0 ? (
                      <div className={`rounded-xl border border-dashed ${borderColor} p-4 text-center`}>
                        <p className="text-sm font-semibold">No activity yet</p>
                        <p className={`mt-1 text-xs ${mutedText}`}>
                          Start an experiment and your activity will appear here.
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate("/experiments")}
                          className="mt-3 text-xs font-bold text-cyan-400 hover:text-pink-300"
                        >
                          Explore experiments
                        </button>
                      </div>
                    ) : (
                      recentActivities.map((activity, index) => {
                        const subject = activity.experiments?.subject ?? "STEM";
                        const activityIcon =
                          subject === "Physics" ? faBolt :
                          subject === "Chemistry" ? faFlask :
                          subject === "Biology" ? faSeedling : faMicroscope;
                        const activityDate = activity.completed_at ?? activity.started_at;
                        const formattedDate = activityDate
                          ? new Date(activityDate).toLocaleString([], {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "Date unavailable";
                        const isCompleted = activity.status === "completed";

                        return (
                          <div
                            key={`${activity.experiment_id}-${activity.started_at}`}
                            className="group flex items-center gap-3"
                          >
                            <div className="relative">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/10 text-cyan-400 transition group-hover:border-cyan-400/30 group-hover:bg-cyan-400/15">
                                <FontAwesomeIcon icon={activityIcon} className="text-sm" />
                              </div>
                              {index < recentActivities.length - 1 && (
                                <div className={`absolute left-1/2 top-11 h-5 w-px -translate-x-1/2 ${
                                  isDark ? "bg-blue-900/60" : "bg-slate-200"
                                }`} />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold">
                                {isCompleted ? "Completed" : "Started"} {activity.experiments?.title ?? "Experiment"}
                              </p>
                              <p className={`mt-1 truncate text-[11px] ${mutedText}`}>
                                {subject} Lab • {formattedDate}
                              </p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                              isCompleted
                                ? "bg-emerald-400/10 text-emerald-400"
                                : "bg-amber-400/10 text-amber-400"
                            }`}>
                              {isCompleted ? "Done" : "In progress"}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>

                {/* ================= BOTTOM CTA ================= */}

                <section className="group relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#0a2450] via-[#071936] to-[#071326] p-5">

                  <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-cyan-400/10 blur-2xl transition duration-500 group-hover:scale-150" />

                  <div className="relative">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                      <FontAwesomeIcon icon={faFlask} />
                    </div>

                    <h3 className="mt-4 text-base font-bold !text-white">
                      Ready for your next experiment?
                    </h3>

                    <p className="mt-2 text-xs leading-5 !text-slate-400">
                      Discover new virtual labs and build practical STEM skills.
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate("/experiments")}
                      className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-cyan-400 transition hover:text-cyan-300"
                    >
                      Explore Experiments

                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="transition group-hover:translate-x-1"
                      />
                    </button>

                  </div>
                </section>
              </aside>
            </div>
          </div>
        </main>
      </div>

      {/* =========================================================
          FLOATING SIMULATION TOOLS
      ========================================================== */}

      <FloatingSimulationTools
        isOpen={isSimulationToolsOpen}
        onClose={() => setIsSimulationToolsOpen(false)}
      />
    </div>
  );
}

export default Dashboard;