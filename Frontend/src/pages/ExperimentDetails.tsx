
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { getExperimentBySlug } from "../services/experimentService";
import type { Experiment } from "../types/experiment";

import {
  getExperimentProgress,
  startExperiment,
  completeExperiment,
  type ExperimentProgress,
} from "../services/progressService";

export default function ExperimentDetails() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [experiment, setExperiment] =
    useState<Experiment | null>(null);

  const [progress, setProgress] =
    useState<ExperimentProgress | null>(null);

  const [loading, setLoading] = useState(true);
  const [progressLoading, setProgressLoading] = useState(false);

  const [error, setError] = useState("");
  const [progressError, setProgressError] = useState("");

  // LOAD EXPERIMENT AND SAVED STUDENT PROGRESS

  useEffect(() => {
    let active = true;

    async function loadExperiment() {
      if (!slug) {
        setError("Experiment URL is invalid.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getExperimentBySlug(slug);
        const savedProgress = await getExperimentProgress(data.id);

        if (active) {
          setExperiment(data);
          setProgress(savedProgress);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load experiment."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadExperiment();

    return () => {
      active = false;
    };
  }, [slug]);

  // START EXPERIMENT

  async function handleStartExperiment() {
    if (!experiment) return;

    try {
      setProgressLoading(true);
      setProgressError("");

      const result = await startExperiment(experiment.id);
      setProgress(result);

      // Open the existing interactive lab after saving progress.
      const experimentName = `${experiment.slug} ${experiment.title}`.toLowerCase();

      if (experimentName.includes("ohm")) {
        navigate("/experiments/ohms-law");
        return;
      }

      if (experimentName.includes("chemical reaction")) {
        navigate("/experiments/chemical-reactions");
        return;
      }
    } catch (err) {
      setProgressError(
        err instanceof Error
          ? err.message
          : "Unable to start experiment."
      );
    } finally {
      setProgressLoading(false);
    }
  }

  // COMPLETE EXPERIMENT

  async function handleCompleteExperiment() {
    if (!experiment) return;

    try {
      setProgressLoading(true);
      setProgressError("");

      const result = await completeExperiment(experiment.id);

      setProgress(result);
    } catch (err) {
      setProgressError(
        err instanceof Error
          ? err.message
          : "Unable to complete experiment."
      );
    } finally {
      setProgressLoading(false);
    }
  }

  // LOADING STATE

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <p className="text-lg font-semibold">
          Loading experiment details...
        </p>
      </main>
    );
  }

  // ERROR STATE

  if (error || !experiment) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
        <h1 className="text-2xl font-bold">
          Experiment Not Found
        </h1>

        <p className="text-center text-slate-500">
          {error || "This experiment is unavailable."}
        </p>

        <Link
          to="/experiments"
          className="rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-3 font-semibold text-white"
        >
          Back to Experiments
        </Link>
      </main>
    );
  }

  // MAIN PAGE

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-5xl">

        {/* BACK BUTTON */}

        <Link
          to="/experiments"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-cyan-600 transition hover:text-purple-600"
        >
          ← Back to Experiments
        </Link>

        {/* EXPERIMENT HEADER */}

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">

          {experiment.image_url ? (
            <img
              src={experiment.image_url}
              alt={experiment.title}
              className="h-64 w-full object-cover md:h-80"
            />
          ) : (
            <div className="flex h-56 items-center justify-center bg-gradient-to-br from-indigo-600 to-cyan-500 text-7xl text-white md:h-72">
              ⚗️
            </div>
          )}

          <div className="p-6 md:p-10">

            {/* SUBJECT AND DIFFICULTY */}

            <div className="mb-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-600">
                {experiment.subject}
              </span>

              <span className="rounded-full bg-purple-500/10 px-4 py-2 text-sm font-semibold text-purple-600">
                {experiment.difficulty}
              </span>
            </div>

            {/* TITLE */}

            <h1 className="text-3xl font-bold md:text-4xl">
              {experiment.title}
            </h1>

            {/* DESCRIPTION */}

            <p className="mt-4 leading-relaxed text-slate-500">
              {experiment.description}
            </p>

            {/* EXPERIMENT INFORMATION */}

            <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-500">
              <span>
                ⏱ {experiment.duration_minutes} minutes
              </span>

              <span>
                🧪 {experiment.materials.length} materials
              </span>
            </div>

          </div>
        </section>

        {/* STUDENT EXPERIMENT PROGRESS */}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">

          <h2 className="text-xl font-bold">
            Your Experiment Progress
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Track your learning progress for this experiment.
          </p>

          {/* PROGRESS ERROR */}

          {progressError && (
            <p
              className="mt-4 text-sm text-red-500"
              role="alert"
            >
              {progressError}
            </p>
          )}

          {/* NOT STARTED */}

          {!progress ? (
            <div className="mt-5">

              <p className="mb-4 text-sm text-slate-500">
                You have not started this experiment yet.
              </p>

              <button
                onClick={handleStartExperiment}
                disabled={progressLoading}
                className="rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {progressLoading
                  ? "Starting..."
                  : "Start Experiment →"}
              </button>

            </div>
          ) : progress.status === "started" ? (

            /* IN PROGRESS */

            <div className="mt-5">

              <span className="inline-flex rounded-full bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-600">
                In Progress
              </span>

              <p className="my-4 text-sm text-slate-500">
                Your progress has been saved. Complete the
                experiment when you finish it.
              </p>

              <button
                onClick={handleCompleteExperiment}
                disabled={progressLoading}
                className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-6 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {progressLoading
                  ? "Saving..."
                  : "Mark as Completed ✓"}
              </button>

            </div>
          ) : (

            /* COMPLETED */

            <div className="mt-5 rounded-xl bg-emerald-500/10 p-5">

              <p className="font-semibold text-emerald-600">
                ✓ Experiment Completed!
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Completed on{" "}
                {progress.completed_at
                  ? new Date(
                      progress.completed_at
                    ).toLocaleDateString()
                  : "Date unavailable"}
              </p>

            </div>
          )}

        </section>

        {/* REQUIRED MATERIALS */}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900 md:p-8">

          <h2 className="text-2xl font-bold">
            Required Materials
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Items required to perform this experiment.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">

            {experiment.materials.map((material, index) => (
              <div
                key={`${index}-${material}`}
                className="flex items-center gap-3 rounded-xl bg-slate-100 p-4 dark:bg-slate-800"
              >
                <span className="text-cyan-500">
                  ✓
                </span>

                <span>{material}</span>
              </div>
            ))}

          </div>

        </section>

        {/* EXPERIMENT PROCEDURE */}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900 md:p-8">

          <h2 className="text-2xl font-bold">
            Experiment Procedure
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Follow these steps in the given order.
          </p>

          <div className="mt-6 space-y-5">

            {experiment.procedure.map((step, index) => (
              <div
                key={`${index}-${step}`}
                className="flex gap-4"
              >

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-cyan-500 font-bold text-white">
                  {index + 1}
                </div>

                <p className="pt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                  {step}
                </p>

              </div>
            ))}

          </div>

        </section>

        {/* SAFETY INSTRUCTIONS */}

        {experiment.safety_notes && (
          <section className="mt-8 rounded-2xl border border-amber-400/40 bg-amber-50 p-6 dark:bg-amber-950/20 md:p-8">

            <h2 className="text-xl font-bold text-amber-800 dark:text-amber-300">
              ⚠️ Safety Instructions
            </h2>

            <p className="mt-3 leading-relaxed text-amber-900 dark:text-amber-100">
              {experiment.safety_notes}
            </p>

          </section>
        )}

        {/* EXPLORE MORE */}

        <div className="mt-8">
          <Link
            to="/experiments"
            className="inline-flex rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 font-semibold text-white transition hover:opacity-90"
          >
            ← Explore More Experiments
          </Link>
        </div>

      </div>
    </main>
  );
}
