import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

import {
  faArrowRight,
  faBolt,
  faDna,
  faFlask,
  faMagnifyingGlass,
  faScaleBalanced,
  faSeedling,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

type FloatingSimulationToolsProps = {
  isOpen: boolean;
  onClose: () => void;
};

type Simulation = {
  id: number;
  title: string;
  subject: string;
  description: string;
  icon: IconDefinition;
  available: boolean;
  route?: string;
};

const simulations: Simulation[] = [
  {
    id: 1,
    title: "Ohm's Law",
    subject: "Physics",
    description:
      "Explore voltage, current and resistance inside an interactive electrical circuit.",
    icon: faBolt,
    available: true,
    route: "/experiments/ohms-law",
  },
  {
    id: 2,
    title: "Chemical Reactions",
    subject: "Chemistry",
    description:
      "Observe reactants, products and chemical changes through an interactive simulation.",
    icon: faFlask,
    available: false,
  },
  {
    id: 3,
    title: "Plant Biology",
    subject: "Biology",
    description:
      "Explore plant structures, cells and biological processes through simulation.",
    icon: faSeedling,
    available: false,
  },
  {
    id: 4,
    title: "Newton's Laws",
    subject: "Physics",
    description:
      "Experiment with force, mass, acceleration and motion using interactive controls.",
    icon: faScaleBalanced,
    available: false,
  },
  {
    id: 5,
    title: "Human Body Systems",
    subject: "Biology",
    description:
      "Explore major human body systems and understand how they work together.",
    icon: faDna,
    available: false,
  },
];

function FloatingSimulationTools({
  isOpen,
  onClose,
}: FloatingSimulationToolsProps) {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const filteredSimulations = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return simulations;
    }

    return simulations.filter(
      (simulation) =>
        simulation.title.toLowerCase().includes(query) ||
        simulation.subject.toLowerCase().includes(query) ||
        simulation.description.toLowerCase().includes(query),
    );
  }, [search]);

  if (!isOpen) {
    return null;
  }

  const handleOpenSimulation = (simulation: Simulation) => {
    if (!simulation.available || !simulation.route) {
      return;
    }

    onClose();
    navigate(simulation.route);
  };

  return (
    <>
      {/* =========================================================
          OVERLAY
      ========================================================= */}

      <div
        className="fixed inset-0 z-[190] bg-black/45"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* =========================================================
          FLOATING SIMULATION PANEL
      ========================================================= */}

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="simulation-tools-title"
        className="fixed left-1/2 top-[92px] z-[200] w-[440px] max-w-[calc(100vw-24px)] -translate-x-1/2 overflow-hidden rounded-[28px] border border-slate-700/80 bg-[#171b22] shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* =======================================================
            HEADER
        ======================================================= */}

        <div className="flex items-center justify-between border-b border-slate-700/80 px-5 py-4">
          <div className="flex items-center gap-3">
            {/* Utility Icon */}

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10 text-xl text-cyan-400">
              <FontAwesomeIcon icon={faBolt} />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-400">
                STEM Utility
              </p>

              <h2
                id="simulation-tools-title"
                className="mt-0.5 text-lg font-bold text-white"
              >
                Simulation Tools
              </h2>
            </div>
          </div>

          {/* Close */}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close simulation tools"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        {/* =======================================================
            SEARCH
        ======================================================= */}

        <div className="px-5 pt-4">
          <div className="flex h-12 items-center gap-3 rounded-2xl border border-slate-700/80 bg-[#20252d] px-4 transition focus-within:border-cyan-500/50">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="text-sm text-slate-500"
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search simulations..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* =======================================================
            SIMULATION LIST
        ======================================================= */}

        <div className="max-h-[500px] overflow-y-auto px-5 py-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-700">
          <div className="space-y-3">
            {filteredSimulations.map((simulation) => (
              <button
                key={simulation.id}
                type="button"
                disabled={!simulation.available}
                onClick={() =>
                  handleOpenSimulation(simulation)
                }
                className={`group w-full rounded-2xl border p-4 text-left transition ${
                  simulation.available
                    ? "border-slate-700/80 bg-[#20252d] hover:border-cyan-500/50 hover:bg-[#252b34]"
                    : "cursor-default border-slate-800 bg-[#1c2027] opacity-55"
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* =================================================
                      ICON
                  ================================================= */}

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-lg ${
                      simulation.available
                        ? "border-cyan-400/20 bg-cyan-500/10 text-cyan-400"
                        : "border-slate-700 bg-slate-800 text-slate-500"
                    }`}
                  >
                    <FontAwesomeIcon icon={simulation.icon} />
                  </div>

                  {/* =================================================
                      CONTENT
                  ================================================= */}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3
                        className={`truncate text-sm font-bold ${
                          simulation.available
                            ? "text-white"
                            : "text-slate-400"
                        }`}
                      >
                        {simulation.title}
                      </h3>

                      {/* Status */}

                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-wide ${
                          simulation.available
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-slate-800 text-slate-500"
                        }`}
                      >
                        {simulation.available
                          ? "Available"
                          : "Coming Soon"}
                      </span>
                    </div>

                    {/* Subject */}

                    <p
                      className={`mt-1 text-[11px] font-medium ${
                        simulation.available
                          ? "text-cyan-400"
                          : "text-slate-500"
                      }`}
                    >
                      {simulation.subject}
                    </p>

                    {/* Description */}

                    <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-slate-500">
                      {simulation.description}
                    </p>
                  </div>

                  {/* =================================================
                      ARROW
                  ================================================= */}

                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                      simulation.available
                        ? "border-cyan-500/20 bg-cyan-500/10 text-cyan-400 group-hover:border-cyan-400/40 group-hover:bg-cyan-500/20"
                        : "border-slate-800 bg-slate-800/50 text-slate-600"
                    }`}
                  >
                    <FontAwesomeIcon
                      icon={faArrowRight}
                      className="text-sm"
                    />
                  </div>
                </div>
              </button>
            ))}

            {/* =====================================================
                EMPTY SEARCH STATE
            ===================================================== */}

            {filteredSimulations.length === 0 && (
              <div className="rounded-2xl border border-slate-800 bg-[#1c2027] px-5 py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 text-slate-500">
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                  />
                </div>

                <h3 className="mt-4 text-sm font-bold text-white">
                  No simulations found
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Try searching for another simulation or
                  subject.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* =======================================================
            FOOTER
        ======================================================= */}

        <div className="flex items-center justify-between border-t border-slate-700/80 bg-[#14181e] px-5 py-3">
          <p className="text-[11px] text-slate-500">
            Interactive STEM simulations
          </p>

          <p className="text-[11px] font-semibold text-cyan-400">
            {simulations.filter(
              (simulation) => simulation.available,
            ).length}{" "}
            available
          </p>
        </div>
      </section>
    </>
  );
}

export default FloatingSimulationTools;