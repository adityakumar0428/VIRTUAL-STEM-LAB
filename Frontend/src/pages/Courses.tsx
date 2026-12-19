import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faAtom, faFlask, faDna, faCalculator, faMicrochip,
  faMagnifyingGlass, faArrowRight, faChartLine, faBookOpen,
} from "@fortawesome/free-solid-svg-icons";

import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";

type Subject = "Physics" | "Chemistry" | "Biology" | "Mathematics" | "Engineering";
type ExperimentRow = { id: string; title: string; subject: Subject; status: "published" };
type ProgressRow = { experiment_id: string; status: "started" | "completed" };

interface Course {
  id: Subject;
  name: string;
  description: string;
  lessons: number;
  progress: number;
  completed: number;
  icon: IconDefinition;
  gradient: string;
}

const courseConfig: Record<Subject, { description: string; icon: IconDefinition; gradient: string }> = {
  Physics: { description: "Explore mechanics, electricity, waves and motion through practical experiments.", icon: faAtom, gradient: "from-blue-600 to-cyan-500" },
  Chemistry: { description: "Learn reactions, acids, bases and atomic structure through laboratory activities.", icon: faFlask, gradient: "from-purple-600 to-pink-500" },
  Biology: { description: "Discover cells, plants, organisms and the foundations of life science.", icon: faDna, gradient: "from-emerald-600 to-green-400" },
  Mathematics: { description: "Explore mathematical concepts and practical problem-solving activities.", icon: faCalculator, gradient: "from-orange-600 to-yellow-400" },
  Engineering: { description: "Explore engineering principles, systems and hands-on STEM activities.", icon: faMicrochip, gradient: "from-indigo-600 to-violet-500" },
};

const filters = ["All", "Physics", "Chemistry", "Biology", "Mathematics", "Engineering"] as const;
type CourseFilter = (typeof filters)[number];

function Courses() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [experiments, setExperiments] = useState<ExperimentRow[]>([]);
  const [progressRows, setProgressRows] = useState<ProgressRow[]>([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<CourseFilter>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadCourseData() {
      setLoading(true);
      setError("");
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!user) throw new Error("Please log in to view your learning courses.");

        const [experimentsResult, progressResult] = await Promise.all([
          supabase.from("experiments").select("id, title, subject, status").eq("status", "published"),
          supabase.from("experiment_progress").select("experiment_id, status").eq("user_id", user.id),
        ]);
        if (experimentsResult.error) throw experimentsResult.error;
        if (progressResult.error) throw progressResult.error;

        if (isMounted) {
          setExperiments((experimentsResult.data ?? []) as ExperimentRow[]);
          setProgressRows((progressResult.data ?? []) as ProgressRow[]);
        }
      } catch (err) {
        if (isMounted) setError(err instanceof Error ? err.message : "Unable to load course information.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadCourseData();
    return () => { isMounted = false; };
  }, []);

  // Course cards are subject groupings of published experiments until a dedicated
  // courses/lessons/enrollments schema is added. Progress is completed experiments / total.
  const courses = useMemo<Course[]>(() => {
    const subjects: Subject[] = ["Physics", "Chemistry", "Biology", "Mathematics", "Engineering"];
    return subjects.map((subject) => {
      const subjectExperiments = experiments.filter((item) => item.subject === subject);
      const ids = new Set(subjectExperiments.map((item) => item.id));
      const completedIds = new Set(progressRows
        .filter((row) => row.status === "completed" && ids.has(row.experiment_id))
        .map((row) => row.experiment_id));
      const config = courseConfig[subject];
      return {
        id: subject,
        name: subject,
        description: config.description,
        lessons: subjectExperiments.length,
        progress: subjectExperiments.length ? Math.round(completedIds.size / subjectExperiments.length * 100) : 0,
        completed: completedIds.size,
        icon: config.icon,
        gradient: config.gradient,
      };
    }).filter((course) => course.lessons > 0);
  }, [experiments, progressRows]);

  const filteredCourses = useMemo(() => {
    const searchText = search.toLowerCase().trim();
    return courses.filter((course) =>
      (activeFilter === "All" || course.name === activeFilter) &&
      (course.name.toLowerCase().includes(searchText) || course.description.toLowerCase().includes(searchText)),
    );
  }, [courses, activeFilter, search]);

  const completedExperiments = new Set(
    progressRows.filter((row) => row.status === "completed").map((row) => row.experiment_id),
  );
  const validCompletedCount = experiments.filter((item) => completedExperiments.has(item.id)).length;
  const overallProgress = experiments.length ? Math.round(validCompletedCount / experiments.length * 100) : 0;

  const openExperiments = () => navigate("/experiments");

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-[#020b1c] text-white" : "bg-[#f4f8ff] text-slate-900"}`}>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <TopNav />
          <header className={`border-b px-5 py-6 backdrop-blur-xl transition-colors duration-300 lg:px-8 ${isDark ? "border-blue-950/60 bg-[#06142d]/90" : "border-blue-100 bg-white/90"}`}>
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">Learning Center</p>
                <h1 className={`mt-2 text-4xl font-black tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>Courses</h1>
                <p className={`mt-2 text-sm ${isDark ? "text-slate-400" : "text-slate-600"}`}>Build your STEM knowledge through interactive learning activities.</p>
              </div>
              <div className={`flex items-center gap-4 rounded-2xl border px-5 py-4 ${isDark ? "border-blue-900/60 bg-[#071936]" : "border-blue-100 bg-white shadow-sm"}`}>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${isDark ? "bg-cyan-500/10" : "bg-cyan-50"}`}>
                  <FontAwesomeIcon icon={faChartLine} className="text-xl text-cyan-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Your Progress</p>
                  <p className="mt-1 text-2xl font-black text-cyan-400">{loading ? "—" : `${overallProgress}%`}</p>
                  <p className="text-[11px] text-slate-500">{loading ? "Loading..." : `${validCompletedCount} of ${experiments.length} experiments completed`}</p>
                </div>
              </div>
            </div>
          </header>

          <div className="p-5 lg:p-8">
            {error && <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>}

            <section className="mb-9">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className={`flex w-full max-w-2xl items-center gap-3 rounded-2xl border px-5 py-4 ${isDark ? "border-blue-900/60 bg-[#071936]" : "border-blue-100 bg-white shadow-sm"}`}>
                  <FontAwesomeIcon icon={faMagnifyingGlass} className={isDark ? "text-slate-500" : "text-slate-400"} />
                  <input type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search courses..." className={`w-full bg-transparent text-sm outline-none ${isDark ? "text-white placeholder:text-slate-500" : "text-slate-800 placeholder:text-slate-400"}`} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {filters.map((filter) => (
                    <button key={filter} type="button" onClick={() => setActiveFilter(filter)} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${activeFilter === filter ? "border-cyan-400 bg-cyan-500 text-[#02101f]" : isDark ? "border-blue-900/60 bg-[#071936] text-slate-300 hover:border-cyan-400 hover:text-cyan-400" : "border-blue-100 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600"}`}>
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section>
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <h2 className={`text-2xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>Explore Courses</h2>
                  <p className={`mt-1 text-sm ${isDark ? "text-slate-500" : "text-slate-500"}`}>Choose a subject and continue learning.</p>
                </div>
                <span className="hidden text-sm text-slate-500 sm:block">{loading ? "Loading..." : `${filteredCourses.length} courses`}</span>
              </div>

              {loading ? (
                <div className={`rounded-2xl border p-12 text-center text-sm text-slate-500 ${isDark ? "border-blue-900/60 bg-[#071936]" : "border-blue-100 bg-white shadow-sm"}`}>Loading courses from your lab...</div>
              ) : filteredCourses.length === 0 ? (
                <div className={`rounded-2xl border p-12 text-center ${isDark ? "border-blue-900/60 bg-[#071936]" : "border-blue-100 bg-white shadow-sm"}`}>
                  <FontAwesomeIcon icon={faBookOpen} className="mb-4 text-4xl text-cyan-400" />
                  <h3 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>{courses.length === 0 ? "No courses available yet" : "No courses found"}</h3>
                  <p className={`mt-2 text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>{courses.length === 0 ? "Published experiment subjects will appear here as learning courses." : "Try another search or choose a different subject."}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 2xl:grid-cols-3">
                  {filteredCourses.map((course) => (
                    <article key={course.id} className={`group overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1 ${isDark ? "border-blue-900/60 bg-[#071936] hover:border-cyan-500/50 hover:shadow-xl hover:shadow-blue-950/40" : "border-blue-100 bg-white shadow-sm hover:border-blue-300 hover:shadow-xl hover:shadow-blue-100"}`}>
                      <div className={`relative h-36 overflow-hidden bg-gradient-to-br ${course.gradient}`}>
                        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
                        <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-black/10 blur-2xl" />
                        <div className="relative flex h-full items-center justify-between px-6">
                          <div>
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl text-white backdrop-blur-sm"><FontAwesomeIcon icon={course.icon} /></div>
                            <h3 className="text-2xl font-black text-white">{course.name}</h3>
                          </div>
                          <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
                            <p className="text-xs text-white/70">Experiments</p>
                            <p className="mt-1 text-xl font-black text-white">{course.lessons}</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-5">
                        <p className={`min-h-[52px] text-sm leading-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}>{course.description}</p>
                        <div className="mt-6">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Course Progress</span>
                            <span className="text-sm font-bold text-cyan-400">{course.progress}%</span>
                          </div>
                          <div className={`h-2 overflow-hidden rounded-full ${isDark ? "bg-blue-950/80" : "bg-blue-100"}`}>
                            <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 transition-all duration-500" style={{ width: `${course.progress}%` }} />
                          </div>
                          <p className="mt-2 text-xs text-slate-500">{course.completed} of {course.lessons} experiments completed</p>
                        </div>
                        <button type="button" onClick={openExperiments} className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${isDark ? "border-cyan-500/40 bg-cyan-500/5 text-cyan-400 hover:bg-cyan-500 hover:text-[#02101f]" : "border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"}`}>
                          <FontAwesomeIcon icon={faBookOpen} />
                          <span>Explore {course.name} Experiments</span>
                          <FontAwesomeIcon icon={faArrowRight} className="transition-transform group-hover:translate-x-1" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className={`relative mt-8 overflow-hidden rounded-2xl border p-6 lg:p-8 ${isDark ? "border-blue-900/60 bg-gradient-to-r from-blue-950/80 to-cyan-950/50" : "border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50"}`}>
              <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-400">Keep Learning</p>
                  <h2 className={`mt-2 text-2xl font-black ${isDark ? "text-white" : "text-slate-900"}`}>Build your STEM skills step by step.</h2>
                  <p className={`mt-2 max-w-2xl text-sm ${isDark ? "text-slate-400" : "text-slate-600"}`}>Continue your experiments, explore new subjects and track your progress.</p>
                </div>
                <button type="button" onClick={openExperiments} className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl">
                  Explore Learning <FontAwesomeIcon icon={faArrowRight} />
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

export default Courses;
