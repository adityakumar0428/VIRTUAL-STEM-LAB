import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faBolt, faVial, faSeedling, faScaleBalanced, faFlask,
  faMagnifyingGlass, faClock, faArrowRight, faRotate,
} from "@fortawesome/free-solid-svg-icons";

import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";
import { getExperiments } from "../services/experimentService";
import { getExperimentProgress, type ExperimentProgress } from "../services/progressService";
import type { Experiment, ExperimentSubject } from "../types/experiment";

const subjects = ["All", "Physics", "Chemistry", "Biology", "Mathematics", "Engineering"] as const;
type SubjectFilter = (typeof subjects)[number];

const subjectVisuals: Record<ExperimentSubject, { icon: IconDefinition; gradient: string }> = {
  Physics: { icon: faBolt, gradient: "from-cyan-600/40 to-blue-700/70" },
  Chemistry: { icon: faVial, gradient: "from-purple-600/50 to-fuchsia-700/70" },
  Biology: { icon: faSeedling, gradient: "from-emerald-600/50 to-teal-700/70" },
  Mathematics: { icon: faScaleBalanced, gradient: "from-blue-600/50 to-indigo-700/70" },
  Engineering: { icon: faFlask, gradient: "from-orange-500/50 to-pink-700/70" },
};

function progressPercent(progress: ExperimentProgress | null) {
  if (!progress) return 0;
  return progress.status === "completed" ? 100 : 50;
}

function difficultyLabel(difficulty: Experiment["difficulty"]) {
  if (difficulty === "Beginner") return "Easy";
  if (difficulty === "Intermediate") return "Medium";
  return "Hard";
}

export default function Experiments() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, ExperimentProgress | null>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState<SubjectFilter>("All");

  const loadExperiments = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getExperiments();
      setExperiments(data);
      const rows = await Promise.all(data.map(async (experiment) => {
        try {
          return [experiment.id, await getExperimentProgress(experiment.id)] as const;
        } catch {
          return [experiment.id, null] as const;
        }
      }));
      setProgressMap(Object.fromEntries(rows) as Record<string, ExperimentProgress | null>);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load experiments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadExperiments(); }, []);

  const filteredExperiments = useMemo(() => {
    const term = search.trim().toLowerCase();
    return experiments.filter((experiment) => {
      const matchesSubject = subject === "All" || experiment.subject === subject;
      const matchesSearch =
        experiment.title.toLowerCase().includes(term) ||
        experiment.subject.toLowerCase().includes(term) ||
        experiment.description.toLowerCase().includes(term);
      return matchesSubject && matchesSearch;
    });
  }, [experiments, search, subject]);

  const clearFilters = () => { setSearch(""); setSubject("All"); };
  const openExperiment = (experiment: Experiment) => {
    const slug = experiment.slug.toLowerCase();
    const title = experiment.title.toLowerCase();

    // Keep the original interactive lab pages for these experiments.
    if (slug === "ohms-law-experiment" || slug === "ohms-law" || title.includes("ohm's law")) {
      navigate("/experiments/ohms-law");
      return;
    }

    if (slug === "chemical-reactions" || title.includes("chemical reactions")) {
      navigate("/experiments/chemical-reactions");
      return;
    }

    // All other experiments open their database-powered detail page.
    navigate(`/experiments/${experiment.slug}`);
  };
  const background = isDark ? "bg-[#020617] text-white" : "bg-[#f4f8ff] text-slate-900";

  if (loading || error) {
    return (
      <div className={`min-h-screen ${background}`}>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="min-w-0 flex-1">
            <TopNav />
            <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6">
              {loading ? (
                <>
                  <FontAwesomeIcon icon={faFlask} className="text-4xl text-cyan-400" />
                  <p className="text-lg font-semibold">Loading experiments...</p>
                </>
              ) : (
                <>
                  <p className="max-w-xl text-center text-red-500">Unable to load experiments: {error}</p>
                  <button onClick={() => void loadExperiments()} className="rounded-xl bg-cyan-500 px-5 py-3 font-bold text-slate-950">
                    <FontAwesomeIcon icon={faRotate} className="mr-2" />Try Again
                  </button>
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${background}`}>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <TopNav />

          <section className={`border-b ${isDark ? "border-blue-950/60 bg-[#020b1c]" : "border-blue-100 bg-white"}`}>
            <div className="flex flex-col gap-6 px-5 py-8 lg:flex-row lg:items-center lg:justify-between lg:px-8">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">🧪 Virtual Laboratory</p>
                <h1 className="mt-3 text-4xl font-black tracking-tight">Experiments</h1>
                <p className={`mt-2 max-w-2xl ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                  Explore interactive STEM experiments and improve your practical knowledge.
                </p>
              </div>
              <div className={`flex items-center gap-4 rounded-2xl border px-5 py-4 ${isDark ? "border-blue-900/60 bg-[#071936]" : "border-blue-100 bg-white shadow-sm"}`}>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${isDark ? "bg-cyan-500/10" : "bg-cyan-50"}`}>
                  <FontAwesomeIcon icon={faFlask} className="text-xl text-cyan-400" />
                </div>
                <div>
                  <p className="text-2xl font-black">{experiments.length}</p>
                  <p className="text-xs text-slate-500">Available Experiments</p>
                </div>
              </div>
            </div>
          </section>

          <div className="p-5 lg:p-8">
            <section className="mb-9">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className={`flex max-w-2xl flex-1 items-center gap-3 rounded-2xl border px-5 py-4 ${isDark ? "border-blue-900/60 bg-[#071936]" : "border-blue-100 bg-white shadow-sm"}`}>
                  <FontAwesomeIcon icon={faMagnifyingGlass} className={isDark ? "text-slate-500" : "text-slate-400"} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search experiments..."
                    className={`w-full bg-transparent text-sm outline-none ${isDark ? "text-white placeholder:text-slate-500" : "text-slate-800 placeholder:text-slate-400"}`}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((item) => (
                    <button key={item} type="button" onClick={() => setSubject(item)}
                      className={`rounded-xl border px-5 py-2.5 text-sm font-semibold transition ${subject === item
                          ? "border-cyan-400 bg-cyan-500 text-[#02101f]"
                          : isDark
                            ? "border-blue-900/60 bg-[#071936] text-slate-300 hover:border-cyan-400 hover:text-cyan-400"
                            : "border-blue-100 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600"
                        }`}>{item}</button>
                  ))}
                </div>
              </div>
            </section>

            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold">Explore Experiments</h2>
                  <p className={`mt-1 text-sm ${isDark ? "text-slate-500" : "text-slate-500"}`}>
                    Showing {filteredExperiments.length} of {experiments.length} experiments
                  </p>
                </div>
                {(search || subject !== "All") && (
                  <button onClick={clearFilters} className="rounded-lg border border-cyan-500 px-4 py-2 text-sm font-semibold text-cyan-500 hover:bg-cyan-500/10">
                    Clear Filters
                  </button>
                )}
              </div>

              {filteredExperiments.length === 0 ? (
                <div className={`rounded-2xl border p-12 text-center ${isDark ? "border-blue-900/60 bg-[#071936]" : "border-blue-100 bg-white"}`}>
                  <FontAwesomeIcon icon={faFlask} className="mb-4 text-4xl text-cyan-400" />
                  <h3 className="text-xl font-bold">No experiments found</h3>
                  <p className={`mt-2 text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>Try another search or select a different subject.</p>
                  <button onClick={clearFilters} className="mt-5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-3 font-semibold text-white">Show All Experiments</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 2xl:grid-cols-3">
                  {filteredExperiments.map((experiment) => {
                    const visual = subjectVisuals[experiment.subject];
                    const percent = progressPercent(progressMap[experiment.id] ?? null);
                    const difficulty = difficultyLabel(experiment.difficulty);
                    return (
                      <article key={experiment.id}
                        className={`group overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1 ${isDark
                            ? "border-blue-900/60 bg-[#071936] hover:border-cyan-500/50 hover:shadow-xl hover:shadow-blue-950/40"
                            : "border-blue-100 bg-white shadow-sm hover:border-blue-300 hover:shadow-xl hover:shadow-blue-100"
                          }`}>
                        <div className={`relative h-48 overflow-hidden bg-gradient-to-br ${visual.gradient}`}>
                          {experiment.image_url && <img src={experiment.image_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
                          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.08),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.08),transparent_30%)]" />
                          <div className="relative flex h-full flex-col justify-between p-5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full border border-white/20 bg-black/10 px-3 py-1.5 text-xs font-bold text-white">{experiment.subject.toUpperCase()}</span>
                              <span className={`rounded-full border px-3 py-1.5 text-xs font-bold ${difficulty === "Easy" ? "border-emerald-300/30 bg-emerald-500/10 text-emerald-300" :
                                  difficulty === "Medium" ? "border-yellow-300/30 bg-yellow-500/10 text-yellow-300" :
                                    "border-red-300/30 bg-red-500/10 text-red-300"
                                }`}>{difficulty}</span>
                            </div>
                            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-5xl text-cyan-300 backdrop-blur">
                              <FontAwesomeIcon icon={visual.icon} />
                            </div>
                          </div>
                        </div>

                        <div className="p-5">
                          <div className="flex items-start justify-between gap-4">
                            <h3 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>{experiment.title}</h3>
                            <span className={`flex shrink-0 items-center gap-1.5 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                              <FontAwesomeIcon icon={faClock} />{experiment.duration_minutes} min
                            </span>
                          </div>
                          <p className={`mt-3 min-h-[72px] text-sm leading-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}>{experiment.description}</p>

                          <div className="mt-5">
                            <div className="mb-2 flex justify-between text-xs">
                              <span className="text-slate-500">Progress</span>
                              <span className="font-bold text-cyan-400">{percent}%</span>
                            </div>
                            <div className={`h-2 overflow-hidden rounded-full ${isDark ? "bg-blue-950" : "bg-blue-100"}`}>
                              <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all" style={{ width: `${percent}%` }} />
                            </div>
                          </div>

                          <button type="button" onClick={() => openExperiment(experiment)}
                            className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${isDark
                                ? "border-cyan-500/40 bg-cyan-500/5 text-cyan-400 hover:bg-cyan-500 hover:text-[#02101f]"
                                : "border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                              }`}>
                            {percent === 100 ? "View Experiment" : "Open Experiment"}
                            <FontAwesomeIcon icon={faArrowRight} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
