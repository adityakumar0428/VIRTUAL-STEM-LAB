import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faBookOpen,
  faBolt,
  faFlask,
  faSeedling,
  faScaleBalanced,
  faVial,
  faHeartPulse,
  faMagnifyingGlass,
  faClock,
  faXmark,
  faListCheck,
  faToolbox,
  faFileLines,
  faGraduationCap,
} from "@fortawesome/free-solid-svg-icons";

import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";

type Subject = "All" | "Physics" | "Chemistry" | "Biology";

type LabManual = {
  id: number;
  title: string;
  subject: Exclude<Subject, "All">;
  duration: string;
  difficulty: "Easy" | "Medium" | "Hard";
  objective: string;
  theory: string;
  apparatus: string[];
  procedure: string[];
  observations: string[];
  icon: typeof faBolt;
};

const manuals: LabManual[] = [
  {
    id: 1,
    title: "Ohm's Law",
    subject: "Physics",
    duration: "15 min",
    difficulty: "Medium",
    objective:
      "Study the relationship between voltage, current and resistance using Ohm's Law.",
    theory:
      "Ohm's Law states that the current flowing through a conductor is directly proportional to the voltage applied across it, provided physical conditions remain constant. The relationship is represented by V = IR.",
    apparatus: [
      "DC Power Supply",
      "Resistor",
      "Ammeter",
      "Voltmeter",
      "Connecting Wires",
      "Switch",
    ],
    procedure: [
      "Connect the resistor, ammeter and switch in series.",
      "Connect the voltmeter across the resistor.",
      "Set the required voltage using the power supply.",
      "Turn on the circuit and record the current.",
      "Repeat the experiment for different voltage values.",
      "Verify the relationship V = IR.",
    ],
    observations: [
      "Current increases when voltage increases.",
      "Resistance remains approximately constant.",
      "The V/I ratio gives the resistance.",
    ],
    icon: faBolt,
  },
  {
    id: 2,
    title: "Chemical Reactions",
    subject: "Chemistry",
    duration: "20 min",
    difficulty: "Medium",
    objective:
      "Observe and identify common types of chemical reactions through a virtual experiment.",
    theory:
      "A chemical reaction involves the transformation of one or more substances into new substances. Reactions can include combination, decomposition, displacement and double displacement reactions.",
    apparatus: [
      "Test Tubes",
      "Beakers",
      "Chemical Samples",
      "Dropper",
      "Safety Goggles",
      "Measuring Cylinder",
    ],
    procedure: [
      "Select the required reactants.",
      "Place the reactants into the virtual apparatus.",
      "Mix the selected substances.",
      "Observe changes such as colour, temperature or gas formation.",
      "Record the observations.",
      "Identify the type of reaction.",
    ],
    observations: [
      "New substances may be formed.",
      "Colour changes can indicate a reaction.",
      "Gas formation may occur in some reactions.",
    ],
    icon: faVial,
  },
  {
    id: 3,
    title: "Plant Biology",
    subject: "Biology",
    duration: "15 min",
    difficulty: "Easy",
    objective:
      "Explore the major structures of a plant cell and understand their functions.",
    theory:
      "Plant cells contain specialized structures such as the cell wall, cell membrane, nucleus, chloroplasts and vacuole.",
    apparatus: [
      "Virtual Microscope",
      "Plant Cell Slide",
      "Microscope",
      "Cell Diagram",
      "Observation Sheet",
    ],
    procedure: [
      "Open the virtual microscope.",
      "Place the plant cell slide under the microscope.",
      "Adjust the magnification.",
      "Identify major cell structures.",
      "Record the function of each structure.",
      "Compare the observed structures with the reference diagram.",
    ],
    observations: [
      "The cell wall provides structural support.",
      "Chloroplasts are associated with photosynthesis.",
      "The nucleus controls cell activities.",
    ],
    icon: faSeedling,
  },
  {
    id: 4,
    title: "Newton's Laws",
    subject: "Physics",
    duration: "18 min",
    difficulty: "Medium",
    objective:
      "Understand Newton's three laws of motion using interactive objects and forces.",
    theory:
      "Newton's laws describe the relationship between forces and motion. They explain inertia, acceleration and the action-reaction relationship between interacting bodies.",
    apparatus: [
      "Virtual Cart",
      "Force Blocks",
      "Mass Weights",
      "Track",
      "Timer",
    ],
    procedure: [
      "Place the object on the virtual track.",
      "Apply a selected force.",
      "Change the mass of the object.",
      "Observe the resulting motion.",
      "Repeat with different force values.",
      "Compare acceleration for different masses.",
    ],
    observations: [
      "Greater force produces greater acceleration.",
      "Greater mass produces lower acceleration for the same force.",
      "Forces occur in action-reaction pairs.",
    ],
    icon: faScaleBalanced,
  },
  {
    id: 5,
    title: "Acids and Bases",
    subject: "Chemistry",
    duration: "20 min",
    difficulty: "Hard",
    objective:
      "Investigate the properties of acids and bases and measure their pH values.",
    theory:
      "Acids and bases have different chemical properties. The pH scale is commonly used to describe how acidic or basic a solution is.",
    apparatus: [
      "pH Indicator",
      "Test Tubes",
      "Acid Samples",
      "Base Samples",
      "Beakers",
      "Dropper",
    ],
    procedure: [
      "Select a sample solution.",
      "Add the virtual indicator.",
      "Observe the resulting colour.",
      "Measure the pH value.",
      "Repeat the procedure with different samples.",
      "Classify each sample as acidic, neutral or basic.",
    ],
    observations: [
      "Acidic solutions have lower pH values.",
      "Neutral solutions are around pH 7.",
      "Basic solutions have higher pH values.",
    ],
    icon: faFlask,
  },
  {
    id: 6,
    title: "Human Body Systems",
    subject: "Biology",
    duration: "22 min",
    difficulty: "Easy",
    objective:
      "Explore major human body systems and understand how their organs work together.",
    theory:
      "The human body contains several interconnected systems including the circulatory, respiratory, digestive and nervous systems.",
    apparatus: [
      "Human Body Model",
      "Organ Diagram",
      "System Labels",
      "Interactive Model",
      "Reference Chart",
    ],
    procedure: [
      "Open the interactive human body model.",
      "Select a body system.",
      "Identify its major organs.",
      "Read the function of each organ.",
      "Compare different body systems.",
      "Record important observations.",
    ],
    observations: [
      "Body systems contain specialized organs.",
      "Different systems work together.",
      "Each organ has a specific role.",
    ],
    icon: faHeartPulse,
  },
];

const subjects: Subject[] = [
  "All",
  "Physics",
  "Chemistry",
  "Biology",
];

function LabManuals() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const [activeSubject, setActiveSubject] =
    useState<Subject>("All");

  const [searchQuery, setSearchQuery] = useState("");

  const [selectedManual, setSelectedManual] =
    useState<LabManual | null>(null);

  const filteredManuals = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return manuals.filter((manual) => {
      const matchesSubject =
        activeSubject === "All" ||
        manual.subject === activeSubject;

      const matchesSearch =
        query === "" ||
        manual.title.toLowerCase().includes(query) ||
        manual.subject.toLowerCase().includes(query) ||
        manual.objective.toLowerCase().includes(query);

      return matchesSubject && matchesSearch;
    });
  }, [activeSubject, searchQuery]);

  const pageBackground = isDark
    ? "bg-[#020b1c] text-white"
    : "bg-[#f4f8ff] text-slate-900";

  const cardBackground = isDark
    ? "bg-[#071936]"
    : "bg-white";

  const borderColor = isDark
    ? "border-blue-900/60"
    : "border-blue-100";

  const mutedText = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const getSubjectStyle = (subject: LabManual["subject"]) => {
    if (subject === "Physics") {
      return {
        icon: "text-cyan-400",
        bg: "bg-cyan-400/10",
        line: "bg-cyan-400",
        label: "PHYSICS",
      };
    }

    if (subject === "Chemistry") {
      return {
        icon: "text-purple-400",
        bg: "bg-purple-400/10",
        line: "bg-purple-400",
        label: "CHEMISTRY",
      };
    }

    return {
      icon: "text-emerald-400",
      bg: "bg-emerald-400/10",
      line: "bg-emerald-400",
      label: "BIOLOGY",
    };
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${pageBackground}`}
    >
      <div className="flex min-h-screen">
        <Sidebar />

        <main className="min-w-0 flex-1">
          <TopNav />

          <div className="mx-auto w-full max-w-[1800px] p-5 lg:p-8">

            {/* =====================================================
                HERO
            ====================================================== */}

            <section
              className={`relative overflow-hidden rounded-[30px] border ${borderColor} ${cardBackground} shadow-xl`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/[0.06] via-transparent to-blue-500/[0.08]" />

              <div className="relative grid gap-8 p-7 lg:grid-cols-[1fr_360px] lg:p-9">

                <div>
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className={`mb-7 inline-flex items-center gap-2 text-sm font-semibold transition ${
                      isDark
                        ? "text-slate-400 hover:text-cyan-400"
                        : "text-slate-500 hover:text-cyan-600"
                    }`}
                  >
                    <FontAwesomeIcon icon={faArrowLeft} />
                    Back to Dashboard
                  </button>

                  <div className="flex items-center gap-3">
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-xl text-cyan-400">
                      <FontAwesomeIcon icon={faBookOpen} />
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400">
                        Practical Library
                      </p>

                      <p className={`mt-1 text-xs ${mutedText}`}>
                        Virtual laboratory reference collection
                      </p>
                    </div>
                  </div>

                  <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl">
                    Lab Manual{" "}
                    <span className="text-cyan-400">Library</span>
                  </h1>

                  <p
                    className={`mt-4 max-w-2xl text-sm leading-7 sm:text-base ${mutedText}`}
                  >
                    Prepare your practical before entering the virtual
                    laboratory. Review objectives, theory, apparatus,
                    procedure and expected observations.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <div
                      className={`flex items-center gap-2 rounded-xl border ${borderColor} px-4 py-2.5 text-xs font-semibold`}
                    >
                      <FontAwesomeIcon
                        icon={faFileLines}
                        className="text-cyan-400"
                      />
                      6 Practical Manuals
                    </div>

                    <div
                      className={`flex items-center gap-2 rounded-xl border ${borderColor} px-4 py-2.5 text-xs font-semibold`}
                    >
                      <FontAwesomeIcon
                        icon={faToolbox}
                        className="text-cyan-400"
                      />
                      Apparatus Guides
                    </div>

                    <div
                      className={`flex items-center gap-2 rounded-xl border ${borderColor} px-4 py-2.5 text-xs font-semibold`}
                    >
                      <FontAwesomeIcon
                        icon={faListCheck}
                        className="text-cyan-400"
                      />
                      Step-by-step Procedures
                    </div>
                  </div>
                </div>

                {/* Manual Preview */}

                <div className="hidden lg:flex lg:items-center lg:justify-center">
                  <div className="relative w-[280px] rotate-2">

                    <div
                      className={`absolute -right-4 -top-4 h-full w-full rounded-2xl border ${borderColor} ${
                        isDark ? "bg-[#06142d]" : "bg-slate-100"
                      }`}
                    />

                    <div
                      className={`relative rounded-2xl border ${borderColor} ${
                        isDark ? "bg-[#091f40]" : "bg-white"
                      } p-6 shadow-2xl`}
                    >
                      <div className="flex items-center justify-between border-b border-blue-900/40 pb-4">
                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-400">
                          Practical Manual
                        </span>

                        <span className="text-xs font-bold text-slate-500">
                          01
                        </span>
                      </div>

                      <div className="py-7 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-2xl text-cyan-400">
                          <FontAwesomeIcon icon={faBolt} />
                        </div>

                        <p className="mt-5 text-lg font-black">
                          Ohm's Law
                        </p>

                        <p className={`mt-1 text-xs ${mutedText}`}>
                          Physics Practical
                        </p>
                      </div>

                      <div className="space-y-2 border-t border-blue-900/40 pt-4">
                        <div className="h-2 w-full rounded bg-blue-900/30" />
                        <div className="h-2 w-4/5 rounded bg-blue-900/30" />
                        <div className="h-2 w-3/5 rounded bg-blue-900/30" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* =====================================================
                TOOLBAR
            ====================================================== */}

            <section className="mt-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                <div
                  className={`flex items-center gap-1 overflow-x-auto rounded-2xl border ${borderColor} ${cardBackground} p-1.5`}
                >
                  {subjects.map((subject) => {
                    const active = activeSubject === subject;

                    return (
                      <button
                        key={subject}
                        type="button"
                        onClick={() => setActiveSubject(subject)}
                        className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                          active
                            ? "bg-cyan-400 text-[#02101f] shadow-md"
                            : isDark
                              ? "text-slate-400 hover:bg-blue-950/60 hover:text-white"
                              : "text-slate-500 hover:bg-blue-50 hover:text-slate-900"
                        }`}
                      >
                        {subject}
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`flex w-full items-center gap-3 rounded-2xl border ${borderColor} ${cardBackground} px-4 py-3 lg:max-w-sm`}
                >
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    className="text-cyan-400"
                  />

                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                    placeholder="Search practicals..."
                    className={`w-full bg-transparent text-sm outline-none ${
                      isDark
                        ? "text-white placeholder:text-slate-500"
                        : "text-slate-900 placeholder:text-slate-400"
                    }`}
                  />
                </div>
              </div>
            </section>

            {/* =====================================================
                SECTION TITLE
            ====================================================== */}

            <section className="mb-5 mt-10">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400">
                    Practical Collection
                  </p>

                  <h2 className="mt-2 text-2xl font-black tracking-tight">
                    Select a Manual
                  </h2>

                  <p className={`mt-1 text-sm ${mutedText}`}>
                    Open a practical guide before starting your experiment.
                  </p>
                </div>

                <span
                  className={`hidden rounded-full border ${borderColor} px-3 py-1.5 text-xs font-semibold ${mutedText} sm:block`}
                >
                  {filteredManuals.length} manuals
                </span>
              </div>
            </section>

            {/* =====================================================
                MANUAL CARDS
            ====================================================== */}

            {filteredManuals.length === 0 ? (
              <div
                className={`rounded-2xl border ${borderColor} ${cardBackground} p-12 text-center`}
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
                  <FontAwesomeIcon icon={faMagnifyingGlass} />
                </div>

                <h2 className="mt-5 text-xl font-bold">
                  No practical manuals found
                </h2>

                <p className={`mt-2 text-sm ${mutedText}`}>
                  Try another search term or choose a different subject.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {filteredManuals.map((manual) => {
                  const subjectStyle =
                    getSubjectStyle(manual.subject);

                  return (
                    <article
                      key={manual.id}
                      className={`group relative overflow-hidden rounded-2xl border ${borderColor} ${cardBackground} shadow-sm transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-xl hover:shadow-cyan-950/20`}
                    >
                      {/* Side Accent */}

                      <div
                        className={`absolute bottom-0 left-0 top-0 w-1 ${subjectStyle.line}`}
                      />

                      <div className="p-6">

                        {/* Top */}

                        <div className="flex items-start justify-between gap-4">

                          <div className="flex items-center gap-4">
                            <div
                              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${subjectStyle.bg} ${subjectStyle.icon} text-xl`}
                            >
                              <FontAwesomeIcon icon={manual.icon} />
                            </div>

                            <div>
                              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">
                                Experiment{" "}
                                {String(manual.id).padStart(2, "0")}
                              </p>

                              <h3 className="mt-1 text-xl font-black">
                                {manual.title}
                              </h3>
                            </div>
                          </div>

                          <span
                            className={`rounded-full border ${borderColor} px-3 py-1.5 text-[10px] font-black tracking-wider ${subjectStyle.icon}`}
                          >
                            {subjectStyle.label}
                          </span>
                        </div>

                        {/* Objective */}

                        <div
                          className={`mt-6 rounded-xl border ${borderColor} ${
                            isDark
                              ? "bg-[#06142d]"
                              : "bg-slate-50"
                          } p-4`}
                        >
                          <div className="flex items-center gap-2">
                            <FontAwesomeIcon
                              icon={faGraduationCap}
                              className="text-xs text-cyan-400"
                            />

                            <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400">
                              Objective
                            </span>
                          </div>

                          <p
                            className={`mt-2 text-sm leading-6 ${mutedText}`}
                          >
                            {manual.objective}
                          </p>
                        </div>

                        {/* Meta */}

                        <div className="mt-5 grid grid-cols-3 gap-3">
                          <div
                            className={`rounded-xl border ${borderColor} p-3`}
                          >
                            <div className="flex items-center gap-2 text-cyan-400">
                              <FontAwesomeIcon
                                icon={faClock}
                                className="text-xs"
                              />

                              <span className="text-[10px] font-bold uppercase tracking-wider">
                                Time
                              </span>
                            </div>

                            <p className="mt-1 text-sm font-bold">
                              {manual.duration}
                            </p>
                          </div>

                          <div
                            className={`rounded-xl border ${borderColor} p-3`}
                          >
                            <div className="flex items-center gap-2 text-cyan-400">
                              <FontAwesomeIcon
                                icon={faToolbox}
                                className="text-xs"
                              />

                              <span className="text-[10px] font-bold uppercase tracking-wider">
                                Tools
                              </span>
                            </div>

                            <p className="mt-1 text-sm font-bold">
                              {manual.apparatus.length}
                            </p>
                          </div>

                          <div
                            className={`rounded-xl border ${borderColor} p-3`}
                          >
                            <div className="flex items-center gap-2 text-cyan-400">
                              <FontAwesomeIcon
                                icon={faListCheck}
                                className="text-xs"
                              />

                              <span className="text-[10px] font-bold uppercase tracking-wider">
                                Steps
                              </span>
                            </div>

                            <p className="mt-1 text-sm font-bold">
                              {manual.procedure.length}
                            </p>
                          </div>
                        </div>

                        {/* Footer */}

                        <div
                          className={`mt-6 flex flex-col gap-4 border-t ${borderColor} pt-5 sm:flex-row sm:items-center sm:justify-between`}
                        >
                          <div>
                            <p className={`text-xs ${mutedText}`}>
                              Difficulty
                            </p>

                            <p
                              className={`mt-1 text-sm font-bold ${
                                manual.difficulty === "Hard"
                                  ? "text-orange-400"
                                  : manual.difficulty === "Medium"
                                    ? "text-cyan-400"
                                    : "text-emerald-400"
                              }`}
                            >
                              {manual.difficulty}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                               if (manual.title === "Ohm's Law") {
                                 navigate("/lab-manuals/ohms-law");
                                 return;
                               }

                               if (manual.title === "Chemical Reactions") {
                                 navigate("/lab-manuals/chemical-reactions");
                                 return;
                               }

                               setSelectedManual(manual);
                             }}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold !text-[#02101f] transition hover:-translate-y-0.5 hover:bg-cyan-300 hover:shadow-lg hover:shadow-cyan-500/20"
                          >
                            Read Manual
                            <FontAwesomeIcon
                              icon={faArrowRight}
                              className="text-xs"
                            />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* =====================================================
                BOTTOM INFO
            ====================================================== */}

            <section
              className={`mt-10 rounded-2xl border ${borderColor} ${cardBackground} p-6`}
            >
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                    <FontAwesomeIcon icon={faBookOpen} />
                  </div>

                  <div>
                    <h3 className="font-bold">
                      Practical preparation tip
                    </h3>

                    <p className={`mt-1 text-sm leading-6 ${mutedText}`}>
                      Read the objective and procedure before starting
                      the corresponding virtual experiment.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/experiments")}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-cyan-400/30 px-4 py-2.5 text-sm font-semibold text-cyan-400 transition hover:bg-cyan-400/10"
                >
                  Browse Experiments
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* =========================================================
          MANUAL MODAL
      ========================================================== */}

      {selectedManual && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedManual(null)}
        >
          <div
            className={`max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl border ${borderColor} ${cardBackground} shadow-2xl`}
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}

            <div
              className={`flex items-center justify-between border-b ${borderColor} p-5`}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                  <FontAwesomeIcon icon={selectedManual.icon} />
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">
                    Experiment{" "}
                    {String(selectedManual.id).padStart(2, "0")}
                  </p>

                  <h2 className="mt-1 text-xl font-black">
                    {selectedManual.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedManual(null)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  isDark
                    ? "bg-blue-950/60 text-slate-400 hover:bg-blue-900 hover:text-white"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            {/* Modal Body */}

            <div className="max-h-[calc(90vh-90px)] overflow-y-auto p-6 lg:p-8">

              {/* Objective */}

              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">
                  Objective
                </p>

                <p
                  className={`mt-2 text-sm leading-7 ${mutedText}`}
                >
                  {selectedManual.objective}
                </p>
              </div>

              {/* Theory */}

              <div className="mt-8">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">
                  Theory
                </p>

                <p
                  className={`mt-2 text-sm leading-7 ${mutedText}`}
                >
                  {selectedManual.theory}
                </p>
              </div>

              {/* Apparatus + Observations */}

              <div className="mt-8 grid gap-5 lg:grid-cols-2">

                <div
                  className={`rounded-2xl border ${borderColor} p-5 ${
                    isDark
                      ? "bg-[#06142d]"
                      : "bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FontAwesomeIcon
                      icon={faToolbox}
                      className="text-cyan-400"
                    />

                    <h3 className="font-bold">
                      Apparatus / Materials
                    </h3>
                  </div>

                  <ul
                    className={`mt-4 space-y-3 text-sm ${mutedText}`}
                  >
                    {selectedManual.apparatus.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`rounded-2xl border ${borderColor} p-5 ${
                    isDark
                      ? "bg-[#06142d]"
                      : "bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FontAwesomeIcon
                      icon={faListCheck}
                      className="text-cyan-400"
                    />

                    <h3 className="font-bold">
                      Expected Observations
                    </h3>
                  </div>

                  <ul
                    className={`mt-4 space-y-3 text-sm ${mutedText}`}
                  >
                    {selectedManual.observations.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Procedure */}

              <div className="mt-8">
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faListCheck}
                    className="text-cyan-400"
                  />

                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">
                    Procedure
                  </p>
                </div>

                <div className="mt-4 space-y-3">
                  {selectedManual.procedure.map((step, index) => (
                    <div
                      key={step}
                      className={`flex gap-4 rounded-xl border ${borderColor} p-4 ${
                        isDark
                          ? "bg-[#06142d]"
                          : "bg-slate-50"
                      }`}
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10 text-xs font-black text-cyan-400">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <p
                        className={`text-sm leading-6 ${mutedText}`}
                      >
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal CTA */}

              <div
                className={`mt-8 flex flex-col gap-4 rounded-2xl border ${borderColor} p-5 sm:flex-row sm:items-center sm:justify-between`}
              >
                <div>
                  <p className="font-bold">
                    Ready to perform this practical?
                  </p>

                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Apply what you learned in the virtual experiment.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedManual(null);

                    if (selectedManual.title === "Ohm's Law") {
                      navigate("/experiments/ohms-law");
                    } else {
                      navigate("/experiments");
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold !text-[#02101f] transition hover:bg-cyan-300"
                >
                  Start Experiment
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LabManuals;