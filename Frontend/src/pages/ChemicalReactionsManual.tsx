import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faCheckCircle,
  faCircleInfo,
  faFlask,
  faGasPump,
  faPrint,
  faRotateLeft,
  faVial,
  faTriangleExclamation,
  faChevronDown,
  faChevronUp,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";

type ReactionId =
  | "acid-bicarbonate"
  | "neutralization"
  | "precipitation"
  | "displacement";

type ReactionDefinition = {
  id: ReactionId;
  name: string;
  equation: string;
  description: string;
  aim: string;
  objectives: string[];
  apparatus: string[];
  theory: string;
  procedure: string[];
  precautions: string[];
  errors: string[];
  viva: [string, string][];
  result: string;
  variableALabel: string;
  variableAUnit: string;
  variableAMin: number;
  variableAMax: number;
  variableADefault: number;
  variableBLabel: string;
  variableBUnit: string;
  variableBMin: number;
  variableBMax: number;
  variableBDefault: number;
  temperatureDefault: number;
};

type Trial = {
  id: number;
  reaction: string;
  variableA: string;
  variableB: string;
  temperature: number;
  result: string;
  observation: string;
};

const reactions: ReactionDefinition[] = [
  {
    id: "acid-bicarbonate",
    name: "Acid + Bicarbonate",
    equation: "HCl + NaHCO₃ → NaCl + H₂O + CO₂ ↑",
    description: "Observe effervescence and carbon dioxide gas evolution.",
    aim: "To study the reaction between hydrochloric acid and sodium bicarbonate and identify carbon dioxide evolution.",
    objectives: [
      "Observe effervescence and gas evolution.",
      "Identify carbon dioxide as a product of the reaction.",
      "Compare visible reaction intensity for different reactant quantities.",
    ],
    apparatus: ["Dilute hydrochloric acid", "Sodium bicarbonate", "Reaction container", "Measuring cylinder", "Digital thermometer", "Virtual observation panel"],
    theory: "Hydrochloric acid reacts with sodium bicarbonate to form sodium chloride, water, and carbon dioxide gas. The release of gas is visible as effervescence.",
    procedure: [
      "Set the hydrochloric acid volume, sodium bicarbonate mass, and starting temperature.",
      "Place the virtual reactants in the reaction vessel.",
      "Click Start Reaction to begin the simulation.",
      "Observe the carbon dioxide bubbles and reaction intensity.",
      "Record the observation using Add Observation.",
      "Repeat with different quantities and compare the trials.",
    ],
    precautions: ["Use appropriate eye and hand protection in a physical laboratory.", "Do not taste, touch, or directly inhale chemicals.", "Keep the reaction vessel stable.", "Follow institutional chemical-waste procedures."],
    errors: ["Measurement error in reactant quantities.", "Incomplete mixing of reactants.", "Temperature variation between trials.", "Subjective estimation of visible effervescence."],
    viva: [
      ["What gas is produced in this reaction?", "Carbon dioxide (CO₂)."],
      ["What visible evidence indicates the reaction?", "Effervescence or bubbling due to gas evolution."],
      ["What type of reaction is this?", "An acid–carbonate reaction producing a salt, water, and carbon dioxide."],
      ["Name one factor that can affect the reaction rate.", "Temperature, concentration, surface area, or the nature of reactants."],
    ],
    result: "Carbon dioxide evolution is observed when hydrochloric acid reacts with sodium bicarbonate, confirming a chemical change.",
    variableALabel: "Hydrochloric acid", variableAUnit: "mL", variableAMin: 5, variableAMax: 30, variableADefault: 20,
    variableBLabel: "Sodium bicarbonate", variableBUnit: "g", variableBMin: 1, variableBMax: 10, variableBDefault: 5, temperatureDefault: 25,
  },
  {
    id: "neutralization",
    name: "Acid + Base Neutralization",
    equation: "HCl + NaOH → NaCl + H₂O",
    description: "Observe neutralization and the simulated temperature change.",
    aim: "To study an acid–base neutralization reaction and observe the associated temperature change.",
    objectives: [
      "Observe the reaction between hydrochloric acid and sodium hydroxide.",
      "Understand formation of salt and water during neutralization.",
      "Compare the simulated temperature change for different quantities.",
    ],
    apparatus: ["Dilute hydrochloric acid", "Sodium hydroxide solution", "Beaker", "Measuring cylinder", "Digital thermometer", "Virtual observation panel"],
    theory: "In a neutralization reaction, an acid reacts with a base to form salt and water. The process is generally exothermic, so the simulated temperature can increase as the reaction proceeds.",
    procedure: [
      "Set the hydrochloric acid and sodium hydroxide volumes.",
      "Set the starting temperature.",
      "Place both solutions in the virtual reaction vessel.",
      "Click Start Reaction and observe the temperature indicator.",
      "Record the final observation.",
      "Repeat with different acid and base volumes and compare the results.",
    ],
    precautions: ["Handle acids and bases according to laboratory safety instructions.", "Wear eye and hand protection in a physical laboratory.", "Avoid direct contact with solutions.", "Dispose of chemical waste according to laboratory rules."],
    errors: ["Inaccurate volume measurement.", "Heat exchange with surroundings.", "Temperature-reading limitations.", "Incomplete mixing of solutions."],
    viva: [
      ["What is a neutralization reaction?", "A reaction between an acid and a base that forms salt and water."],
      ["What are the products of HCl + NaOH?", "Sodium chloride and water."],
      ["Is neutralization generally exothermic or endothermic?", "Neutralization is generally exothermic."],
      ["What instrument can be used to observe temperature change?", "A thermometer or temperature sensor."],
    ],
    result: "Hydrochloric acid and sodium hydroxide undergo neutralization to form sodium chloride and water, with a simulated temperature rise.",
    variableALabel: "Hydrochloric acid", variableAUnit: "mL", variableAMin: 5, variableAMax: 50, variableADefault: 25,
    variableBLabel: "Sodium hydroxide", variableBUnit: "mL", variableBMin: 5, variableBMax: 50, variableBDefault: 25, temperatureDefault: 25,
  },
  {
    id: "precipitation",
    name: "Copper Sulfate + NaOH",
    equation: "CuSO₄ + 2NaOH → Cu(OH)₂ ↓ + Na₂SO₄",
    description: "Observe formation of a blue copper hydroxide precipitate.",
    aim: "To study a precipitation reaction between copper sulfate and sodium hydroxide.",
    objectives: [
      "Observe formation of a solid precipitate.",
      "Identify the characteristic blue copper hydroxide precipitate.",
      "Compare precipitate formation for different solution quantities.",
    ],
    apparatus: ["Copper sulfate solution", "Sodium hydroxide solution", "Beaker", "Measuring cylinder", "Dropper", "Virtual observation panel"],
    theory: "When aqueous copper sulfate reacts with sodium hydroxide, insoluble copper hydroxide forms as a blue precipitate while sodium sulfate remains in solution.",
    procedure: [
      "Set the copper sulfate and sodium hydroxide volumes.",
      "Place both solutions in the virtual reaction vessel.",
      "Click Start Reaction to mix the solutions.",
      "Observe the blue precipitate forming in the vessel.",
      "Record the precipitate observation.",
      "Repeat with different quantities and compare the results.",
    ],
    precautions: ["Wear appropriate eye and hand protection.", "Do not touch or ingest laboratory chemicals.", "Keep the reaction vessel stable.", "Dispose of copper-containing waste according to laboratory rules."],
    errors: ["Incorrect solution-volume measurement.", "Incomplete mixing.", "Difficulty estimating precipitate amount.", "Contamination of solutions."],
    viva: [
      ["What type of reaction is this?", "A precipitation or double-displacement reaction."],
      ["What is the colour of Cu(OH)₂ precipitate?", "Blue."],
      ["Which substance forms the precipitate?", "Copper hydroxide, Cu(OH)₂."],
      ["Why is a precipitate formed?", "An insoluble product is produced when the ions react."],
    ],
    result: "A blue copper hydroxide precipitate forms when copper sulfate reacts with sodium hydroxide, demonstrating a precipitation reaction.",
    variableALabel: "Copper sulfate", variableAUnit: "mL", variableAMin: 5, variableAMax: 40, variableADefault: 20,
    variableBLabel: "Sodium hydroxide", variableBUnit: "mL", variableBMin: 5, variableBMax: 40, variableBDefault: 20, temperatureDefault: 25,
  },
  {
    id: "displacement",
    name: "Iron + Copper Sulfate",
    equation: "Fe + CuSO₄ → FeSO₄ + Cu",
    description: "Observe copper deposition and solution colour change.",
    aim: "To study a displacement reaction in which iron displaces copper from copper sulfate solution.",
    objectives: [
      "Observe copper deposition on an iron strip.",
      "Observe the change associated with the copper sulfate solution.",
      "Understand the relative reactivity of iron and copper.",
    ],
    apparatus: ["Clean iron strip", "Copper sulfate solution", "Beaker", "Measuring cylinder", "Digital observation panel", "Virtual reaction vessel"],
    theory: "Iron is more reactive than copper and can displace copper from copper sulfate solution. Copper is deposited while iron sulfate is formed.",
    procedure: [
      "Set the iron-strip quantity and copper sulfate volume.",
      "Place the iron strip into the virtual copper sulfate solution.",
      "Click Start Reaction.",
      "Observe copper deposition on the iron strip and solution changes.",
      "Record the observation.",
      "Repeat with different quantities and compare the trials.",
    ],
    precautions: ["Use clean apparatus and handle the iron strip safely.", "Wear appropriate eye and hand protection.", "Avoid direct contact with copper sulfate solution.", "Dispose of copper-containing waste according to laboratory rules."],
    errors: ["Oxide or dirt on the iron surface.", "Incorrect copper sulfate volume.", "Incomplete contact between iron and solution.", "Subjective estimation of copper deposition."],
    viva: [
      ["What type of reaction is this?", "A displacement reaction."],
      ["Which metal is displaced?", "Copper is displaced from copper sulfate."],
      ["Why can iron displace copper?", "Iron is more reactive than copper."],
      ["What is deposited on the iron strip?", "Copper metal."],
    ],
    result: "Iron displaces copper from copper sulfate solution, producing iron sulfate and depositing copper on the iron strip.",
    variableALabel: "Iron strip", variableAUnit: "g", variableAMin: 1, variableAMax: 10, variableADefault: 5,
    variableBLabel: "Copper sulfate", variableBUnit: "mL", variableBMin: 10, variableBMax: 50, variableBDefault: 25, temperatureDefault: 25,
  },
];

const initialTrials: Trial[] = [];

function ChemicalReactionsManual() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const [student, setStudent] = useState({
    name: "",
    rollNo: "",
    enrollmentNo: "",
    date: "",
    course: "",
    semester: "",
    subject: "Chemistry",
    faculty: "",
  });

  const [reactionId, setReactionId] = useState<ReactionId>("acid-bicarbonate");
  const [variableA, setVariableA] = useState(20);
  const [variableB, setVariableB] = useState(5);
  const [temperature, setTemperature] = useState(25);
  const [mixed, setMixed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [trials, setTrials] = useState<Trial[]>(initialTrials);

  const selectedReaction = reactions.find((reaction) => reaction.id === reactionId) ?? reactions[0];
  const [showAnswers, setShowAnswers] = useState(false);
  const [conclusion, setConclusion] = useState(
    "When an acid reacts with sodium bicarbonate, carbon dioxide gas is evolved along with water and a salt."
  );

  const reactionRate = useMemo(() => {
    if (!mixed) return 0;
    const aRange = selectedReaction.variableAMax - selectedReaction.variableAMin || 1;
    const bRange = selectedReaction.variableBMax - selectedReaction.variableBMin || 1;
    const aFactor = (variableA - selectedReaction.variableAMin) / aRange;
    const bFactor = (variableB - selectedReaction.variableBMin) / bRange;
    const tempFactor = 1 + Math.max(temperature - 25, 0) / 100;
    return Math.min(Math.round((0.35 + aFactor * 0.3 + bFactor * 0.35) * tempFactor * 100), 100);
  }, [mixed, selectedReaction, variableA, variableB, temperature]);

  const reactionResult = useMemo(() => {
    if (!mixed) return { label: "Result", value: "Ready", observation: selectedReaction.description };

    if (reactionId === "acid-bicarbonate") {
      const gas = Math.min(Math.round(((variableA - selectedReaction.variableAMin) / (selectedReaction.variableAMax - selectedReaction.variableAMin)) * ((variableB - selectedReaction.variableBMin) / (selectedReaction.variableBMax - selectedReaction.variableBMin)) * 100 + 25), 100);
      return { label: "CO₂ evolution", value: `${gas}%`, observation: gas > 70 ? "Vigorous effervescence and rapid carbon dioxide evolution observed." : gas > 45 ? "Moderate effervescence and visible gas bubbles observed." : "Mild effervescence and slow gas evolution observed." };
    }

    if (reactionId === "neutralization") {
      const balance = Math.abs(variableA - variableB);
      const temperatureRise = Math.max(1, Math.round((1 - balance / 50) * 8));
      return { label: "Temperature rise", value: `+${temperatureRise} °C`, observation: balance <= 5 ? "The acid and base are close to the simulated neutralization ratio; a small temperature rise is observed." : "The reactants are not balanced, so some reactant remains after the simulated neutralization." };
    }

    if (reactionId === "precipitation") {
      const precipitate = Math.min(100, Math.round((Math.min(variableA, variableB) / Math.max(variableA, variableB)) * 100));
      return { label: "Precipitate", value: `${precipitate}%`, observation: "A blue copper hydroxide precipitate forms in the reaction vessel." };
    }

    const deposition = Math.min(100, Math.round((variableA / 10) * (variableB / 50) * 100));
    return { label: "Copper deposition", value: `${deposition}%`, observation: deposition > 60 ? "Visible copper deposition forms on the iron strip and the blue solution becomes less intense." : "A small amount of copper deposition is observed on the iron strip." };
  }, [mixed, reactionId, selectedReaction, variableA, variableB]);

  const observation = reactionResult.observation;

  const handleReactionChange = (nextId: ReactionId) => {
    const nextReaction = reactions.find((reaction) => reaction.id === nextId) ?? reactions[0];
    setReactionId(nextId);
    setVariableA(nextReaction.variableADefault);
    setVariableB(nextReaction.variableBDefault);
    setTemperature(nextReaction.temperatureDefault);
    setMixed(false);
    setProgress(0);
  };

  const mixReaction = () => { setMixed(true); setProgress(100); };

  const resetExperiment = () => {
    setVariableA(selectedReaction.variableADefault);
    setVariableB(selectedReaction.variableBDefault);
    setTemperature(selectedReaction.temperatureDefault);
    setMixed(false);
    setProgress(0);
  };

  const addObservation = () => {
    if (!mixed) return;
    setTrials((current) => [...current, { id: Date.now(), reaction: selectedReaction.name, variableA: `${variableA} ${selectedReaction.variableAUnit}`, variableB: `${variableB} ${selectedReaction.variableBUnit}`, temperature, result: reactionResult.value, observation }]);
  };

  const updateStudent = (key: keyof typeof student, value: string) => {
    setStudent((current) => ({ ...current, [key]: value }));
  };

  const handlePrint = () => window.print();

  const page = isDark
    ? "bg-[#020b1c] text-white"
    : "bg-[#f4f8ff] text-slate-900";
  const card = isDark
    ? "bg-[#071936] border-blue-900/60"
    : "bg-white border-blue-100";
  const inner = isDark ? "bg-[#06142d]" : "bg-blue-50/60";
  const heading = isDark ? "text-white" : "text-slate-900";
  const muted = isDark ? "text-slate-400" : "text-slate-500";
  const input = isDark
    ? "border-blue-900/60 bg-[#041126] text-white placeholder:text-slate-600"
    : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400";

  return (
    <div className={`chemical-manual-root h-screen overflow-hidden ${page}`}>
        <div className="flex min-h-screen">
      <div className="no-print">
        <Sidebar />
      </div>

     <main className="min-w-0 flex-1 overflow-hidden lg:ml-0">
        <div className="no-print">
          <TopNav />
        </div>

        <div className="mx-auto flex h-[calc(100vh-76px)] max-w-[2000px] flex-col px-0 py-5 sm:px-5 lg:px-6 2xl:px-8">
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate("/lab-manuals")}
              className="inline-flex items-center gap-2 text-sm font-bold text-cyan-400 hover:text-cyan-300"
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              Back to Lab Manuals
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-sm font-bold text-cyan-400 hover:bg-cyan-500 hover:text-slate-950"
              >
                <FontAwesomeIcon icon={faPrint} />
                Download / Print
              </button>
              <button
                type="button"
                onClick={resetExperiment}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${card}`}
              >
                <FontAwesomeIcon icon={faRotateLeft} />
                Reset Experiment
              </button>
            </div>
          </div>

          <div className="chemical-print-grid grid min-h-0 flex-1 gap-4 xl:grid-cols-[220px_minmax(0,1fr)_520px] 2xl:grid-cols-[240px_minmax(0,1fr)_560px]">
            {/* Manual index */}
            <aside className={`no-print min-h-0 overflow-y-auto rounded-2xl border p-5 ${card}`}>
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-cyan-400">
                Chemistry Manual
              </p>
              <h2 className={`mt-2 text-lg font-black ${heading}`}>
                Experiment 02
              </h2>
              <p className={`mt-1 text-xs ${muted}`}>Chemical Reactions</p>

              <nav className="mt-5 space-y-1">
                {[
                  ["01", "Student Details"],
                  ["02", "Aim & Objectives"],
                  ["03", "Apparatus"],
                  ["04", "Theory"],
                  ["05", "Procedure"],
                  ["06", "Interactive Experiment"],
                  ["07", "Observations"],
                  ["08", "Precautions"],
                  ["09", "Viva Questions"],
                  ["10", "Result"],
                ].map(([n, label]) => (
                  <a
                    key={n}
                    href={`#section-${n}`}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition hover:bg-cyan-500/10 hover:text-cyan-400 ${muted}`}
                  >
                    <span className="font-black text-cyan-400">{n}</span>
                    {label}
                  </a>
                ))}
              </nav>
            </aside>

            {/* Manual */}
            <article className="print-manual min-h-0 min-w-0 space-y-5 overflow-y-auto overscroll-contain pr-1">
              <section className={`rounded-3xl border p-7 sm:p-9 ${card}`} id="section-01">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-400">
                  Experiment No. 02
                </p>
                <h1 className={`mt-3 text-4xl font-black tracking-tight sm:text-5xl ${heading}`}>
                  CHEMICAL REACTIONS
                </h1>
                <p className={`mt-3 text-sm ${muted}`}>
                  Chemistry Laboratory • Virtual STEM Lab
                </p>

                <div className={`mt-7 rounded-2xl border p-5 ${inner}`}>
                  <h2 className={`text-sm font-black uppercase tracking-wider ${heading}`}>
                    Student Information
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {[
                      ["name", "Student Name"],
                      ["rollNo", "Roll No."],
                      ["enrollmentNo", "Enrollment No."],
                      ["date", "Date"],
                      ["course", "Course"],
                      ["semester", "Semester"],
                      ["subject", "Subject"],
                      ["faculty", "Faculty"],
                    ].map(([key, label]) => (
                      <label key={key} className="block">
                        <span className={`mb-1.5 block text-xs font-bold ${muted}`}>{label}</span>
                        <input
                          value={student[key as keyof typeof student]}
                          onChange={(e) =>
                            updateStudent(key as keyof typeof student, e.target.value)
                          }
                          className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-cyan-400 ${input}`}
                          placeholder={label}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </section>

              <section id="section-02" className={`rounded-2xl border p-6 ${card}`}>
                <h2 className={`text-xl font-black ${heading}`}>1. Aim & Objectives</h2>
                <p className={`mt-3 text-sm leading-7 ${muted}`}>{selectedReaction.aim}</p>
                <ul className={`mt-4 list-disc space-y-2 pl-5 text-sm leading-6 ${muted}`}>
                  {selectedReaction.objectives.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>

              <section id="section-03" className={`rounded-2xl border p-6 ${card}`}>
                <h2 className={`text-xl font-black ${heading}`}>2. Apparatus / Materials</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {selectedReaction.apparatus.map((name, index) => (
                    <div key={name} className={`flex items-center gap-3 rounded-xl border p-3 ${inner}`}>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                        <FontAwesomeIcon icon={index % 3 === 0 ? faVial : index % 3 === 1 ? faFlask : faCircleInfo} />
                      </span>
                      <span className={`text-sm font-semibold ${heading}`}>{name}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section id="section-04" className={`rounded-2xl border p-6 ${card}`}>
                <h2 className={`text-xl font-black ${heading}`}>3. Theory</h2>
                <p className={`mt-3 text-sm leading-7 ${muted}`}>{selectedReaction.theory}</p>
                <div className={`mt-5 rounded-2xl border p-5 ${inner}`}>
                  <p className="text-center text-lg font-black text-cyan-400">{selectedReaction.equation}</p>
                  <p className={`mt-3 text-center text-xs ${muted}`}>{selectedReaction.description}</p>
                </div>
              </section>

              <section id="section-05" className={`rounded-2xl border p-6 ${card}`}>
                <h2 className={`text-xl font-black ${heading}`}>4. Procedure</h2>
                <ol className={`mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 ${muted}`}>
                  {selectedReaction.procedure.map((step) => <li key={step}>{step}</li>)}
                </ol>
              </section>

              <section id="section-07" className={`rounded-2xl border p-6 ${card}`}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className={`text-xl font-black ${heading}`}>6. Observation Table</h2>
                    <p className={`mt-1 text-xs ${muted}`}>Observations recorded from any selected reaction.</p>
                  </div>
                  <FontAwesomeIcon icon={faCheckCircle} className="text-cyan-400" />
                </div>
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                    <thead><tr className={isDark ? "bg-[#041126]" : "bg-blue-50"}>
                      <th className="border border-slate-300/20 px-3 py-3">Trial</th><th className="border border-slate-300/20 px-3 py-3">Reaction</th><th className="border border-slate-300/20 px-3 py-3">Reactant A</th><th className="border border-slate-300/20 px-3 py-3">Reactant B</th><th className="border border-slate-300/20 px-3 py-3">Temp.</th><th className="border border-slate-300/20 px-3 py-3">Result</th><th className="border border-slate-300/20 px-3 py-3">Observation</th>
                    </tr></thead>
                    <tbody>{trials.length === 0 ? (
                      <tr><td colSpan={7} className={`px-3 py-8 text-center ${muted}`}>No observations yet. Select a reaction, run it, and add a trial.</td></tr>
                    ) : trials.map((trial,index) => (
                      <tr key={trial.id}>
                        <td className="border border-slate-300/20 px-3 py-3">{index + 1}</td><td className="border border-slate-300/20 px-3 py-3 font-semibold">{trial.reaction}</td><td className="border border-slate-300/20 px-3 py-3">{trial.variableA}</td><td className="border border-slate-300/20 px-3 py-3">{trial.variableB}</td><td className="border border-slate-300/20 px-3 py-3">{trial.temperature} °C</td><td className="border border-slate-300/20 px-3 py-3">{trial.result}</td><td className="border border-slate-300/20 px-3 py-3">{trial.observation}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </section>

              <section id="section-08" className={`rounded-2xl border p-6 ${card}`}>
                <h2 className={`text-xl font-black ${heading}`}>7. Precautions</h2>
                <ul className={`mt-4 list-disc space-y-2 pl-5 text-sm leading-6 ${muted}`}>
                  {selectedReaction.precautions.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>

              <section className={`rounded-2xl border p-6 ${card}`}>
                <h2 className={`text-xl font-black ${heading}`}>8. Sources of Error</h2>
                <ul className={`mt-4 list-disc space-y-2 pl-5 text-sm leading-6 ${muted}`}>
                  {selectedReaction.errors.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>

              <section id="section-09" className={`rounded-2xl border p-6 ${card}`}>
                <button
                  type="button"
                  onClick={() => setShowAnswers((v) => !v)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div>
                    <h2 className={`text-xl font-black ${heading}`}>9. Viva Questions</h2>
                    <p className={`mt-1 text-xs ${muted}`}>Test your understanding before viewing answers.</p>
                  </div>
                  <FontAwesomeIcon icon={showAnswers ? faChevronUp : faChevronDown} className="text-cyan-400" />
                </button>

                <div className="mt-5 space-y-3">
                  {selectedReaction.viva.map(([q, a], index) => (
                    <div key={q} className={`rounded-xl border p-4 ${inner}`}>
                      <p className={`text-sm font-bold ${heading}`}>{index + 1}. {q}</p>
                      {showAnswers && <p className={`mt-2 text-sm leading-6 ${muted}`}>{a}</p>}
                    </div>
                  ))}
                </div>
              </section>

              <section id="section-10" className={`rounded-2xl border p-6 ${card}`}>
                <h2 className={`text-xl font-black ${heading}`}>10. Result & Conclusion</h2>
                <p className={`mt-3 text-sm leading-7 ${muted}`}>{selectedReaction.result}</p>
                <textarea
                  value={conclusion}
                  onChange={(e) => setConclusion(e.target.value)}
                  rows={4}
                  className={`mt-4 w-full resize-y rounded-xl border p-4 text-sm outline-none focus:border-cyan-400 ${input}`}
                />
              </section>
            </article>

            {/* Interactive experiment */}
            <aside className={`print-interactive min-h-0 overflow-y-auto overscroll-contain rounded-3xl border p-5 ${card}`}>
              <div className="flex items-start justify-between gap-4">
                <div><p className="text-[11px] font-black uppercase tracking-[0.22em] text-cyan-400">Interactive Experiment</p><h2 className={`mt-2 text-2xl font-black ${heading}`}>{selectedReaction.name}</h2><p className={`mt-1 text-xs ${muted}`}>{selectedReaction.description}</p></div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400"><FontAwesomeIcon icon={faFlask} /></div>
              </div>

              <div className={`mt-5 rounded-2xl border p-4 ${inner}`}>
                <label className={`block text-xs font-bold ${muted}`}>Select Reaction</label>
                <select value={reactionId} onChange={(e) => handleReactionChange(e.target.value as ReactionId)} className={`mt-2 w-full rounded-xl border px-3 py-3 text-sm font-bold outline-none focus:border-cyan-400 ${input}`}>
                  {reactions.map((reaction) => <option key={reaction.id} value={reaction.id}>{reaction.name}</option>)}
                </select>
                <div className={`mt-4 rounded-xl border p-3 ${isDark ? "border-cyan-500/20 bg-cyan-500/5" : "border-cyan-100 bg-cyan-50"}`}><p className="text-center text-sm font-black text-cyan-400">{selectedReaction.equation}</p></div>
              </div>

              <div className={`mt-5 overflow-hidden rounded-2xl border p-5 ${inner}`}>
                <div className="relative flex min-h-[210px] items-end justify-center gap-8">
                  {reactionId === "displacement" ? <><div className="text-center"><div className="relative mx-auto h-32 w-16 rounded-b-2xl border-2 border-slate-400/50 bg-slate-300/10"><div className="absolute bottom-0 left-1 right-1 h-24 rounded-b-xl bg-emerald-500/10" /><span className="absolute inset-x-0 top-2 text-[9px] font-bold text-slate-300">Fe</span></div><p className={`mt-2 text-[10px] font-bold ${muted}`}>Iron strip</p></div><div className="text-center"><div className="relative mx-auto h-36 w-24 rounded-b-3xl border border-blue-300/30 bg-blue-500/20">{mixed && <div className="absolute bottom-3 left-3 right-3 h-7 rounded-b-2xl bg-orange-400/80" />}{mixed && Array.from({length:8}).map((_,i)=><span key={i} className="absolute h-2 w-2 rounded-full bg-orange-300" style={{left:`${12+i*10}%`,bottom:`${20+(i%3)*12}%`}} />)}<span className="absolute inset-x-0 top-2 text-center text-[9px] font-bold text-blue-300">CuSO₄</span></div><p className={`mt-2 text-[10px] font-bold ${muted}`}>Solution</p></div></>
                  : reactionId === "precipitation" ? <><div className="text-center"><div className="relative mx-auto h-36 w-24 rounded-b-3xl border border-blue-300/30 bg-blue-500/20"><div className="absolute bottom-0 left-3 right-3 rounded-b-2xl bg-blue-400/50 transition-all" style={{height:`${mixed ? Math.max(22,reactionRate*0.55) : 12}%`}} />{mixed && Array.from({length:9}).map((_,i)=><span key={i} className="absolute h-2.5 w-2.5 rounded-full bg-blue-300/90" style={{left:`${12+((i*19)%70)}%`,bottom:`${12+((i*13)%45)}%`}} />)}<span className="absolute inset-x-0 top-2 text-center text-[9px] font-bold text-blue-300">CuSO₄</span></div><p className={`mt-2 text-[10px] font-bold ${muted}`}>Solution</p></div><div className="text-center"><div className="flex h-36 w-20 items-center justify-center rounded-xl border border-slate-500/30"><div className="h-14 w-12 rounded-b-2xl bg-blue-400/20" style={{opacity:mixed?1:0.25}} /></div><p className={`mt-2 text-[10px] font-bold ${muted}`}>Precipitate</p></div></>
                  : reactionId === "neutralization" ? <><div className="text-center"><div className="relative mx-auto h-32 w-16 rounded-b-2xl border-2 border-cyan-300/50 bg-cyan-400/10"><div className="absolute bottom-0 left-0 right-0 rounded-b-xl bg-cyan-400/30" style={{height:`${Math.min(variableA/50,1)*100}%`}} /><span className="absolute inset-x-0 top-2 text-[9px] font-bold text-cyan-300">HCl</span></div><p className={`mt-2 text-[10px] font-bold ${muted}`}>Acid</p></div><div className="flex h-36 items-center text-xl font-black text-cyan-400">+</div><div className="text-center"><div className="relative mx-auto h-32 w-16 rounded-b-2xl border-2 border-purple-300/40 bg-purple-400/10"><div className="absolute bottom-0 left-0 right-0 rounded-b-xl bg-purple-400/30" style={{height:`${Math.min(variableB/50,1)*100}%`}} /><span className="absolute inset-x-0 top-2 text-[9px] font-bold text-purple-300">NaOH</span></div><p className={`mt-2 text-[10px] font-bold ${muted}`}>Base</p></div></>
                  : <><div className="text-center"><div className="relative mx-auto h-28 w-16 rounded-b-2xl border-2 border-cyan-300/50 bg-cyan-400/10"><div className="absolute bottom-0 left-0 right-0 rounded-b-xl bg-cyan-400/30" style={{height:`${Math.min(variableA/30,1)*100}%`}} /><span className="absolute inset-x-0 top-2 text-[9px] font-bold text-cyan-300">HCl</span></div><p className={`mt-2 text-[10px] font-bold ${muted}`}>Acid</p></div><div className="text-center"><div className="relative mx-auto flex h-32 w-20 items-end justify-center rounded-xl border border-slate-500/30">{mixed && Array.from({length:12}).map((_,i)=><span key={i} className="absolute h-2.5 w-2.5 rounded-full bg-white/70" style={{left:`${12+((i*23)%70)}%`,bottom:`${18+((i*31)%60)}%`}} />)}<div className="h-10 w-14 rounded-t-xl bg-slate-200/20" style={{opacity:mixed?1:0.5}} /></div><p className={`mt-2 text-[10px] font-bold ${muted}`}>Reaction Vessel</p></div><div className="text-center"><div className="relative mx-auto h-28 w-16 rounded-xl border border-slate-500/30"><div className="absolute bottom-2 left-2 right-2 h-12 rounded-lg bg-slate-400/10" /><span className="absolute inset-x-0 top-2 text-[9px] font-bold text-amber-400">NaHCO₃</span></div><p className={`mt-2 text-[10px] font-bold ${muted}`}>Solid</p></div></>}
                </div>
                <div className="mt-5 flex items-center justify-center gap-2 text-xs font-bold"><span className={`h-2.5 w-2.5 rounded-full ${mixed ? "bg-emerald-400" : "bg-slate-500"}`} />{mixed ? "Reaction observed" : "Ready"}</div>
              </div>

              <div className="mt-5 space-y-5">
                <label className="block"><div className="flex justify-between text-xs font-bold"><span>{selectedReaction.variableALabel}</span><span className="text-cyan-400">{variableA} {selectedReaction.variableAUnit}</span></div><input type="range" min={selectedReaction.variableAMin} max={selectedReaction.variableAMax} value={variableA} onChange={(e)=>{setVariableA(Number(e.target.value));setMixed(false);setProgress(0)}} className="mt-2 w-full accent-cyan-400" /></label>
                <label className="block"><div className="flex justify-between text-xs font-bold"><span>{selectedReaction.variableBLabel}</span><span className="text-cyan-400">{variableB} {selectedReaction.variableBUnit}</span></div><input type="range" min={selectedReaction.variableBMin} max={selectedReaction.variableBMax} value={variableB} onChange={(e)=>{setVariableB(Number(e.target.value));setMixed(false);setProgress(0)}} className="mt-2 w-full accent-cyan-400" /></label>
                <label className="block"><div className="flex justify-between text-xs font-bold"><span>Temperature</span><span className="text-cyan-400">{temperature} °C</span></div><input type="range" min="15" max="60" value={temperature} onChange={(e)=>{setTemperature(Number(e.target.value));setMixed(false);setProgress(0)}} className="mt-2 w-full accent-cyan-400" /></label>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3"><div className={`rounded-xl border p-3 ${inner}`}><p className={`text-[10px] uppercase ${muted}`}>{reactionResult.label}</p><p className="mt-1 text-xl font-black text-cyan-400">{reactionResult.value}</p></div><div className={`rounded-xl border p-3 ${inner}`}><p className={`text-[10px] uppercase ${muted}`}>Intensity</p><p className="mt-1 text-xl font-black text-cyan-400">{reactionRate}%</p></div></div>
              <div className={`mt-4 rounded-xl border p-4 ${inner}`}><div className="flex items-center gap-2 text-xs font-bold text-cyan-400"><FontAwesomeIcon icon={faGasPump} />Observation</div><p className={`mt-2 text-sm leading-6 ${muted}`}>{observation}</p></div>
              <div className="mt-4"><div className="mb-2 flex justify-between text-[11px] font-bold"><span>Reaction progress</span><span className="text-cyan-400">{progress}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-700/30"><div className="h-full rounded-full bg-cyan-400 transition-all duration-500" style={{width:`${progress}%`}} /></div></div>
              <div className="mt-5 grid grid-cols-2 gap-3"><button type="button" onClick={mixReaction} className="rounded-xl bg-cyan-500 px-4 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-400">Start Reaction</button><button type="button" onClick={resetExperiment} className={`rounded-xl border px-4 py-3 text-sm font-bold ${card}`}>Reset</button></div>
              <button type="button" disabled={!mixed} onClick={addObservation} className="mt-3 w-full rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm font-black text-cyan-400 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40">Add Observation</button>
              <div className={`mt-5 rounded-xl border p-4 ${inner}`}><div className="flex items-start gap-3"><FontAwesomeIcon icon={faTriangleExclamation} className="mt-0.5 text-amber-400" /><p className={`text-xs leading-5 ${muted}`}>This is an educational virtual simulation. Real laboratory work must follow your institution's safety procedures and supervision.</p></div></div>
            </aside>
          </div>
        </div>
      </main>

      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          html,
          body,
          #root {
            background: white !important;
            color: #111827 !important;
            overflow: visible !important;
            height: auto !important;
            min-height: 0 !important;
          }

          .chemical-manual-root {
            display: block !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            background: white !important;
            color: #111827 !important;
          }

          .no-print {
            display: none !important;
          }

          /*
           * The screen version uses three independent scroll areas.
           * Printing must ignore those viewport heights/scrollbars and
           * expand every section to its natural document height.
           */
          .chemical-manual-root main {
            display: block !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
          }

          .chemical-print-grid {
            display: block !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
          }

          .print-manual {
            display: block !important;
            width: 100% !important;
            height: auto !important;
            max-height: none !important;
            min-height: 0 !important;
            overflow: visible !important;
            padding-right: 0 !important;
          }

          .print-interactive {
            display: block !important;
            width: 100% !important;
            height: auto !important;
            max-height: none !important;
            min-height: 0 !important;
            overflow: visible !important;
            margin-top: 10mm !important;
            break-before: page !important;
            page-break-before: always !important;
          }

          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          article {
            color: #111827 !important;
          }

          article > section,
          .print-interactive {
            break-inside: avoid;
            page-break-inside: avoid;
            border: 1px solid #cbd5e1 !important;
            background: white !important;
            color: #111827 !important;
            margin-bottom: 12px !important;
          }

          article p,
          article li,
          article h1,
          article h2,
          article h3,
          article span,
          .print-interactive p,
          .print-interactive span,
          .print-interactive h2 {
            color: #111827 !important;
          }

          textarea,
          input {
            color: #111827 !important;
            background: white !important;
            border-color: #cbd5e1 !important;
          }

          input[type="range"] {
            display: none !important;
          }

          button {
            color: #111827 !important;
          }
        }
      `}</style>
      </div>
    </div>
  );
}

export default ChemicalReactionsManual;
