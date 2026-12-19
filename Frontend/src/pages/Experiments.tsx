
import { useEffect, useMemo, useState } from "react";
import { getExperiments } from "../services/experimentService";
import type { Experiment } from "../types/experiment";

const subjects = [
  "All Subjects",
  "Physics",
  "Chemistry",
  "Biology",
  "Mathematics",
  "Engineering",
];

const difficulties = [
  "All Levels",
  "Beginner",
  "Intermediate",
  "Advanced",
];

export default function Experiments() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] =
    useState("All Subjects");
  const [selectedDifficulty, setSelectedDifficulty] =
    useState("All Levels");

  // FETCH REAL DATA FROM SUPABASE

  useEffect(() => {
    async function loadExperiments() {
      try {
        setLoading(true);
        setError("");

        const data = await getExperiments();
        setExperiments(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load experiments."
        );
      } finally {
        setLoading(false);
      }
    }

    loadExperiments();
  }, []);

  // SEARCH AND FILTER LOGIC

  const filteredExperiments = useMemo(() => {
    return experiments.filter((experiment) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        experiment.title.toLowerCase().includes(searchText) ||
        experiment.description.toLowerCase().includes(searchText) ||
        experiment.subject.toLowerCase().includes(searchText);

      const matchesSubject =
        selectedSubject === "All Subjects" ||
        experiment.subject === selectedSubject;

      const matchesDifficulty =
        selectedDifficulty === "All Levels" ||
        experiment.difficulty === selectedDifficulty;

      return (
        matchesSearch &&
        matchesSubject &&
        matchesDifficulty
      );
    });
  }, [experiments, search, selectedSubject, selectedDifficulty]);

  // CLEAR ALL FILTERS

  function clearFilters() {
    setSearch("");
    setSelectedSubject("All Subjects");
    setSelectedDifficulty("All Levels");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold">
          Loading experiments...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
        <p className="text-center text-red-500">
          Unable to load experiments: {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADER */}

        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-cyan-500">
            Virtual STEM Lab
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            Explore Experiments
          </h1>

          <p className="mt-3 text-slate-500">
            Discover, experiment and learn through interactive STEM activities.
          </p>
        </div>

        {/* SEARCH AND FILTERS */}

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">

          <div className="mb-5">
            <h2 className="text-lg font-bold">
              Find Your Experiment
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Search and filter experiments by subject or difficulty.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

            {/* SEARCH */}

            <div>
              <label
                htmlFor="experiment-search"
                className="mb-2 block text-sm font-semibold"
              >
                Search Experiments
              </label>

              <input
                id="experiment-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or keyword..."
                className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-600"
              />
            </div>

            {/* SUBJECT FILTER */}

            <div>
              <label
                htmlFor="subject-filter"
                className="mb-2 block text-sm font-semibold"
              >
                Subject
              </label>

              <select
                id="subject-filter"
                value={selectedSubject}
                onChange={(event) =>
                  setSelectedSubject(event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-cyan-500 dark:border-slate-600 dark:bg-slate-900"
              >
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>

            {/* DIFFICULTY FILTER */}

            <div>
              <label
                htmlFor="difficulty-filter"
                className="mb-2 block text-sm font-semibold"
              >
                Difficulty
              </label>

              <select
                id="difficulty-filter"
                value={selectedDifficulty}
                onChange={(event) =>
                  setSelectedDifficulty(event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-cyan-500 dark:border-slate-600 dark:bg-slate-900"
              >
                {difficulties.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* FILTER SUMMARY */}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">

            <p className="text-sm text-slate-500">
              Showing{" "}
              <strong className="text-cyan-600">
                {filteredExperiments.length}
              </strong>{" "}
              of {experiments.length} experiments
            </p>

            <button
              onClick={clearFilters}
              className="rounded-lg border border-cyan-500 px-4 py-2 text-sm font-semibold text-cyan-600 transition hover:bg-cyan-500/10"
            >
              Clear Filters
            </button>

          </div>
        </section>

        {/* EXPERIMENTS HEADING */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">
            Available Experiments
          </h2>

          <span className="rounded-full bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-600">
            {filteredExperiments.length} Experiments
          </span>
        </div>

        {/* EXPERIMENT CARDS */}

        {filteredExperiments.length === 0 ? (
          <div className="rounded-2xl border border-slate-300 p-10 text-center dark:border-slate-700">
            <div className="mb-3 text-4xl">🔍</div>

            <h3 className="text-xl font-semibold">
              No experiments found
            </h3>

            <p className="mt-2 text-slate-500">
              Try changing your search or filter options.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-3 font-semibold text-white"
            >
              Show All Experiments
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {filteredExperiments.map((experiment) => (
              <article
                key={experiment.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
              >

                {/* EXPERIMENT IMAGE */}

                {experiment.image_url ? (
                  <img
                    src={experiment.image_url}
                    alt={experiment.title}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-gradient-to-br from-indigo-600 to-cyan-500 text-5xl text-white">
                    ⚗️
                  </div>
                )}

                <div className="p-5">

                  {/* SUBJECT AND DIFFICULTY */}

                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-600">
                      {experiment.subject}
                    </span>

                    <span className="rounded-full bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-600">
                      {experiment.difficulty}
                    </span>
                  </div>

                  {/* TITLE */}

                  <h3 className="text-lg font-bold">
                    {experiment.title}
                  </h3>

                  {/* DESCRIPTION */}

                  <p className="mt-2 line-clamp-3 text-sm text-slate-500">
                    {experiment.description}
                  </p>

                  {/* EXPERIMENT INFO */}

                  <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
                    <span>
                      ⏱ {experiment.duration_minutes} minutes
                    </span>

                    <span>
                      {experiment.materials.length} materials
                    </span>
                  </div>

                  {/* DETAILS BUTTON */}

                  <button
                    onClick={() => {
                      window.location.href =
                        `/experiments/${experiment.slug}`;
                    }}
                    className="mt-5 w-full rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-3 font-semibold text-white transition hover:opacity-90"
                  >
                    View Experiment →
                  </button>

                </div>
              </article>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}
